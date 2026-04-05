const express = require("express");
const router = express.Router();
const likesController = require("../controllers/likes.controller");
const { authJwt } = require("../middleware");

// // Like / Unlike
// router.post("/like", [authJwt.verifyToken], likesController.likeFile);
// router.post("/unlike", [authJwt.verifyToken], likesController.unlikeFile);

// // Get likes
// router.get("/file/:fileId", [authJwt.verifyToken], likesController.getFileLikes);
// router.get("/status/:fileId", [authJwt.verifyToken], likesController.checkLikeStatus);
// router.get("/count/:fileId", [authJwt.verifyToken], likesController.getLikeCount);
// router.get("/user/:username", [authJwt.verifyToken], likesController.getUserLikes);
// Like / Unlike
router.post("/files/:fileId", [authJwt.verifyToken], likesController.likeFile);
router.delete("/files/:fileId", [authJwt.verifyToken], likesController.unlikeFile);

// Get likes
router.get("/files/:fileId", [authJwt.verifyToken], likesController.getFileLikes);
router.get("/files/:fileId/status", [authJwt.verifyToken], likesController.checkLikeStatus);
router.get("/files/:fileId/count", [authJwt.verifyToken], likesController.getLikeCount);
router.get("/users/:username", [authJwt.verifyToken], likesController.getUserLikes);

module.exports = router;
