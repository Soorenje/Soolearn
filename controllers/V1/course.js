const { isValidObjectId } = require("mongoose");
const courseModel = require("../../models/course");
const sessionModel = require("../../models/session");
const commentModel = require("../../models/comment");
const courseUserModel = require("../../models/course-user");
const categoryModel = require("../../models/category");
const courseValidator = require("../../validators/course");
const sessionValidator = require("../../validators/session");
const courseUserValidator = require("../../validators/course-user");

exports.create = async (req, res) => {
  try {
    const resultValdation = courseValidator(req.body);
    if (!resultValdation) {
      return res.status(422).json(resultValdation);
    }
    const { ...data } = req.body;
    const addCourse = await courseModel.create({
      ...data,
      cover: req.file.filename,
      creator: req.user._id,
    });
    if (!addCourse) {
      return res.status(404).json({
        message: "Course not found",
      });
    }
    const mainUser = await courseModel
      .findById({ _id: addCourse._id })
      .select("-__v")
      .populate("creator", "-password -__v")
      .lean();
    return res.status(201).json(mainUser);
  } catch (error) {
    return res.status(500).json(error);
  }
};

exports.getOne = async (req, res) => {
  try {
    const { href } = req.params;

    const course = await courseModel
      .findOne({ href })
      .populate("categoryID", "title")
      .populate("creator", "name");

    const sessions = await sessionModel.find({ course: course._id }).lean();
    const comments = await commentModel
      .find({ course: course._id, isAccept: 1 })
      .populate("creator", "-password")
      .populate("course")
      .lean();
    const studentsCount = await courseUserModel.countDocuments({
      course: course._id,
    });
    const isEnrolled = !!(await courseUserModel
      .findOne({ course: course._id, user: req.user.id })
      .lean());

    let allComment = [];

    comments.forEach((comment) => {
      comments.forEach((answerComment) => {
        if (String(comment._id) === String(answerComment.mainCommentID)) {
          allComment.push({
            ...comment,
            course: comment.course.name,
            creator: comment.creator.name,
            answerComment: {
              ...answerComment,
              course: answerComment.course.name,
              creator: answerComment.creator.name,
            },
          });
        }
      });
    });
    console.log(allComment.course);

    return res.json({
      course,
      sessions,
      comments: allComment,
      studentsCount,
      isEnrolled,
    });
  } catch (error) {
    return res.status(500).json(error.message);
  }
};

exports.removeCourse = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(422).json({
        message: "CourseID is no valid",
      });
    }
    const remove = await courseModel.findByIdAndDelete(id);
    if (!remove) {
      return res.status(404).json({
        message: "Course not found",
      });
    }
    return res.json({
      message: "Course removed seccessfully",
    });
  } catch (error) {
    return res.status(500).json(error);
  }
};

exports.createSession = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(422).json({
        message: "Invalid Course ID",
      });
    }
    const resultValidation = sessionValidator(req.body);
    if (!resultValidation) {
      return res.status(422).json(resultValdation);
    }
    const { title, time, free } = req.body;
    const create = await sessionModel.create({
      title,
      time,
      free,
      video: req.file.filename,
      course: id,
    });
    return res.status(201).json({
      message: "Session added successfully",
    });
  } catch (error) {
    return res.status(500).json(error);
  }
};

exports.getRelated = async (req, res) => {
  try {
    const { href } = req.params;
    const course = await courseModel.findOne({ href }).lean();
    if (!course) {
      return res.status(404).json({
        message: "Course not found",
      });
    }
    let relatedCourse = await courseModel
      .find({
        categoryID: course.categoryID,
      })
      .lean();

    relatedCourse = relatedCourse.filter((course) => course.href != href);
    return res.json(relatedCourse);
  } catch (error) {
    return res.status(500).json(error);
  }
};

exports.popular = async (req, res) => {
  try {
    const courses = await courseModel.find({}).lean();
    const students = await courseUserModel.find({}).lean();
    const comments = await commentModel.find({}).lean();
    let popular = [];

    courses.forEach((course) => {
      studentForCourse = students.filter(
        (student) => String(student.course) === String(course._id)
      );
      commetnForCourse = comments.filter(
        (comment) => String(comment.course) === String(course._id)
      );

      popular.push({
        ...course,
        studentsCount: studentForCourse.length,
        commentCount: commetnForCourse.length,
      });
    });

    popular.sort((a, b) => {
      if (a.studentsCount === b.studentsCount) {
        return b.commentCount - a.commentCount;
      }
      return b.studentsCount - a.studentsCount;
    });

    const top5 = popular.slice(0, 5);
    return res.json(top5);
  } catch (error) {
    return res.status(500).json(error.message);
  }
};

exports.presell = async (req, res) => {
  const presellCourse = await courseModel.find({
    status: "presell"
  })
  return res.json(presellCourse)
};

exports.getSessionInfo = async (req, res) => {
  try {
    const { href, sessionID } = req.params;
    if (!isValidObjectId(sessionID)) {
      return res.status(422).json({
        message: "Invalid session ID",
      });
    }
    const mainCourse = await courseModel.findOne({ href });
    const session = await sessionModel
      .findOne({ _id: sessionID })
      .select("-__v");
    const sessions = await sessionModel
      .find({ course: mainCourse._id })
      .select("-__v")
      .lean();
    return res.json({
      session,
      sessions,
    });
  } catch (error) {
    return res.status(500).json(error);
  }
};

exports.removeSession = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(422).json({
        message: "Invalid session ID",
      });
    }
    const remove = await sessionModel.findByIdAndDelete({ _id: id });
    if (!remove) {
      return res.status(422).json({
        message: "Session not found",
      });
    }
    return res.json({
      message: "Session Deleted Successfully",
      remove,
    });
  } catch (error) {
    return res.status(500).json(error);
  }
};

exports.register = async (req, res) => {
  try {
    const resultValdation = courseUserValidator(req.body);
    if (!resultValdation) {
      return res.status(422).json(resultValdation);
    }
    const { price } = req.body;
    const isUserAlreadyRegistered = await courseUserModel.findOne({
      user: req.user._id,
      course: req.params.id,
    });

    if (isUserAlreadyRegistered) {
      res.status(409).json({
        message: "User already registered in this course",
      });
    }
    const register = await courseUserModel.create({
      course: req.params.id,
      user: req.user._id,
      price,
    });
    return res.json({
      message: "You are registered successfully",
    });
  } catch (error) {
    res.status(500).json(error);
  }
};

exports.getCoursesByCategory = async (req, res) => {
  try {
    const { href } = req.params;
    const category = await categoryModel.findOne({ href });

    if (!category) {
      return res.json([]);
    }
    const courses = await courseModel
      .find({ categoryID: category._id })
      .select("-__v")
      .lean();

    if (!courses) {
      return res.status(404).json({
        message: "This category not have course",
      });
    }
    return res.json(courses);
  } catch (error) {
    return res.status(500).json(error);
  }
};
