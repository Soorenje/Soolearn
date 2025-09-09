const articleModel = require("./../../models/article");
const categoryModel = require("./../../models/category");
const articleValidator = require("../../validators/article");

exports.getAll = async (req, res) => {
  try {
    const articles = await articleModel.find({}).lean();
    return res.json(articles);
  } catch (error) {
    return res.status(500).json(error);
  }
};

exports.create = async (req, res) => {
  try {
    const validationResult = articleValidator(req.body);
    if (!validationResult) {
      return res.status(422).json(validationResult);
    }
    const { href, categoryID } = req.body;
    const checkHref = await articleModel.findOne({ href }).lean();
    if (checkHref) {
      return res.status(409).json({
        message: "An article with this href already exists",
      });
    }
    const checkCategory = await categoryModel.findById(categoryID);
    if (!checkCategory) {
      return res.status(409).json({
        message: "Category not found. Please choose a valid category",
      });
    }

    const add = await articleModel.create({
      ...body,
      author: req.user._id,
    });
    return res.status(201).json({
      message: "Article added seccessfully",
    });
  } catch (error) {
    return res.status(500).json(error);
  }
};
