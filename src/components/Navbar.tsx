import React, { useContext, useState, useRef, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import AuthContext from "../context/AuthContext";
import Notification from "./Notification";
import NotificationService from "../services/notifications.service";
import type { INotifications } from "../types/notifications.type";

const Navbar: React.FC = () => {
  const { currentUser, logout } = useContext(AuthContext);
  const isLoggedIn = !!currentUser;
  const username = currentUser?.username || "";
  const profilephoto = currentUser?.profilephoto || "";
  const isAdmin = currentUser?.roles?.includes("ROLE_ADMIN") || false;
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<INotifications[]>([]);
  const [openDropdown, setOpenDropdown] = useState<boolean>(false);
  const [burgerMenuOpen, setBurgerMenuOpen] = useState<boolean>(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    logout();
    navigate("/");
    setOpenDropdown(false);
    setBurgerMenuOpen(false);
  };

  useEffect(() => {
    let isMounted = true;

    const fetchNotifications = async () => {
      try {
        const data: INotifications[] = isLoggedIn
          ? await NotificationService.getNotifications()
          : [];
        if (isMounted) setNotifications(data);
      } catch (err) {
        if (isMounted) console.error("Failed to fetch notifications", err);
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [isLoggedIn]);

  useEffect(() => {
    if (!openDropdown) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        e.target instanceof Node &&
        !dropdownRef.current.contains(e.target)
      ) {
        setOpenDropdown(false);
      }
    };

    window.addEventListener("mousedown", handleClickOutside);
    return () => window.removeEventListener("mousedown", handleClickOutside);
  }, [openDropdown]);

  const renderMainLinks = (onClick?: () => void) => (
    <>
      <NavLink to="/" end onClick={onClick}>
        Home
      </NavLink>
      <NavLink to="/search" onClick={onClick}>
        Explore
      </NavLink>
      <NavLink to="/following" onClick={onClick}>
        Following
      </NavLink>
    </>
  );

  const renderUserDropdown = (onClick?: () => void) => (
    <>
      {isAdmin && (
        <li>
          <Link to="/admin" onClick={onClick}>
            Admin Board
          </Link>
        </li>
      )}
      <li>
        <Link to="/profile" onClick={onClick}>
          My Profile
        </Link>
      </li>
      <li>
        <Link to="/profile/portfolio" onClick={onClick}>
          My Portfolio
        </Link>
      </li>
      <li>
        <Link to="/profile/gallery" onClick={onClick}>
          My Gallery
        </Link>
      </li>
      <li>
        <Link to="/settings" onClick={onClick}>
          Settings
        </Link>
      </li>
      <li>
        <button className="logout-btn" onClick={handleLogout}>
          Log out
        </button>
      </li>
    </>
  );

  return (
    <header className="header">
      <div className="header__left">
        <NavLink to="/" end>
          <h2>ArtFolio</h2>
        </NavLink>
      </div>

      <nav className="header__center desktop-only">{renderMainLinks()}</nav>

      <div className="header__right">
        {!isLoggedIn ? (
          <div className="header__btn-menu">
            <Link className="btn__outline" to="/signup">
              Create Account
            </Link>
            <Link
              className="btn__outline desktop-only"
              data-cy="loginModal"
              to="/login"
            >
              Sign In
            </Link>
          </div>
        ) : (
          <>
            <Notification items={notifications} />
            <div
              ref={dropdownRef}
              className={`header__user-menu desktop-only tablet-only ${
                openDropdown ? "open" : ""
              }`}
            >
              <button
                className="dropdown-menu"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenDropdown((prev) => !prev);
                }}
              >
                <p className="medium username">{username}</p>
                <div className="avatar">
                  <img
                    src={
                      profilephoto
                        ? `http://localhost:8080/uploads/${profilephoto}`
                        : "/preview.png"
                    }
                    alt="avatar"
                  />
                </div>
              </button>

              {openDropdown && (
                <ul className="dropdown">
                  {renderUserDropdown(() => setOpenDropdown(false))}
                </ul>
              )}
            </div>
          </>
        )}

        {isLoggedIn && (
          <button
            className="burger-btn mobile-only"
            onClick={() => setBurgerMenuOpen((prev) => !prev)}
          >
            <span className="material-symbols-outlined burger-menu">menu</span>
          </button>
        )}
      </div>

      {burgerMenuOpen && isLoggedIn && (
        <div className="mobile-dropdown mobile-only">
          <div className="avatar">
            <img
              src={
                profilephoto
                  ? `http://localhost:8080/uploads/${profilephoto}`
                  : "/preview.png"
              }
              alt="avatar"
            />
          </div>
          {renderMainLinks(() => setBurgerMenuOpen(false))}
          <ul className="dropdown">
            {renderUserDropdown(() => setBurgerMenuOpen(false))}
          </ul>
        </div>
      )}
    </header>
  );
};

export default Navbar;
