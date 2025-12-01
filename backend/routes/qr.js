// backend/routes/qr.js   ← 确保是这样

const express = require('express');
const router = express.Router();
const { createQr, getQrList, updateQr, deleteQr, scanQr } = require('../controllers/qrController');

router.post('/create', createQr);
router.post('/list', getQrList);
router.put('/update/:id', updateQr);
router.delete('/delete/:id', deleteQr);
router.get('/scan/:shortId', scanQr);   // 扫码入口

module.exports = router;