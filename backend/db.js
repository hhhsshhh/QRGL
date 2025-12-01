// backend/utils/db.js   ← 直接全选覆盖这个文件！

const mysql = require('mysql2/promise');   // 注意这里是 mysql2/promise

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '12345678lhs',     // ← 改成你自己的密码！！
  database: 'qr_final',             // ← 改成你数据库的名字！！
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: '+08:00'
});

console.log('数据库连接池创建成功！');

// 测试连接（启动时执行一次）
pool.getConnection()
  .then(conn => {
    console.log('数据库连接成功！');
    conn.release();
  })
  .catch(err => {
    console.error('数据库连接失败：', err);
  });

module.exports = pool;