import "dotenv/config";
import "express-async-errors";

import express from "express";
import NotFoundError from "./errors/not-found.error.js";
import errorHandlerMiddleware from "./middleware/error-handler.middleware.js";
import connectDB from "./db/connect.js";

const app = express();

// db connection
connectDB(process.env.MONGO_URI);

// Middleware
app.use(express.json());

// Routes
app.get("/", (_, res) => {
  res.json({ message: "Sending email with Node/ExpressJs 📧", status: 200 });
});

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
