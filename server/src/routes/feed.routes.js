const express = require("express");
const router = express.Router();
const { authJwt } = require("../middleware");
const feedController = require("../controllers/feed.controller");

// GET /api/feed
router.get("/home", [authJwt.verifyToken], feedController.getHomeFeed);
router.get("/following", [authJwt.verifyToken], feedController.getFollowingFeed);
//  router.get(
//     "/api/users",
//     [authJwt.verifyToken],
//     settingsController.searchUsers
//   );

module.exports = router;
