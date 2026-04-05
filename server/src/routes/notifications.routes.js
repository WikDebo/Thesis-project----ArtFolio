const express = require("express");
const router = express.Router();
const notifications = require("../controllers/notifications.controller");
const { authJwt } = require("../middleware");
// CORS headers for all requests

router.use((req, res, next) => {
  res.header(
    "Access-Control-Allow-Headers",
    "x-access-token, Origin, Content-Type, Accept"
  );
  next();
});


  router.get("/", [authJwt.verifyToken], notifications.getNotifications);
  router.patch("/:id", [authJwt.verifyToken], notifications.markAsRead);
  router.patch("/",[ authJwt.verifyToken], notifications.markAllAsRead);
  router.delete("/:id", [authJwt.verifyToken], notifications.deleteNotification);

module.exports = router;
