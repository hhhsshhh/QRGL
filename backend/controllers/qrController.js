// backend/controllers/qrController.js   ← 方案二：小程序 URI Scheme（最常用替代）

const pool = require('../db');
const QRCode = require('qrcode');
const shortid = require('shortid');

const BASE_SCAN_URL = 'http://b3bb942d.natappfree.cc/api/qr/scan';

// ==================== 核心：URI Scheme 转换 ====================
const convertToUriScheme = (originalUrl) => {
  if (!originalUrl) return originalUrl;
  const url = originalUrl.trim();

  // 1. 微信直播间：wx://live/ → weixin://dl/business/?t=
  if (url.startsWith('wx://live/')) {
    const tParam = url.substring('wx://live/'.length);  // 提取 sg?CAIQ2bKUzfSQrbbNAQ
    return `weixin://dl/business/?t=${encodeURIComponent(tParam)}`;
  }

  // 2. 微信小程序分享链接 → 明文 URI Scheme
  if (url.includes('pages.weixin.qq.com') || (url.includes('appid=') && url.includes('path='))) {
    try {
      const urlObj = new URL(url);
      const params = urlObj.searchParams;
      const appid = params.get('appid') || params.get('appId');
      const path = params.get('path') || '';
      const query = params.get('query') || '';
      
      if (appid && path) {
        let scheme = `weixin://dl/business/?appid=${appid}&path=${path}`;
        if (query) scheme += `&query=${encodeURIComponent(query)}`;
        scheme += '&env_version=release';
        return scheme;
      }
    } catch (e) {
      console.warn('小程序 Scheme 转换失败:', e);
    }
  }

  // 3. 其他协议直接返回（支付宝、抖音等）
  if (/^(weixin|alipays?|snssdk|mqq|tbopen):\/\//i.test(url)) {
    return url;
  }

  // 4. 普通 https 链接原样返回
  return url;
};

// ==================== 管理后台功能（完整保留） ====================

const createQr = async (req, res) => {
  const { url, province = '', city = '', district = '', address = '', code_type = 1 } = req.body;
  if (!url) return res.json({ code: -1, message: '跳转链接不能为空' });

  try {
    const shortId = shortid.generate();
    const scanUrl = `${BASE_SCAN_URL}/${shortId}`;
    const qrCodeUrl = await QRCode.toDataURL(scanUrl);

    const [result] = await pool.execute(
      `INSERT INTO qrcodes (qr_id, short_id, url, province, city, district, address, code_type, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [shortId, shortId, url, province, city, district, address, Number(code_type)]
    );

    res.json({
      code: 0,
      message: '生成成功',
      data: { id: result.insertId, short_id: shortId, qrCodeUrl, scanUrl, url, code_type: Number(code_type) }
    });
  } catch (e) {
    console.error('生成失败:', e);
    res.json({ code: -1, message: '生成失败' });
  }
};

const getQrList = async (req, res) => {
  try {
    const [list] = await pool.execute(`
      SELECT q.*, COUNT(s.id) AS scan_count
      FROM qrcodes q LEFT JOIN qr_scans s ON q.id = s.qr_id
      GROUP BY q.id ORDER BY q.created_at DESC
    `);

    const listWithQr = await Promise.all(list.map(async (item) => {
      const scanUrl = `${BASE_SCAN_URL}/${item.short_id}`;
      const qrCodeUrl = await QRCode.toDataURL(scanUrl);
      return { ...item, qrCodeUrl, type_text: item.code_type == 1 ? '活码' : '死码' };
    }));

    res.json({ code: 0, data: { list: listWithQr } });
  } catch (e) {
    console.error('获取列表失败:', e);
    res.json({ code: -1, message: '获取失败' });
  }
};

const updateQr = async (req, res) => {
  const { id } = req.params;
  const { url } = req.body;
  if (!url) return res.json({ code: -1, message: '链接不能为空' });
  await pool.execute('UPDATE qrcodes SET url = ? WHERE id = ?', [url, id]);
  res.json({ code: 0, message: '修改成功' });
};

const deleteQr = async (req, res) => {
  const { id } = req.params;
  await pool.execute('DELETE FROM qrcodes WHERE id = ?', [id]);
  await pool.execute('DELETE FROM qr_scans WHERE qr_id = ?', [id]);
  res.json({ code: 0, message: '删除成功' });
};

// ==================== 核心：方案二的 H5 中转页 ====================

const scanQr = async (req, res) => {
  const { shortId } = req.params;

  try {
    const [rows] = await pool.execute('SELECT url, id FROM qrcodes WHERE short_id = ?', [shortId]);
    if (rows.length === 0) {
      return res.status(404).send('<h1 style="text-align:center;margin-top:100px;">二维码不存在</h1>');
    }

    // 转换 URI Scheme
    const targetUrl = convertToUriScheme(rows[0].url.trim());

    // 记录扫码
    await pool.execute('INSERT INTO qr_scans (qr_id, scanned_at) VALUES (?, NOW())', [rows[0].id]);

    // 方案二：Gemini 提供的 H5 中转页（立即唤起 + 500ms 备用按钮）
    res.set('Content-Type', 'text/html; charset=utf-8');
    res.send(`<!DOCTYPE html>
<html><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>跳转中...</title>
<style>
body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f8f8f8; }
#loading { text-align: center; padding-top: 100px; }
#fallback { display: none; text-align: center; padding-top: 50px; }
#fallback p { color: #e53935; font-size: 1.2em; margin-bottom: 20px; }
#fallback-button { 
  display: inline-block; 
  padding: 15px 30px; 
  background: #07c160; 
  color: white; 
  text-decoration: none; 
  border-radius: 8px; 
  font-size: 1.5em; 
  margin-top: 20px;
  box-shadow: 0 4px 15px rgba(7,193,96,0.3);
}
</style>
</head><body>
<div id="loading" style="text-align: center; padding-top: 100px;">
  <p>正在尝试自动进入...</p>
</div>

<div id="fallback" style="display: none; text-align: center; padding-top: 50px;">
  <p style="color: red; font-size: 1.2em;">自动跳转失败，请点击下方按钮进入：</p>
  <a id="fallback-button" href="${targetUrl.replace(/"/g, '\\"')}" 
     style="display: inline-block; padding: 15px 30px; background: #07c160; color: white; text-decoration: none; border-radius: 8px; font-size: 1.5em; margin-top: 20px;">
    点击进入
  </a>
</div>

<script>
const targetUrl = '${targetUrl.replace(/"/g, '\\"')}'; // 例如: weixin://dl/business/?t=xxx

// 1. 立即尝试自动唤起（无感知的第一步）
window.location.href = targetUrl;

// 2. 设置一个延迟，作为失败后备
setTimeout(function() {
  // 如果页面没有跳转，则认为是拦截了，显示按钮
  document.getElementById('loading').style.display = 'none';
  document.getElementById('fallback').style.display = 'block';
}, 500);
</script>
</body></html>`);

  } catch (err) {
    console.error('扫码跳转失败:', err);
    res.status(500).send('<h1>服务器出错，请稍后再试</h1>');
  }
};

module.exports = { createQr, getQrList, updateQr, deleteQr, scanQr };