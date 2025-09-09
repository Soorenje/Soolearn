const userModel = require("../../models/user");
const banPhoneModel = require("../../models/ban-phone");
const registerValidator = require("../../validators/register");
const { isValidObjectId } = require("mongoose");
const bcrypt = require("bcrypt");

exports.banUser = async (req, res) => {
  if (isValidObjectId(req.params.id)) {
    const mainUser = await userModel.findOne({ _id: req.params.id }).lean();
    const banUserResult = await banPhoneModel.create({
      phone: mainUser.phone,
    });
    if (banUserResult) {
      return res.json({
        message: "User Banned Successfully",
      });
    }
    return res.status(500).json({
      message: "Server Error",
    });
  }
  return res.status(400).json({ message: "Invalid User ID" });
};

exports.getAll = async (req, res) => {
  try {
    const users = await userModel.find({}).select("-password -__v").lean();

    return res.json(users);
  } catch (error) {
    return res.status(500).json({
      error,
    });
  }
};

exports.removeUser = async (req, res) => {
  try {
    if (isValidObjectId(req.params.id)) {
      const remove = await userModel.findByIdAndDelete({ _id: req.params.id });
      if (!remove) {
        return res.status(404).json({
          message: "User not found, deletion failed",
        });
      }
      return res.json({
        message: "User deleted successfully",
      });
    }
    return res.status(400).json({
      message: "Invalid User ID",
    });
  } catch (error) {
    return res.status(500).json(error);
  }
};

exports.changeRole = async (req, res) => {
  try {
    const { id } = req.body;
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid User ID",
      });
    }
    const user = await userModel.findOne({ _id: id });

    let userRole = user.role === "ADMIN" ? "USER" : "ADMIN";

    const udateUser = await userModel.findByIdAndUpdate(
      { _id: id },
      {
        role: userRole,
      }
    );
    if (!user) {
      return res.status(404).json({
        message: "User not found, update failed",
      });
    }
    return res.json({
      message: "User updated successfully",
    });
  } catch (error) {
    return res.status(500).json(error);
  }
};

exports.updateUser = async (req, res) => {
  const validationResult = registerValidator(req.body);


  if (validationResult != true) {
    return res.status(422).json(validationResult);
  }

  const { name, username, email, phone, password } = req.body;

  const hashedPaswword = await bcrypt.hash(password, 12);

  const update = await userModel.findByIdAndUpdate(req.user._id, {
    name,
    username,
    email,
    phone,
    password: hashedPaswword,
  }).lean()
  Reflect.deleteProperty(update, "password");

  res.json({
    message: "User updated successfully",
  });
};
