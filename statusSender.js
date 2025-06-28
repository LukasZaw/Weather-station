const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: process.env.MAIL_PORT,
  secure: false,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

function sendOfflineAlert(deviceId, lastSeen) {
  return transporter.sendMail({
    from: `"ESP8266 Alert" <${process.env.MAIL_USER}>`,
    to: process.env.MAIL_TO,
    subject: `ALERT: Urządzenie ${deviceId} jest offline`,
    text: `Urządzenie ${deviceId} jest offline od ${lastSeen}.`,
  });
}

module.exports = { sendOfflineAlert };
