import type { IAuth, IUser } from "../types/user.type";

class TokenService {
  getUser(): (IUser & IAuth) | null {
    const stored = localStorage.getItem("user");
    if (!stored) return null;
    try {
      return JSON.parse(stored);
    } catch {
      localStorage.removeItem("user");
      return null;
    }
  }

  setUser(user: IUser & IAuth): void {
    localStorage.setItem("user", JSON.stringify(user));
  }

  removeUser(): void {
    localStorage.removeItem("user");
  }

  getLocalAccessToken(): string | undefined {
    return this.getUser()?.accessToken;
  }

  getLocalRefreshToken(): string | undefined {
    return this.getUser()?.refreshToken;
  }

  updateStoredUser( partial: Partial<IUser>): (IUser & IAuth) | null {
  const user = this.getUser();
  if (!user) return null;

  const updatedUser = {
    ...user,
    ...partial,
  };

  this.setUser(updatedUser);
  return updatedUser;
}

 updateLocalAccessToken(token: string): (IUser & IAuth) | null {
    const user = this.getUser();
    if (!user) return null;
    const updated = { ...user, accessToken: token };
    this.setUser(updated);
    return updated;
  }
}

export default new TokenService();
