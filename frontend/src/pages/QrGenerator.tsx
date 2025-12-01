// frontend/src/pages/QrGenerator.tsx   ← 全覆盖

import React, { useState } from 'react';
import { Form, Input, Button, message, Card, Row, Col, Image, Radio, Tag } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import axios from 'axios';

const QrGenerator = () => {
  const [form] = Form.useForm();
  const [qrImage, setQrImage] = useState('');
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/qr/create', values);
      if (res.data.code === 0) {
        setQrImage(res.data.data.qrCodeUrl);
        message.success('生成成功！已保存到数据库');
        form.resetFields();
      }
    } catch {
      message.error('生成失败');
    } finally {
      setLoading(false);
    }
  };

  const downloadQr = () => {
    const a = document.createElement('a');
    a.href = qrImage;
    a.download = '活码二维码.png';
    a.click();
  };

  return (
    <Row gutter={32} style={{ padding: 24 }}>
      <Col span={12}>
        <Card title="生成二维码">
          <Form form={form} layout="vertical" onFinish={onFinish}>
            <Form.Item name="url" label="跳转链接" rules={[{ required: true }]}>
              <Input placeholder="weixin://dl/business/?t=xxx 或 https://..." />
            </Form.Item>

            <Form.Item name="code_type" label="二维码类型" initialValue={1}>
              <Radio.Group>
                <Radio value={1}><Tag color="green" style={{fontSize:14, padding:'0 12px'}}>活码（可改链接）</Tag></Radio>
                <Radio value={0}><Tag color="orange" style={{fontSize:14, padding:'0 12px'}}>死码（不可改）</Tag></Radio>
              </Radio.Group>
            </Form.Item>

            <Row gutter={16}>
              <Col span={8}><Form.Item name="province" label="省"><Input /></Form.Item></Col>
              <Col span={8}><Form.Item name="city" label="市"><Input /></Form.Item></Col>
              <Col span={8}><Form.Item name="district" label="区/县"><Input /></Form.Item></Col>
            </Row>

            <Form.Item name="address" label="详细地址"><Input /></Form.Item>

            <Button type="primary" htmlType="submit" loading={loading} size="large" block>
              立即生成二维码
            </Button>
          </Form>
        </Card>
      </Col>

      <Col span={12}>
        <Card title="生成的二维码">
          {qrImage ? (
            <div style={{ textAlign: 'center' }}>
              <Image src={qrImage} width={320} style={{ border: '1px solid #ddd' }} />
              <div style={{ marginTop: 20 }}>
                <Button type="primary" icon={<DownloadOutlined />} size="large" onClick={downloadQr}>
                  下载二维码
                </Button>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', color: '#aaa', padding: '100px 0' }}>
              填写左侧信息 → 点击生成 → 二维码将显示在这里
            </div>
          )}
        </Card>
      </Col>
    </Row>
  );
};

export default QrGenerator;