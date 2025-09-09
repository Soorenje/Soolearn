const express = require("express");
const cors = require("cors");
const path = require("path");
const authRouter = require("./routes/V1/auth");
const userRouter = require("./routes/V1/user");
const categoryRouter = require("./routes/V1/category")
const courseRouter = require("./routes/V1/course")
const commentRouter = require("./routes/V1/comment")


const app = express();

app.use(
  "/courses/covere",
  express.static(path.join(__dirname, "courses", "covers"))
);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use("/v1/auth", authRouter);
app.use("/v1/user", userRouter);
app.use("/v1/category" , categoryRouter)
app.use("/v1/courses" , courseRouter)
app.use("/v1/comments" , commentRouter)


module.exports = app;

