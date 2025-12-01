const express = require('express');
const router = express.Router();

// 挂载二维码路由
router.use('/qr', require('./qr'));

module.exports = router;