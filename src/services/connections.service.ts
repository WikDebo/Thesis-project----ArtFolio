import api from "./api";

const API_URL = "/connection/";

class ConnectionsService {
  // Follow a user
  follow(username: string) {
    return api.post(API_URL, { username }).then(res => res.data);
  }

  // Unfollow a user
  unfollow(username: string) {
    return api.delete(API_URL, { data: { username } }).then(res => res.data);
  }

  // Is logged-in user following X?
  checkFollowStatus(username: string) {
    return api.get(`${API_URL}${username}/status`).then(res => res.data);
  }

  // Followers / following
  getFollowerStats(username: string) {
    return api.get(`${API_URL}${username}/stats`).then(res => res.data);
  }

  getFollowing() {
    return api.get(`${API_URL}following`).then(res => res.data);
  }

  getFollowers() {
    return api.get(`${API_URL}followers`).then(res => res.data);
  }
  getUsersFollowing(username: string) {
    return api.get(`${API_URL}${username}/following`).then(res => res.data);
  }

  getUsersFollowers(username: string) {
    return api.get(`${API_URL}${username}/followers`).then(res => res.data);
  }
}

export default new ConnectionsService();
