import axios from "axios";
import TokenService from "./token.service";
//import EventBus from "../common/EventBus";

const instance = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: { "Content-Type": "application/json" },
});

instance.interceptors.request.use(
  (config) => {
    const token = TokenService.getLocalAccessToken();
    if (token) {
      config.headers["x-access-token"] = token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

instance.interceptors.response.use(
  res => res,
  async err => {
    const originalConfig = err.config;

    if (originalConfig.url !== "/auth/signin" && err.response) {
     if (err.response.status === 401 && !originalConfig._retry) {
        originalConfig._retry = true;

      try {
        const rs = await instance.post("/auth/refreshtoken", {
          refreshToken: TokenService.getLocalRefreshToken(),
        });

        const { accessToken } = rs.data;
        TokenService.updateLocalAccessToken(accessToken);
        return instance(originalConfig);
      } catch {
        TokenService.removeUser();
      }
    }
  }
    return Promise.reject(err);
  }
);

export default instance;
