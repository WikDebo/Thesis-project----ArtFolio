const config = require("../config/db.config");
const Sequelize = require("sequelize");

const sequelize = new Sequelize(config.DB, config.USER, config.PASSWORD, {
  host: config.HOST,
  dialect: config.dialect,
  define: {},
  pool: config.pool
});

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Models
db.refreshToken = require("../models/refreshToken.model.js")(sequelize, Sequelize);
db.users = require("./users.model.js")(sequelize, Sequelize);
db.roles = require("./roles.model.js")(sequelize, Sequelize);
db.links = require("./links.model.js")(sequelize, Sequelize);
db.skills = require("./skills.model.js")(sequelize, Sequelize);
db.connections = require("./connections.model.js")(sequelize, Sequelize);
db.portfolios = require("./portfolios.model.js")(sequelize, Sequelize);
db.portfolioFiles = require("./portfolio-files.model.js")(sequelize, Sequelize);
db.category = require("./category.model.js")(sequelize, Sequelize);
db.galleryFiles = require("./gallery-files.model.js")(sequelize, Sequelize);
db.likes = require("./likes.model.js")(sequelize, Sequelize);
db.notifications = require("./notifications.model.js")(sequelize, Sequelize);
db.notificationsTemplate = require("./notifications.template.model.js")(sequelize, Sequelize);

/* -------------------------
   ROLES ↔ USERS
------------------------- */
db.roles.belongsToMany(db.users, { through: "user_roles", as: "users" });
db.users.belongsToMany(db.roles, { through: "user_roles", as: "roles" });

db.refreshToken.belongsTo(db.users, {
  foreignKey: "userId",
  onDelete: "CASCADE"
});
db.users.hasOne(db.refreshToken, {
  foreignKey: "userId",
  onDelete: "CASCADE",
  hooks: true
});

db.ROLES = ["admin", "user"];

/* -------------------------
   FOLLOWERS SYSTEM
------------------------- */
// followers → people who follow me
db.users.belongsToMany(db.users, {
  through: db.connections,
  as: "Followers",
  foreignKey: "followingId",
  otherKey: "followerId",
  onDelete: "CASCADE"
});

db.users.belongsToMany(db.users, {
  through: db.connections,
  as: "Following",
  foreignKey: "followerId",
  otherKey: "followingId",
  onDelete: "CASCADE"
});
// connection aliases
db.connections.belongsTo(db.users, { as: "FollowerUser", foreignKey: "followerId" });
db.connections.belongsTo(db.users, { as: "FollowingUser", foreignKey: "followingId" });

/* -------------------------
   LINKS ↔ USERS
------------------------- */
db.links.belongsTo(db.users, {
  foreignKey: "userId",
  as: "user",
  onDelete: "CASCADE"
});
db.users.hasMany(db.links, {
  foreignKey: "userId",
  as: "links",
  onDelete: "CASCADE",
  hooks: true
});

db.skills.belongsTo(db.users, {
  foreignKey: "userId",
  as: "user",
  onDelete: "CASCADE"
});
db.users.hasMany(db.skills, {
  foreignKey: "userId",
  as: "skills",
  onDelete: "CASCADE",
  hooks: true
});


/* -------------------------
   USER ↔ PORTFOLIO STRUCTURE
------------------------- */
db.users.hasOne(db.portfolios, { foreignKey: "userId", as: "portfolio" });
db.portfolios.belongsTo(db.users, { foreignKey: "userId", as: "user" });

db.portfolios.hasMany(db.category, { foreignKey: "portfolioId", as: "categories" });
db.category.belongsTo(db.portfolios, { foreignKey: "portfolioId", as: "portfolio" });

db.category.hasMany(db.portfolioFiles, { foreignKey: "categoryId", as: "portfolioFiles" });
db.portfolioFiles.belongsTo(db.category, { foreignKey: "categoryId", as: "category" });

/* -------------------------
   GALLERY ↔ USERS
------------------------- */
db.users.hasMany(db.galleryFiles, {
  foreignKey: "userId",
  as: "files",
  onDelete: "CASCADE",
  hooks: true
});
db.galleryFiles.belongsTo(db.users, {
  foreignKey: "userId",
  as: "user",
  onDelete: "CASCADE"
});

/* -------------------------
   LIKES SYSTEM (CORRECTED)
------------------------- */
// M:N relation
db.galleryFiles.belongsToMany(db.users, { 
  through: db.likes,
  as: "likedBy",
  foreignKey: "fileId",
  otherKey: "userId"
});

db.users.belongsToMany(db.galleryFiles, { 
  through: db.likes,
  as: "likedFiles",
  foreignKey: "userId",
  otherKey: "fileId"
});
// For includes
db.likes.belongsTo(db.users, {
  foreignKey: "userId",
  as: "user",
  onDelete: "CASCADE"
});
db.likes.belongsTo(db.galleryFiles, { foreignKey: "fileId", as: "file" });
db.users.hasMany(db.likes, {
  foreignKey: "userId",
  as: "likes",
  onDelete: "CASCADE",
  hooks: true
});
db.galleryFiles.hasMany(db.likes, { foreignKey: "fileId", as: "likes" });
/* -------------------------
   NOTIFICATIONS
------------------------- */
db.notifications.belongsTo(db.users, {
  foreignKey: "userId",
  as: "recipient",
  onDelete: "CASCADE"
});
db.notifications.belongsTo(db.users, {
  foreignKey: "senderId",
  as: "sender",
  onDelete: "CASCADE"
});
db.notifications.belongsTo(db.notificationsTemplate, { foreignKey: "templateId", as: "template" });
//db.notifications.belongsTo(db.galleryFiles, { foreignKey: "fileId", as: "file" });

// // Optional: if notification is related to a file (like photo liked)
// db.notifications.belongsTo(db.galleryFiles, { foreignKey: "fileId", as: "file" });

// // Reverse associations (if needed)
db.users.hasMany(db.notifications, {
  foreignKey: "userId",
  as: "notifications",
  onDelete: "CASCADE",
  hooks: true
});

db.users.hasMany(db.notifications, {
  foreignKey: "senderId",
  as: "sentNotifications",
  onDelete: "CASCADE",
  hooks: true
});

db.notificationsTemplate.hasMany(db.notifications, { foreignKey: "templateId", as: "notifications" });
// db.galleryFiles.hasMany(db.notifications, { foreignKey: "fileId", as: "notifications" });

module.exports = db;
