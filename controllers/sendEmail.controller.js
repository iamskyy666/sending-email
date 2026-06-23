import nodeMailer from "nodemailer";

const sendEmail = async (req, res) => {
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

export default sendEmail;
