import api from "./api";

const API_URL = "/notifications/";

class NotificationService {
  getNotifications() {
    return api.get(API_URL).then(res => res.data);
  }
  markAsRead(id: number) {
    return api.patch(`${API_URL}${id}`).then(res => res.data);
  }

  markAllAsRead() {
    return api.patch(`${API_URL}`).then(res => res.data);
  }

  deleteNotification(id: number) {
    return api.delete(`${API_URL}${id}`).then(res => res.data);
  }
}

export default new NotificationService();