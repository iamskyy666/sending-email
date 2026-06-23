import "dotenv/config";
import "express-async-errors";

import express from "express";
import NotFoundError from "./errors/not-found.error.js";
import errorHandlerMiddleware from "./middleware/error-handler.middleware.js";
import connectDB from "./db/connect.js";
import { sendEmailEthereal, sendEmailSendgrid } from "./controllers/sendEmail.controller.js";

const app = express();

// db connection
connectDB(process.env.MONGO_URI);

// Middleware
app.use(express.json());

// Routes
app.get("/", (_, res) => {
  res.send(
    '<h2>Sending email with Node/ExpressJs 📧</h2>  <a href="/send-ethereal">through ethereal 🔵</a> <br/> <a href="/send-sendgrid">through sendgrid 🔴</a>',
  );
});

app.get("/send-ethereal", sendEmailEthereal);
app.get("/send-sendgrid", sendEmailSendgrid);

// Error handling middleware
app.use(NotFoundError);
app.use(errorHandlerMiddleware);

const port = process.env.PORT || 3000;

const start = async () => {
  try {
    app.listen(port, () => {
      console.log(`🟢 Server is listening on port ${port}...`);
    });
  } catch (error) {
    console.log(error);
  }
};

start();
