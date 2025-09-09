const { isValidObjectId } = require("mongoose");
const categoryModel = require("../../models/category");
const courseModel = require("../../models/course");
const categoryValidator = require("../../validators/category");

exports.getAll = async (req, res) => {
  try {
    const categories = await categoryModel.find({}).select("-__v").lean();
    return res.json(categories);
  } catch (error) {
    return res.status(500).json(error);
  }
};

exports.create = async (req, res) => {
  try {
    const resultValdation = categoryValidator(req.body);
    if (resultValdation != true) {
      return res.status(422).json(resultValdation);
    }
    const { title, href } = req.body;
    const add = await categoryModel.create({
      title,
      href,
    });
    res.status(201).json({
      message: "Category added successfully",
    });
  } catch (error) {
    return res.status(500).json(error);
  }
};

exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(422).json({
        message: "Invalid Category ID",
      });
    }
    const remove = await categoryModel.findByIdAndDelete({ _id: id });
    if (!remove) {
      return res.status(404).json({
        message: "Category not found",
      });
    }
    return res.json({
      message: "Category deleted successfully",
    });
  } catch (error) {
    return res.status(500).json(error);
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(422).json({
        message: "Invalid Category ID",
      });
    }
    const resultValdation = categoryValidator(req.body);

    if (resultValdation != true) {
      return res.status(422).json(resultValdation);
    }
    const { title, href } = req.body;
    const update = await categoryModel.findByIdAndUpdate(
      { _id: id },
      {
        title,
        href,
      }
    );
    if (!update) {
      return res.status(404).json({
        message: "Category not found",
      });
    }
    return res.json({
      message: "Category updated successfully",
    });
  } catch (error) {
    return res.status(500).json(error);
  }
};

