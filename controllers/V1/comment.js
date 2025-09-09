const { isValidObjectId } = require("mongoose");
const commentModel = require("../../models/comment");
const courseModel = require("../../models/course");
const commentValidator = require("../../validators/comment");

exports.create = async (req, res) => {
  try {
    const resultValidation = commentValidator(req.body);
    if (!resultValidation) {
      return res.status(422).json(resultValidation);
    }
    const { body, courseHref, score } = req.body;

    const mainCourse = await courseModel.findOne({ href: courseHref });

    const isDuplicateComment = await commentModel.findOne({
      course: mainCourse._id,
      creator: req.user._id,
      body
    });

    if (isDuplicateComment) {
      return res.status(422).json({
        message: "You have already submitted this comment for this course"
      })
    }

    const createComment = await commentModel.create({
      body,
      course: mainCourse._id,
      creator: req.user._id,
      score,
      isAnswer: 0,
    });
    return res.status(201).json({
      message: "Comment added successfully",
      createComment,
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
        meesage: "commentID is not valid",
      });
    }
    const remove = await commentModel.findByIdAndDelete(id).lean();
    
    if (!remove) {
      return res.status(404).json({
        message: "Comment not found",
      });
    }
    return res.json({
      message: "Comment deleted successfully",
    });
  } catch (error) {
    return res.status(500).json(error);
  }
};

exports.accept = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(422).json({
      message: "CommentID is not valid",
    });
  }
  const acceptComment = await commentModel.findByIdAndUpdate(id, {
    isAccept: 1,
  });
  if (!acceptComment) {
    return res.status(404).json({
      message: "Comment not found",
    });
  }
  return res.json({
    message: "Comment accepted successfully",
    acceptComment,
  });
};

exports.reject = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(422).json({
      message: "CommentID is not valid",
    });
  }
  const rejectComment = await commentModel.findByIdAndUpdate(id, {
    isAccept: 0,
  });
  if (!rejectComment) {
    return res.status(404).json({
      message: "Comment not found",
    });
  }
  return res.json({
    message: "Comment rejected successfully",
    rejectComment,
  });
};

exports.answer = async (req, res) => {
  const { body } = req.body;
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(422).json({
      message: "CommentID is not valid",
    });
  }
  const acceptedComment = await commentModel.findByIdAndUpdate(id, {
    isAccept: 1,
  });

  if (!acceptedComment) {
    return res.status(404).json({
      message: "Comment not found",
    });
  }
  const answerComment = await commentModel.create({
    body,
    course: acceptedComment.course,
    creator: req.user._id,
    isAccept: 1,
    isAnswer: true,
    mainCommentID: id,
  });
  return res.status(201).json({
    message: "Comment Added successfully",
  });
};
