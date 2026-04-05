import { createContext } from "react";
import type { IUser, IAuth } from "../types/user.type";

export interface IAuthContext {
  currentUser: (IUser & IAuth) | null;
  setCurrentUser: (user: (IUser & IAuth) | null) => void;
  logout: () => void;
}

const AuthContext = createContext<IAuthContext>({
  currentUser: null,
  setCurrentUser: () => {},
  logout: () => {},
});

export default AuthContext;
