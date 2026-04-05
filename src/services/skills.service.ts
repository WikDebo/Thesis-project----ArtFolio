import api from "./api";

const API_URL = "/skills/";

class SkillService {
  getMySkills() {
    return api.get(API_URL).then(res => res.data);
  }

  getUserSkills(username: string) {
    return api.get(`${API_URL}${username}`).then(res => res.data);
  }

  addSkill(skill: string) {
    return api.post(API_URL, { skill }).then(res => res.data);
  }

  updateSkill(id: number, skill: string) {
    return api.put(`${API_URL}${id}`, { skill }).then(res => res.data);
  }

  deleteSkill(id: number) {
    return api.delete(`${API_URL}${id}`).then(res => res.data);
  }
}

export default new SkillService();