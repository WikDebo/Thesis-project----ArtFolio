module.exports = (sequelize, Sequelize) => {
  const Skills = sequelize.define(
    "skills", {
   id: {
      type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true, 
    },
    skill: {
      type: Sequelize.STRING
    },
    userId: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },
  });

  return Skills;
};
