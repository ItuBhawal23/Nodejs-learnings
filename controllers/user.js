const User = require("../models/user");

const handleGetAllUsers = async (req, res) => {
  const allDBUsers = await User.find({});
  return res.status(200).json(allDBUsers);
};

const handleGetUserById = async (req, res) => {
  const userById = await User.findById(req.params.id);

  if (!userById) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.status(200).json({ message: "User found" });
};

const handleCreateUser = async (req, res) => {
  const newUser = req.body;

  if (
    !newUser.first_name ||
    !newUser.last_name ||
    !newUser.email ||
    !newUser.gender ||
    !newUser.job_title
  ) {
    return res.status(400).json({ msg: "All fields are required" });
  }

  const result = await User.create({
    firstName: newUser.first_name,
    lastName: newUser.last_name,
    email: newUser.email,
    gender: newUser.gender,
    jobTitle: newUser.job_title,
  });

  return res
    .status(201)
    .json({ message: "User created successfully", user_id: result._id });
};

const updateUserById = async (req, res) => {
  const data = req.body;

  const user = await User.findByIdAndUpdate(req.params.id, data, {
    new: true,
  });

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  return res.status(200).json({ message: "User updated successfully" });
};

const deleteUserById = async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  return res.status(200).json({ message: "User deleted successfully" });
};

module.exports = {
  handleGetAllUsers,
  handleGetUserById,
  handleCreateUser,
  updateUserById,
  deleteUserById,
};
