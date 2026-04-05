const db = require("../models");
const User = db.users;
const Connections = db.connections;
const GalleryFiles = db.galleryFiles;
const Likes = db.likes;
const { Op, fn, col } = require("sequelize");

exports.getHomeFeed = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 60;
    const skip = (page - 1) * limit;

    const posts = await GalleryFiles.findAll({
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "username", "profilephoto"]
        },
        {
          model: Likes,
          as: "likes",
          attributes: [],
          required: false, // include posts with 0 likes
        }
      ],
      attributes: {
        include: [[fn("COUNT", col("likes.id")), "likeCount"]],
      },
      
      group: ["gallery_files.id", "user.id"],
      order: [[fn("COUNT", col("likes.id")), "DESC"]],
      offset: skip,
      limit,
      subQuery: false, //Pagination
    });

    res.json(posts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load home feed." });
  }
};
//following page
exports.getFollowingFeed = async (req, res) => {
  try {
    const userId = req.userId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 60;
    const skip = (page - 1) * limit;

    const following = await Connections.findAll({
      where: { followerId: userId },
      attributes: ["followingId"]
    });
    const followingIds = following.map(f => f.followingId);

    if (!followingIds.length) return res.json([]);

    const posts = await GalleryFiles.findAll({
      where: { userId: { [Op.in]: followingIds } },
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "username", "profilephoto"]
        },
        {
          model: Likes,
          as: "likes",
          attributes: [],
          required: false,
        }
      ],
      attributes: {
        include: [[fn("COUNT", col("likes.id")), "likeCount"]],
      },
      
      group: ["gallery_files.id", "user.id"],
      order: [["createdAt", "DESC"]],
      offset: skip,
      limit,
      subQuery: false,
    });

    res.json(posts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load following feed." });
  }
};
