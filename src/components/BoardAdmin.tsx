import React, { useEffect, useContext } from "react";
import AuthContext from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const BoardAdmin: React.FC = () => {
  const { currentUser, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  useEffect(() => {
    if (!currentUser || !currentUser.roles?.includes("ROLE_ADMIN")) {
      logout(); // usuwa usera i token
      navigate("/login");
    }
  }, [currentUser, logout, navigate]);

  if (!currentUser) return null;

  return <div>Admin Board - Welcome {currentUser.username}</div>;
};

export default BoardAdmin;
