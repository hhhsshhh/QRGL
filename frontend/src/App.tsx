// src/App.tsx  ← 直接全选替换整个文件
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import { QqOutlined, LaptopOutlined, BarChartOutlined } from '@ant-design/icons';
import QrGenerator from './pages/QrGenerator';
import QrList from './pages/QrList';
import Stats from './pages/Stats';

const { Header, Sider, Content } = Layout;

const menuItems = [
  { key: '/', icon: <QqOutlined />, label: <Link to="/">生成二维码</Link> },
  { key: '/list', icon: <LaptopOutlined />, label: <Link to="/list">二维码管理</Link> },
  { key: '/stats', icon: <BarChartOutlined />, label: <Link to="/stats">数据统计</Link> },
];

const App: React.FC = () => {
  return (
    <Router>
      <Layout style={{ minHeight: '100vh' }}>
        {/* 左侧菜单只出现一次 */}
        <Sider width={220} style={{ background: '#fff' }}>
          <div style={{ height: 64, margin: 16, fontSize: 22, fontWeight: 'bold', color: '#1890ff' }}>
            二维码管理系统
          </div>
          <Menu mode="inline" items={menuItems} style={{ borderRight: 0 }} />
        </Sider>

        <Layout>
          <Header style={{ background: '#fff', padding: '0 24px', borderBottom: '1px solid #f0f0f0' }}>
            <h2 style={{ margin: 0, lineHeight: '64px' }}>二维码管理系统</h2>
          </Header>
          <Content style={{ padding: 24, background: '#fff', minHeight: 'calc(100vh - 64px)' }}>
            <Routes>
              <Route path="/" element={<QrGenerator />} />
              <Route path="/list" element={<QrList />} />
              <Route path="/stats" element={<Stats />} />
            </Routes>
          </Content>
        </Layout>
      </Layout>
    </Router>
  );
};

export default App;