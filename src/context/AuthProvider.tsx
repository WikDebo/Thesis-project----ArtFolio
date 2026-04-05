import React, { useState, useEffect } from "react";
import AuthContext from "./AuthContext";
import AuthService from "../services/auth.service";
//import EventBus from "../common/EventBus";
import TokenService from "../services/token.service";

interface AuthProviderProps {
  children: React.ReactNode;
}

const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(TokenService.getUser());

  const logout = () => {
    AuthService.logout();
    setCurrentUser(null);
  };

  useEffect(() => {
    // przy mount sprawdzamy czy user jest w localStorage
    const user = TokenService.getUser();
    if (user) setCurrentUser(user);
  }, []);

  return (
    <AuthContext.Provider value={{ currentUser, setCurrentUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
