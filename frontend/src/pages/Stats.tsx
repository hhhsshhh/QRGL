import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Empty } from 'antd';
import { Pie } from '@ant-design/plots';
import axios from 'axios';

interface StatsData {
  province: { name: string; value: number }[];
  industry: { name: string; value: number }[];
  total: number;
  total_scans: number;
}

const Stats: React.FC = () => {
  const [data, setData] = useState<StatsData>({
    province: [],
    industry: [],
    total: 0,
    total_scans: 0,
  });

  useEffect(() => {
    axios.get('http://localhost:5000/api/qr/stats')
      .then(res => {
        if (res.data.code === 0) {
          setData(res.data.data);
        }
      })
      .catch(() => {});
  }, []);

  const pieConfig = {
    appendPadding: 10,
    angleField: 'value',
    colorField: 'name',
    radius: 0.9,
    innerRadius: 0.64,
    label: {
      type: 'inner',
      content: '{percentage}',
    },
    interactions: [{ type: 'element-active' }],
    statistic: { title: false, content: false },
  };

  return (
    <div style={{ padding: 24 }}>
      <Row gutter={24}>
        <Col span={8}>
          <Card>
            <Statistic title="二维码总数" value={data.total} />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic title="总扫码次数" value={data.total_scans} />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic 
              title="平均扫码" 
              value={data.total ? (data.total_scans / data.total).toFixed(1) : 0} 
              suffix=" 次/码" 
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={24} style={{ marginTop: 40 }}>
        <Col span={12}>
          <Card title="省份分布">
            {data.province.length > 0 ? <Pie {...pieConfig} data={data.province} /> : <Empty description="暂无数据" />}
          </Card>
        </Col>
        <Col span={12}>
          <Card title="行业分布">
            {data.industry.length > 0 ? <Pie {...pieConfig} data={data.industry} /> : <Empty description="暂无数据" />}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Stats;