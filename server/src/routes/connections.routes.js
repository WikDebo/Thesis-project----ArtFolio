const express = require("express");
const router = express.Router();
const controller = require("../controllers/connections.controller");
const { authJwt } = require("../middleware");

// CORS headers for all requests
router.use((req, res, next) => {
  res.header(
    "Access-Control-Allow-Headers",
    "x-access-token, Origin, Content-Type, Accept"
  );
  next();
});

// Follow / Unfollow
router.post("/", [authJwt.verifyToken], controller.createConnection);
router.delete("/", [authJwt.verifyToken], controller.unfollow);

router.get("/following", [authJwt.verifyToken], controller.getFollowing);
router.get("/followers", [authJwt.verifyToken], controller.getFollowers);

router.get("/:username/following", [authJwt.verifyToken], controller.getUsersFollowing);
router.get("/:username/followers", [authJwt.verifyToken], controller.getUsersFollowers);
// Follower stats
router.get("/:username/stats", [authJwt.verifyToken], controller.getFollowerStats);

// Check follow status
router.get("/:username/status", [authJwt.verifyToken], controller.checkFollowStatus);

module.exports = router;
