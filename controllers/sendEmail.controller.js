import nodeMailer from "nodemailer";
import sgMail from "@sendgrid/mail";

//! HANDLE ERRORS ACCORDINGLY, IF NEEDED (try-catch)

const sendEmailEthereal = async (_, res) => {
  let testAccount = await nodeMailer.createTestAccount();

  // Nodemailer configuration - Ethereal (for testing)
  const transporter = nodeMailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    auth: {
      user: "enos.turcotte@ethereal.email",
      pass: "N33r8eYcY9JT4ctKng",
    },
  });

  // Send mail with defined transport obj{} - Nodemailer
  let info = await transporter.sendMail({
    from: '"Soumadip Banerjee" <soumadipbanerjeemoocs@gmail.com>',
    to: "bar@example.com",
    subject: "Hello",
    html: "<h2>Sending emails with NodeMailer and ExpressJs</h2>", // html or text
  });

  res.json(info);
};

const sendEmailSendgrid = async (_, res) => {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);

  const msg = {
    to: "banerjeesoumadip5991@gmail.com", // Change to your recipient
    from: "soumadipbanerjeemoocs@gmail.com", // Change to your verified sender
    subject: "Sending with SendGrid is Fun",
    text: "and easy to do anywhere, even with Node.js",
    html: "<strong>and easy to do anywhere, even with Node.js</strong>",
  };

  const info = await sgMail.send(msg);
  res.json(info);
};

export { sendEmailEthereal, sendEmailSendgrid };
