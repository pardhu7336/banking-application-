require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});

// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"banking backend project" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending email:', error);
  }
};


async function sendRegistrationEmail(to, name) {
  const subject = 'Welcome to Our Banking App!';
  const text = `Hello ${name},\n\nThank you for registering with our banking app. We're excited to have you on board!\n\nBest regards,\nThe Banking App Team`;
  const html = `<p>Hello ${name},</p><p>Thank you for registering with our banking app. We're excited to have you on board!</p><p>Best regards,<br>The Banking App Team</p>`;
  await sendEmail(to, subject, text, html);
}

async function sendTransactionEmail(to, name, transactionDetails) {
  const subject = 'Transaction Confirmation';
  const text = `Hello ${name},\n\nYour transaction has been processed successfully.\n\nTransaction Details:\n${transactionDetails}\n\nBest regards,\nThe Banking App Team`;
  const html = `<p>Hello ${name},</p><p>Your transaction has been processed successfully.</p><p>Transaction Details:<br>${transactionDetails}</p><p>Best regards,<br>The Banking App Team</p>`;
  await sendEmail(to, subject, text, html);
}

async function sendTransactionFailureEmail(to, name, transactionDetails) {
  const subject = 'Transaction Failed';
  const text = `Hello ${name},\n\nUnfortunately, your transaction could not be processed.\n\nTransaction Details:\n${transactionDetails}\n\nPlease try again or contact support for assistance.\n\nBest regards,\nThe Banking App Team`;
  const html = `<p>Hello ${name},</p><p>Unfortunately, your transaction could not be processed.</p><p>Transaction Details:<br>${transactionDetails}</p><p>Please try again or contact support for assistance.</p><p>Best regards,<br>The Banking App Team</p>`;
  await sendEmail(to, subject, text, html);
}

module.exports = { sendEmail, sendRegistrationEmail, sendTransactionEmail, sendTransactionFailureEmail, transporter };