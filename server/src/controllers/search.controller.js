const db = require("../models");
const User = db.users;
const Portfolio = db.portfolios;
const GalleryFiles = db.galleryFiles;
const { Op } = require("sequelize");

exports.searchEverything = async (req, res) => {
  try {
    const query = req.query.query || "*";
    const searchTerm = query === "*" ? null : query;

    // Users search
    const users = await User.findAll({
      where: searchTerm
        ? {
            [Op.or]: [
              { username: { [Op.like]: `%${searchTerm}%` } },
              { bio: { [Op.like]: `%${searchTerm}%` } },
            ],
          }
        : {},
      attributes: ["id", "username", "profilephoto", "bio"],
      limit: 20,
    });

    // Portfolios search
    const portfolios = await Portfolio.findAll({
      where: searchTerm
        ? {
            [Op.or]: [
              { title: { [Op.like]: `%${searchTerm}%` } },
              { description: { [Op.like]: `%${searchTerm}%` } },
            ],
          }
        : {},
      include: [
        { model: User, as: "user", attributes: ["id", "username", "profilephoto"] },
      ],
      limit: 20,
    });

    // Gallery search (caption OR alt)
    const gallery = await GalleryFiles.findAll({
      where: searchTerm
        ? {
            [Op.or]: [
              { caption: { [Op.like]: `%${searchTerm}%` } },
              { alt: { [Op.like]: `%${searchTerm}%` } },
            ],
          }
        : {},
      include: [
        { model: User, as: "user", attributes: ["id", "username", "profilephoto"] },
      ],
      limit: 20,
    });

    res.json({ users, portfolios, gallery });
  } catch (err) {
    console.error("Search failed:", err);
    res.status(500).json({ error: "Search failed." });
  }
};
