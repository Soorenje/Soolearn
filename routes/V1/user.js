const express = require("express");
const controller = require("../../controllers/V1/user");
const authMiddleware = require("./../../middlewares/auth");
const isAdminMiddleware = require("./../../middlewares/isAdmin");

const router = express.Router();

router
  .route("/")
  .get(authMiddleware, isAdminMiddleware, controller.getAll)
  .put(authMiddleware, controller.updateUser);

router
  .route("/:id")
  .delete(authMiddleware, isAdminMiddleware, controller.removeUser);

router
  .route("/role")
  .put(authMiddleware, isAdminMiddleware, controller.changeRole);

router
  .route("/ban/:id")
  .post(authMiddleware, isAdminMiddleware, controller.banUser);

module.exports = router;
