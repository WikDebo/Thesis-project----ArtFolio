import React, { useEffect, useState, useContext } from "react";
import { Link, useParams } from "react-router-dom";
import ProfileService from "../services/profile.service";
import LinksService from "../services/links.service";
import SkillService from "../services/skills.service";
import ConnectionsService from "../services/connections.service";
import GalleryService from "../services/gallery.service";
import PortfolioService from "../services/portfolio.service";
import type { IUser, IUserLink, IUserSkill } from "../types/user.type";
import type { IGalleryFile } from "../types/gallery.type";
import type { IPortfolio } from "../types/portfolio.type";
import AuthContext from "../context/AuthContext";

type ModalType = "followers" | "following";

const Profile: React.FC = () => {
  const { username } = useParams();
  const { currentUser } = useContext(AuthContext);
  const isOwnProfile = !username || username === currentUser?.username;

  const [user, setUser] = useState<IUser | null>(null);
  const [links, setLinks] = useState<IUserLink[]>([]);
  const [skills, setSkills] = useState<IUserSkill[]>([]);
  const [galleryItems, setGalleryItems] = useState<IGalleryFile[]>([]);
  const [portfolio, setPortfolio] = useState<IPortfolio | null>(null);
  const [followers, setFollowers] = useState<IUser[]>([]);
  const [following, setFollowing] = useState<IUser[]>([]);
  const [followerCount, setFollowerCount] = useState<number>(0);
  const [followingCount, setFollowingCount] = useState<number>(0);
  const [isFollowing, setIsFollowing] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<ModalType | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const resp = isOwnProfile
          ? await ProfileService.getMyProfile()
          : await ProfileService.getUserByUsername(username!);
        setUser(resp.data);

        const stats = await ConnectionsService.getFollowerStats(
          resp.data.username
        );
        setFollowerCount(stats.followers);
        setFollowingCount(stats.following);

        if (!isOwnProfile) {
          const status = await ConnectionsService.checkFollowStatus(
            resp.data.username
          );
          setIsFollowing(status.isFollowing);
        }
      } catch (err: unknown) {
        if (err instanceof Error) setError(err.message);
        else setError("Unable to load profile.");
      }
    };
    loadProfile();
  }, [username, isOwnProfile]);

  useEffect(() => {
    if (!user) return;
    const loadLinks = async () => {
      try {
        const data = isOwnProfile
          ? await LinksService.getMyLinks()
          : await LinksService.getUserLinks(user.username);
        setLinks(data);
      } catch (err) {
        console.error("Links load error:", err);
      }
    };
    loadLinks();
  }, [user, isOwnProfile]);

  useEffect(() => {
    if (!user) return;
    const loadSkills = async () => {
      try {
        const data = isOwnProfile
          ? await SkillService.getMySkills()
          : await SkillService.getUserSkills(user.username);
        setSkills(data);
      } catch (err) {
        console.error("Links load error:", err);
      }
    };
    loadSkills();
  }, [user, isOwnProfile]);

  useEffect(() => {
    if (!user) return;
    const loadGallery = async () => {
      try {
        const data = isOwnProfile
          ? await GalleryService.getMyGalleryFiles()
          : await GalleryService.getUserGallery(user.username);
        setGalleryItems(data.slice(0, 10));
      } catch (err) {
        console.error("Gallery load error:", err);
      }
    };
    loadGallery();
  }, [user, isOwnProfile]);

  useEffect(() => {
    if (!user) return;
    const loadPortfolio = async () => {
      try {
        const data = isOwnProfile
          ? await PortfolioService.getMyPortfolio()
          : await PortfolioService.getPortfolio(user.username);
        setPortfolio(data);
      } catch (err) {
        console.error("Portfolio load error:", err);
      }
    };
    loadPortfolio();
  }, [user, isOwnProfile]);

  const handleFollow = async () => {
    if (!user || isFollowing === null) return;
    try {
      if (isFollowing) {
        await ConnectionsService.unfollow(user.username);
        setIsFollowing(false);
        setFollowerCount((prev) => prev - 1);
      } else {
        await ConnectionsService.follow(user.username);
        setIsFollowing(true);
        setFollowerCount((prev) => prev + 1);
      }
    } catch (err) {
      console.error("Follow error:", err);
    }
  };

  const openModal = async (type: ModalType) => {
    if (!user) return;
    setModalType(type);
    setIsModalOpen(true);
    try {
      if (type === "followers") {
        const data = await ConnectionsService.getUsersFollowers(user.username);
        setFollowers(data.map((f: { FollowerUser: IUser }) => f.FollowerUser));
      } else {
        const data = await ConnectionsService.getUsersFollowing(user.username);
        setFollowing(
          data.map((f: { FollowingUser: IUser }) => f.FollowingUser)
        );
      }
    } catch (err) {
      console.error("Modal load error:", err);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalType(null);
  };

  if (error) return <p>{error}</p>;
  if (!user) return <p>Could not load profile.</p>;

  return (
    <div className="profile">
      <div className="page-content">
        {isOwnProfile && (
          <div className="profile__edit-icon">
            <Link to="/profile/edit">
              <span className="material-symbols-outlined">edit</span>
            </Link>
          </div>
        )}
        <header className="profile__wrapper">
          <div className="profile__wrapper__info">
            <div className="profile__wrapper__avatar">
              <img
                className="profile__wrapper__avatar-img"
                src={
                  user.profilephoto
                    ? `http://localhost:8080/uploads/${user.profilephoto}`
                    : "/preview.png"
                }
                alt={user.username}
              />
            </div>
            <h2>{user.username}</h2>
            <h3 className="email">{user.email}</h3>
            <p className="profile-title">{user.usertitle ?? "No title"}</p>

            {!isOwnProfile && isFollowing !== null && (
              <button className="btn-follow" onClick={handleFollow}>
                {isFollowing ? "Unfollow" : "Follow"}
              </button>
            )}

            <span className="profile__wrapper__following">
              <button
                className="btn-special"
                onClick={() => openModal("followers")}
              >
                <p className="medium">{followerCount} Followers</p>
              </button>
              <button
                className="btn-special"
                onClick={() => openModal("following")}
              >
                <p className="medium">{followingCount} Following</p>
              </button>
            </span>

            <div className="profile-links">
              <p>You can also follow me on:</p>
              <div className="link-list">
                {links.map((l) => (
                  <div key={l.id} className="link-item">
                    <a href={l.link} target="_blank" rel="noreferrer">
                      {l.link}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="profile__wrapper__info">
            <section className="profile__section">
              <h3 className="section-title">About me</h3>
              <p className="medium profile__section__about">
                {user.bio ?? "No bio provided"}
              </p>
            </section>
            <section className="profile__section">
              <h3 className="section-title">Artist's statement</h3>
              <p className="medium profile__section__about">
                {user.statement ?? "No bio provided"}
              </p>
            </section>
            <section className="profile__section">
              <div className="profile-links">
                <h3 className="section-title">My Skills:</h3>
                <div className="link-list">
                  {skills.map((s) => (
                    <div key={s.id} className="link-item">
                      <p className="medium profile__section__about">
                        {s.skill}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </header>

        <section className="profile__section">
          <h3 className="section-title">My Portfolio</h3>
          <Link
            to={`/profile/${user.username}/portfolio`}
            className="portfolio-link"
          >
            <strong>{portfolio?.title || "No portfolio yet"}</strong>
            <p className="truncate medium">{portfolio?.description}</p>
          </Link>
          <Link to={`/profile/${user.username}/portfolio`}>
            View Full Portfolio →
          </Link>
        </section>

        <section className="profile__section">
          <h3 className="section-title">My Gallery</h3>
          {galleryItems.length > 0 ? (
            <div className="gallery__grid">
              {galleryItems.map((f) => (
                <Link
                  key={f.id}
                  to={`/profile/${user.username}/gallery`}
                  className="gallery__item-container"
                >
                  <img
                    src={`http://localhost:8080${f.path}`}
                    alt={f.alt || ""}
                    className="gallery__item"
                  />
                </Link>
              ))}
            </div>
          ) : (
            <p>No gallery items yet.</p>
          )}
          <Link
            to={`/profile/${user.username}/gallery`}
            className="gallery-snippet__view-all"
          >
            View Full Gallery →
          </Link>
        </section>

        {isModalOpen && modalType && (
          <button className="modal-backdrop" onClick={closeModal}>
            <span
              className="modal-content"
              onClick={(e) => e.stopPropagation()}
            >
              <a onClick={closeModal}>Close</a>
              <h3>{modalType === "followers" ? "Followers" : "Following"}</h3>
              <ul>
                {(modalType === "followers" ? followers : following).map(
                  (u) => (
                    <li key={u.id}>
                      <Link
                        to={`/profile/${u.username}`}
                        className="feed__profile"
                        onClick={closeModal}
                      >
                        <img
                          src={
                            u.profilephoto
                              ? `http://localhost:8080/uploads/${u.profilephoto}`
                              : "/preview.png"
                          }
                          alt={u.username}
                          className="feed__profile-img"
                        />
                        <span>{u.username}</span>
                      </Link>
                    </li>
                  )
                )}
              </ul>
            </span>
          </button>
        )}
      </div>
    </div>
  );
};

export default Profile;
