module.exports = (sequelize, Sequelize) => {
  const GalleryFiles = sequelize.define("gallery_files", {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    fileName: {
      type: Sequelize.STRING,
    },
    caption: {
      type: Sequelize.STRING,
    },
    alt: {
      type: Sequelize.STRING,
    },
    path: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    userId: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },
  });
  return GalleryFiles;
};
