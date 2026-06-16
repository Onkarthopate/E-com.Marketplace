const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // Create transporter
  let transporter;

  // Check if SMTP details are configured
  if (
    process.env.SMTP_USER &&
    process.env.SMTP_USER !== 'placeholder_smtp_username@gmail.com' &&
    process.env.SMTP_PASS &&
    process.env.SMTP_PASS !== 'placeholder_smtp_gmail_app_password'
  ) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: process.env.SMTP_PORT == 465, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    // Falls back to mock logger/console mail delivery if credentials are not set, so developers can test OTP without setup!
    console.log('--- MOCK EMAIL SENDER ---');
    console.log(`To: ${options.email}`);
    console.log(`Subject: ${options.subject}`);
    console.log(`Body: ${options.message}`);
    console.log('-------------------------');
    return { mock: true, message: 'Email sent successfully via Mock Console' };
  }

  const message = {
    from: `${process.env.SMTP_FROM || 'noreply@marketplace.com'}`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html || `<p>${options.message}</p>`,
  };

  const info = await transporter.sendMail(message);
  console.log(`Email Sent: ${info.messageId}`);
  return info;
};

module.exports = sendEmail;
