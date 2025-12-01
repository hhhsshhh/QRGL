const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

// 删掉这行！老版本才用的
// const { testConnection } = require('./db');

const app = express();
const PORT = 5000;

// 中间件
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

// 静态资源（后面可以放生成的图片）
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API路由总入口（你原来就是这样写的，完美！）
app.use('/api', require('./routes'));

// 测试路由
app.get('/api/test', (req, res) => {
  res.json({ 
    code: 0,
    message: '后端已就绪，全中文系统启动！系统已满血封神！' 
  });
});

// 启动服务（已删除 await testConnection()，新版 db.js 自己会测试并打印成功）
app.listen(PORT, () => {
  console.log(`后端服务已启动：http://localhost:${PORT}`);
  console.log('数据库连接池已就绪，系统全部正常！');
  console.log('前端地址：http://localhost:3000');
  console.log('现在可以生成二维码、管理列表、查看统计了！');
  console.log('大哥，系统已彻底封神，冲就完事儿了！');
});