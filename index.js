require("dotenv").config();

const express = require("express");
const users = require("./MOCK_DATA.json");
const fs = require("fs");
const mongoose = require("mongoose");

const app = express();
const port = 3000;

// Schema (Data structure)
const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
    },
    lastName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    gender: {
      type: String,
    },
    jobTitle: {
      type: String,
    },
  },
  { timestamps: true },
);

// Model (Interface to interact with the database)
const User = mongoose.model("user", userSchema);
console.log("userModel", User);

const DB_URL = process.env.ATLAS_URL;

// Connect to MongoDB
mongoose
  .connect(DB_URL)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("Error connecting to MongoDB", err));

const myLogger = (req, res, next) => {
  console.log("Hello from myLogger middleware");
  req.requestTime = new Date();
  next();
};

// Middleware
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log("Hello from middleware 1");
  next();
});

app.use((req, res, next) => {
  console.log("hello from middleware 2");
  next();
});

app.use(myLogger);

// Routes >>

// GET /users - Render a list of users in HTML
app.get("/users", async (req, res) => {
  const allDBUsers = await User.find({});
  const html = allDBUsers
    .map((user) => `<li>${user.firstName} ${user.lastName}</li>`)
    .join("");
  res.send(`<ul>${html}</ul>`);
});

// GET /api/users - Return a JSON array of users
app
  .get("/api/users", async (req, res) => {
    console.log("Req headers", req.headers);

    // NOTE: Always add X to custom headers to avoid conflicts with standard headers
    res.setHeader("X-MyName", "John Doe"); // custom header

    const allDBUsers = await User.find({});
    return res.json(allDBUsers);
  })
  .get("/api/users/:id", async (req, res) => {
    // const id = Number(req.params.id);

    // const allDBUsers = await User.find({});
    // const user = allDBUsers.find((user) => user._id.toString() === id.toString());

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.send(user);
  })
  .post("/api/users", async (req, res) => {
    const newUser = req.body;
    console.log("req.body", req.body);

    if (
      !newUser.first_name ||
      !newUser.last_name ||
      !newUser.email ||
      !newUser.gender ||
      !newUser.job_title
    ) {
      return res.status(400).json({ msg: "All fields are required" });
    }

    // users.push({ ...newUser, id: users.length + 1 });
    // fs.writeFile("./MOCK_DATA.json", JSON.stringify(users), (err) =>
    //   console.error(err),
    // );
    // return res.status(201).json({ message: "User created successfully" });

    // using mongoose to save the user to MongoDB

    const result = await User.create({
      firstName: newUser.first_name,
      lastName: newUser.last_name,
      email: newUser.email,
      gender: newUser.gender,
      jobTitle: newUser.job_title,
    });

    return res
      .status(201)
      .json({ message: "User created successfully", user: result });
  })
  .patch("/api/users/:id", async (req, res) => {
    // const id = Number(req.params.id);
    const data = req.body;

    // const user = users.find((user) => user.id == id);

    const user = await User.findByIdAndUpdate(req.params.id, data, {
      new: true,
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Object.assign(user, data);
    // fs.writeFile("./MOCK_DATA.json", JSON.stringify(users), (err) =>
    //   console.error(err),
    // );
    return res.status(200).json({ message: "User updated successfully" });
  })
  .delete("/api/users/:id", async (req, res) => {
    // const id = Number(req.params.id);
    // const filterData = users.filter((user) => user.id !== id);
    // fs.writeFile("./MOCK_DATA.json", JSON.stringify(filterData), (err) => {
    //   console.error(err);
    // });

    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ message: "User deleted successfully" });
  });

app.listen(port, () => console.log(`Server is running on port ${port}`));
