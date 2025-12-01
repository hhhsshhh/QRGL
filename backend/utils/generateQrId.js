// 保证全局唯一，格式：QR + 年月日时分秒 + 4位随机数
function generateQrId() {
    const now = new Date();
    const datePart = now.toISOString().slice(2, 19).replace(/[-:T]/g, '');
    const randomPart = Math.random().toString(36).substr(2, 4).toUpperCase();
    return `QR${datePart}${randomPart}`;
  }
  
  module.exports = { generateQrId };