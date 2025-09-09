const express = require("express");
const controller = require("./../../controllers/V1/article");
const authMiddleware = require("./../../middlewares/auth");
const isAdminMiddleware = require("./../../middlewares/isAdmin");

const router = express.Router();

router
  .route("/")
  .get(controller.getAll)
  .post(authMiddleware, isAdminMiddleware, controller.create);

module.exports = router;
    