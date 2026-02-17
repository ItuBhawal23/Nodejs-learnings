require("dotenv").config();

const express = require("express");
const userRouter = require("./routes/user");
const { connectToMongoDB } = require("./connection");
const { myLogger } = require("./middlewares");

const app = express();
const port = 3000;
const DB_URL = process.env.ATLAS_URL;

// Connect to MongoDB
connectToMongoDB(DB_URL)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("Failed to connect to MongoDB", err));

// Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(myLogger);

// Routes
app.use("/api/users", userRouter);

app.listen(port, () => console.log(`Server is running on port ${port}`));
