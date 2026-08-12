// require senkron çalışır kod çalışırken require görünce onu bulup dahil edene kadar bekler
// import asenkron çalışır başlangıçta paralel olarak import edilir hepsi ve bütün kodlar yerine ihtiyacın olanı çekebilirsin
const Iyzipay = require("iyzipay");

const iyzipay = new Iyzipay({
  apiKey: process.env.IYZIPAY_API_KEY,
  secretKey: process.env.IYZIPAY_SECRET_KEY,
  uri: process.env.IYZIPAY_URI,
});

module.exports = iyzipay;
