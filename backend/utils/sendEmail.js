import nodemailer from 'nodemailer';

const sendEmail = async (options) => {
  // If SMTP configurations are not provided, print to console as a mock and return.
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    console.log('\n=======================================');
    console.log(`MOCK EMAIL SENT TO: ${options.email}`);
    console.log(`SUBJECT: ${options.subject}`);
    console.log(`MESSAGE:\n${options.message}`);
    console.log('=======================================\n');
    return { mock: true, message: 'Email logged to server console.' };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT || 2525,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const mailOptions = {
    from: `${process.env.FROM_NAME || 'MERN E-Commerce'} <${process.env.FROM_EMAIL || 'noreply@mernecom.com'}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html || `<p>${options.message}</p>`,
  };

  const info = await transporter.sendMail(mailOptions);
  console.log(`Email sent: ${info.messageId}`);
  return info;
};

export default sendEmail;
