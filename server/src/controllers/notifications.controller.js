const db = require("../models");
const Notifications = db.notifications;
const User = db.users;
const NotificationsTemplate = db.notificationsTemplate;
const { Op } = require('sequelize');

// Get all notifications for logged-in user
exports.getNotifications = async (req, res) => {
  try {
    const userId = req.userId;
    const notifications = await Notifications.findAll({
      where: { userId, read: false },
      include: [
        { model: User, as: "sender", attributes: ["id", "username", "profilephoto"] },
        { model: NotificationsTemplate, as: "template", attributes: ["id","title","content"] }
      ],
      order: [["createdAt", "DESC"]],
    });
    res.send(notifications);
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};

// Mark a notification as read
exports.markAsRead = async (req, res) => {
  try {
    const userId = req.userId;
    const notificationId = req.params.id;

    const notification = await Notifications.findOne({ where: { id: notificationId, userId } });
    if (!notification) return res.status(404).send({ message: "Notification not found." });

    notification.read = true;
    await notification.save();

    res.send({ message: "Notification marked as read." });
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};

// Mark all notifications as read
exports.markAllAsRead = async (req, res) => {
  try {
    const userId = req.userId;
    await Notifications.update({ read: true }, { where: { userId } });
    res.send({ message: "All notifications marked as read." });
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};

// Delete a notification
exports.deleteNotification = async (req, res) => {
  try {
    const userId = req.userId;
    const notificationId = req.params.id;

    const deleted = await Notifications.destroy({ where: {createdAt: {[Op.lte]: new Date(Date.now() - (60*60*24*1000))}, id: notificationId, userId } });
    if (!deleted) return res.status(404).send({ message: "Notification not found." });

    res.send({ message: "Notification deleted successfully." });
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};
