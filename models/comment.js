const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    body: {
      type: String,
      required: true,
    },
    course: {
      type: mongoose.Types.ObjectId,
      ref: "Course",
      default: null,
    },
    article: {
      type: mongoose.Types.ObjectId,
      ref: "Course",
      default: null,
    },
    creator: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isAccept: {
      type: Number,
      enum: [0, 1],
      default: 0,
    },
    score: {
      type: Number,
      default: 5,
      enum: [1, 2, 3, 4, 5],
    },
    isAnswer: {
      type: Boolean,
      default: false,
    },
    mainCommentID: {
      type: mongoose.Types.ObjectId,
      ref: "Comment",
    },
  },
  { timestamps: true }
);

const model = mongoose.model("Comment", schema);

module.exports = model;
