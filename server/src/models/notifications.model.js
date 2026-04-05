module.exports = (sequelize, Sequelize) => {
  const Notifications = sequelize.define("notifications", {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },
    senderId: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },
    sourceType: {
      type: Sequelize.STRING,
    },
    type: {
      type: Sequelize.STRING,
    },
    read: {
      type: Sequelize.BOOLEAN,
      defaultValue: false
    },
    content: {
      type: Sequelize.STRING,
    },
  }
);

  return Notifications;
};
