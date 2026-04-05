const db = require("../models");
const Likes = db.likes;
const GalleryFiles = db.galleryFiles;
const User = db.users;
const Notifications = db.notifications;
const NotificationsTemplate = db.notificationsTemplate;
// Like a gallery file
exports.likeFile = async (req, res) => {
  try {
    const userId = req.userId;
    const fileId = req.params.fileId;
    if (!fileId) return res.status(400).send({ message: "fileId is required" });

    const alreadyLiked = await Likes.findOne({ where: { userId, fileId } });
    if (alreadyLiked) return res.status(400).send({ message: "You already liked this file." });

    await Likes.create({ userId, fileId, likedAt: new Date()});

    // --- Create notification ---
    const file = await GalleryFiles.findByPk(fileId);
    const sender = await User.findByPk(userId);
    const template = await NotificationsTemplate.findOne({ where: { type: "new_like" } });
    if (file && sender && template && file.userId !== userId) {
      await Notifications.create({
        userId: file.userId,
        senderId: userId,
        templateId: template.id,
        sourceType: template.sourceType,
        type: template.type,
        content: template.content
                  .replace("{sender}", sender.username)
                  .replace("{photo}", file.path )
      });
    }

    res.status(201).send({ message: "File liked successfully!" });
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};

// Unlike a gallery file
exports.unlikeFile = async (req, res) => {
  try {
    const userId = req.userId;
    const fileId = req.params.fileId;

    if (!fileId) return res.status(400).send({ message: "fileId is required" });

    const deleted = await Likes.destroy({ where: { userId, fileId } });

    if (!deleted) return res.status(404).send({ message: "Like not found." });

    res.send({ message: "File unliked successfully." });
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};

// Get all likes for a specific file
exports.getFileLikes = async (req, res) => {
  try {
    const fileId = req.params.fileId;

    const likes = await Likes.findAll({
      where: { fileId },
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "username", "profilephoto"]
        }
      ],
      order: [["likedAt", "DESC"]]
    });

    res.send(likes);
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};


// Check if the current user liked a file
exports.checkLikeStatus = async (req, res) => {
  try {
    const exists = await Likes.findOne({
      where: { userId: req.userId, fileId: req.params.fileId }
    });

    res.send({ isLiked: !!exists });
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};
exports.getLikeCount = async (req, res) => {
  try {
    const count = await Likes.count({
      where: {
        fileId: req.params.fileId,
      }
    });

    res.send({ fileId: req.params.fileId, likeCount: count });
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};

exports.getUserLikes = async (req, res) => {
  try {
    const username = req.params.username;

    const user = await User.findOne({
      where: { username },
      attributes: ["id"]
    });

    if (!user) {
      return res.status(404).send({ message: "User not found." });
    }

    const likedFiles = await Likes.findAll({
      where: { userId: user.id },
      include: [
        {
          model: GalleryFiles,
          as: "file",
          attributes: ["id", "path", "caption"]
        }
      ],
      order: [["likedAt", "DESC"]]
    });

    res.send(likedFiles);
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};

