const express = require("express");
const controller = require("../../controllers/V1/category");
const authMiddleware = require("../../middlewares/auth");
const isAdminMiddleware = require("../../middlewares/isAdmin");

const router = express.Router();

router
  .route("/")
  .get(controller.getAll)
  .post(authMiddleware, isAdminMiddleware, controller.create);

router
  .route("/:id")
  .put(authMiddleware, isAdminMiddleware, controller.update)
  .delete(authMiddleware, isAdminMiddleware, controller.remove);


module.exports = router;
