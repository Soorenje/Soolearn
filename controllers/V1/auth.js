const userModel = require("../../models/user");
const banPhoneModel = require("../../models/ban-phone");
const registerValidator = require("../../validators/register");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.register = async (req, res) => {
  const resultValdation = registerValidator(req.body);

  if (resultValdation != true) {
    return res.status(422).json(resultValdation);
  }

  const { name, username, email, phone, password } = req.body;

  const isUserBan = await banPhoneModel.findOne({ phone }).lean();

  if (isUserBan) {
    return res.status(403).json({
      message: "This account is banned. You cannot register again.",
    });
  }

  const isUserExists = await userModel.findOne({
    $or: [{ username }, { email }],
  });

  if (isUserExists) {
    return res.status(409).json({
      message: "username or email is duplicated",
    });
  }

  const countOfUser = await userModel.countDocuments();

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await userModel.create({
    name,
    username,
    email,
    phone,
    password: hashedPassword,
    role: countOfUser > 0 ? "USER" : "ADMIN",
  });

  const userObject = user.toObject();
  Reflect.deleteProperty(userObject, "password");

  const accessToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "30 day",
  });

  return res.status(201).json({ userObject, accessToken });
};

exports.login = async (req, res) => {
  const { identifire, password } = req.body;
  const mainUser = await userModel.findOne({
    $or: [{ username: identifire }, { email: identifire }],
  });

  if (!mainUser) {
    return res.status(401).json({
      message: "There is no user with this email or username",
    });
  }

  const isPasswordValid = await bcrypt.compare(password, mainUser.password);

  if (!isPasswordValid) {
    return res.status(401).json({
      message: "Password is not valid",
    });
  }

  const accessToken = jwt.sign({ id: mainUser._id }, process.env.JWT_SECRET);

  return res.json({ accessToken });
};

exports.getMe = async (req, res) => {};
