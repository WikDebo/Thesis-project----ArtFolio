import api from "./api";
import TokenService from "./token.service";
import type { IUser, IAuth } from "../types/user.type";

const API_URL = "/auth/";

class AuthService {
  async login(username: string, password: string): Promise<IUser & IAuth> {
    const response = await api.post<IUser & IAuth>(API_URL + "token", { username, password });
    TokenService.setUser(response.data);
    return response.data;
  }

async logout(): Promise<void> {
  try {
    const refreshToken = TokenService.getLocalRefreshToken();
    if (refreshToken) {
      await api.delete(API_URL + "token", { data: { refreshToken } });
    }
  } finally {
    TokenService.removeUser();
  }
}

  async register(username: string, email: string, password: string): Promise<IUser> {
    const response = await api.post<IUser>(API_URL + "new", { username, email, password });
    return response.data;
  }

  getCurrentUser(): (IUser & IAuth) | null {
    return TokenService.getUser();
  }

  async refreshToken(refreshToken: string): Promise<IAuth> {
  const response = await api.post<IAuth>(API_URL + "refreshtoken", { refreshToken });
  const { accessToken } = response.data;

  TokenService.updateLocalAccessToken(accessToken);
  return { accessToken, refreshToken };
}
}

export default new AuthService();
