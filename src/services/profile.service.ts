import api from "./api";
const API_URL = "/users";

class ProfileService {
  getMyProfile() {
    return api.get(`${API_URL}/me`);
  }
  async getUserByUsername(username: string) {
    return api.get(`${API_URL}/${username}`);
  }
  updateProfile(formData: FormData) {
  return api.put(`${API_URL}/me`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
}
  changePassword(oldPassword: string, newPassword: string){
    return api.put(`${API_URL}/me/password`,{ 
      oldPassword, 
      newPassword 
    });
  }
  deleteProfilePhoto() {
    return api.delete(`${API_URL}/me/profilephoto`);
  }
  deleteMyAccount() {
    return api.delete(`${API_URL}/me`);
  }
  adminDeleteAccount(id:number) {
    return api.delete(`${API_URL}/${id}`)
  }
}
export default new ProfileService();