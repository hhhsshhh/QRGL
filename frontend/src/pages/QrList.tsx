// frontend/src/pages/QrList.tsx   ← 全选覆盖保存

import React, { useState, useEffect } from 'react';
import { Table, Button, message, Modal, Form, Input, Image, Space, Tag } from 'antd';
import { EditOutlined, DeleteOutlined, DownloadOutlined } from '@ant-design/icons';
import axios from 'axios';

interface QrRecord {
  id: number;
  short_id: string;
  url: string;
  province: string;
  city: string;
  qrCodeUrl: string;
  scan_count: number;
  created_at: string;
  type_text: '活码' | '死码';
}

const QrList: React.FC = () => {
  const [data, setData] = useState<QrRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [editModal, setEditModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState<QrRecord | null>(null);
  const [form] = Form.useForm();

  const fetchList = async () => {
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/qr/list');
      if (res.data.code === 0) {
        setData(res.data.data.list);
      }
    } catch {
      message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchList(); }, []);

  const handleDelete = async (id: number) => {
    await axios.delete(`http://localhost:5000/api/qr/delete/${id}`);
    message.success('删除成功');
    fetchList();
  };

  const handleBatchDelete = async () => {
    if (!selectedRowKeys.length) return;
    await Promise.all(selectedRowKeys.map(id => axios.delete(`http://localhost:5000/api/qr/delete/${id}`)));
    message.success('批量删除成功');
    setSelectedRowKeys([]);
    fetchList();
  };

  const handleEdit = (record: QrRecord) => {
    setEditingRecord(record);
    form.setFieldsValue({ url: record.url });
    setEditModal(true);
  };

  const saveEdit = async () => {
    const values = await form.validateFields();
    if (!editingRecord) return;
    await axios.put(`http://localhost:5000/api/qr/update/${editingRecord.id}`, values);
    message.success('修改成功');
    setEditModal(false);
    fetchList();
  };

  const downloadQr = (url: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = `二维码_${Date.now()}.png`;
    a.click();
  };

  const columns = [
    {
      title: '类型',
  width: 90,
  render: (_: any, r: any) => 
    r.type_text === '活码' 
      ? <Tag color="green" style={{fontWeight:'bold', fontSize:14}}>活码</Tag>
      : <Tag color="orange" style={{fontSize:14}}>死码</Tag>
    },
    {
      title: '二维码',
      width: 90,
      render: (_: any, r: QrRecord) => <Image src={r.qrCodeUrl} width={60} />,
    },
    { title: '短ID', dataIndex: 'short_id', width: 110 },
    { title: '跳转链接', dataIndex: 'url', width: 320, ellipsis: true },
    { title: '省份', dataIndex: 'province', width: 100 },
    { title: '城市', dataIndex: 'city', width: 100 },
    { title: '扫码次数', dataIndex: 'scan_count', width: 100, sorter: (a: QrRecord, b: QrRecord) => a.scan_count - b.scan_count },
    { title: '生成时间', dataIndex: 'created_at', width: 170, render: (t: string) => t?.slice(0, 19).replace('T', ' ') },
    {
      title: '操作',
      width: 150,
      fixed: 'right' as const,
      render: (_: any, r: QrRecord) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => handleEdit(r)} />
          <Button size="small" icon={<DeleteOutlined />} danger onClick={() => handleDelete(r.id)} />
          <Button size="small" icon={<DownloadOutlined />} onClick={() => downloadQr(r.qrCodeUrl)} />
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 16 }}>
        <Button
          type="primary"
          danger
          onClick={handleBatchDelete}
          disabled={!selectedRowKeys.length}
        >
          批量删除 ({selectedRowKeys.length})
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        scroll={{ x: 1300 }}
        rowSelection={{
          selectedRowKeys,
          onChange: (keys: React.Key[]) => setSelectedRowKeys(keys),
        }}
      />

      <Modal
        title="修改跳转链接（活码核心）"
        open={editModal}
        onOk={saveEdit}
        onCancel={() => setEditModal(false)}
      >
        <Form form={form}>
          <Form.Item name="url" label="跳转链接" rules={[{ required: true }]}>
            <Input placeholder="weixin://dl/business/?t=xxx" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default QrList;