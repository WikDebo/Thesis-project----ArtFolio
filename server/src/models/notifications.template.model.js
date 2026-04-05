module.exports = (sequelize, Sequelize) => {
  const NotificationsTemplate = sequelize.define("notifications-template", {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    title: {
      type: Sequelize.STRING,
    },
    description: {
      type: Sequelize.STRING,
    },
    sourceType: {
      type: Sequelize.STRING,
    },
    type: {
      type: Sequelize.STRING,
    },
    content: {
      type: Sequelize.STRING,
    },
  });

  return NotificationsTemplate;
};
