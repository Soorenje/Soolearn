const express = require("express");
const controller = require("../../controllers/V1/course");
const authMiddleware = require("../../middlewares/auth");
const isAdminMiddleware = require("../../middlewares/isAdmin");
const multer = require("multer");
const multerStorage = require("../../utils/uploader");

const router = express.Router();

router.route("/").post(
  authMiddleware,
  isAdminMiddleware,
  multer({
    storage: multerStorage,
    limits: { fileSize: 3 * 1024 * 1024 },
  }).single("cover"),
  controller.create
);

router.route("/popular").get(controller.popular);
router.route("/presell").get(controller.presell);
router.route("/:href").get(authMiddleware, controller.getOne);

router
  .route("/:id")
  .delete(authMiddleware, isAdminMiddleware, controller.removeCourse);

router.route("/related/:href").get(controller.getRelated);

router.route("/:id/session").post(
  multer({
    storage: multerStorage,
    limits: { fileSize: 100 * 1024 * 1024 },
  }).single("video"),
  authMiddleware,
  isAdminMiddleware,
  controller.createSession
);

router.route("/category/:href").get(controller.getCoursesByCategory);

router.route("/:href/:sessionID").get(controller.getSessionInfo);

router
  .route("/session/:id")
  .delete(authMiddleware, isAdminMiddleware, controller.removeSession);

router.route("/:id/register").post(authMiddleware, controller.register);

module.exports = router;
