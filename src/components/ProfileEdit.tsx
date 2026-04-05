import React, {
  useEffect,
  useState,
  useContext,
  type ChangeEvent,
} from "react";
import { useNavigate } from "react-router-dom";
import { Formik, Field, Form, ErrorMessage } from "formik";
import * as Yup from "yup";
import ProfileService from "../services/profile.service";
import LinksService from "../services/links.service";
import SkillService from "../services/skills.service";
import type { IUser, IUserLink, IUserSkill } from "../types/user.type";
import AuthContext from "../context/AuthContext";
import TokenService from "../services/token.service";

const ProfileEditing: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser } = useContext(AuthContext);
  const [user, setUser] = useState<IUser | null>(null);
  const [preview, setPreview] = useState<string>("/preview.png");
  const [file, setFile] = useState<File | null>(null);
  const [links, setLinks] = useState<IUserLink[]>([]);
  const [newLink, setNewLink] = useState<string>("");
  const [editingLinkId, setEditingLinkId] = useState<number | null>(null);
  const [editingLinkValue, setEditingLinkValue] = useState<string>("");
  const [newSkill, setNewSkill] = useState<string>("");
  const [skills, setSkills] = useState<IUserSkill[]>([]);
  const [editingSkillId, setEditingSkillId] = useState<number | null>(null);
  const [editingSkillValue, setEditingSkillValue] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const resp = await ProfileService.getMyProfile(); // AxiosResponse<IUser>
        const data: IUser = resp.data ?? resp; // get the actual IUser object
        setUser(data);
        setPreview(
          data.profilephoto
            ? `http://localhost:8080/uploads/${data.profilephoto}`
            : "/preview.png"
        );

        const linksResp: IUserLink[] = await LinksService.getMyLinks();
        setLinks(linksResp);

        const skillsResp: IUserSkill[] = await SkillService.getMySkills();
        setSkills(skillsResp);
      } catch (err) {
        console.error(err);
        setErrorMsg("Failed to load profile. Please try again.");
      }
    };
    loadProfile();
  }, []);

  const onFileChange = (
    e: ChangeEvent<HTMLInputElement>,
    setFieldValue: (field: string, value: File | null) => void
  ) => {
    const selectedFile = e.target.files?.[0] ?? null;
    setFile(selectedFile);
    setFieldValue("profilephoto", selectedFile);
    if (selectedFile) setPreview(URL.createObjectURL(selectedFile));
  };

  const handleRemovePhoto = async () => {
    try {
      await ProfileService.deleteProfilePhoto();
      setFile(null);
      setPreview("/preview.png");
      setSuccessMsg("Profile photo removed successfully.");
      if (currentUser)
        setCurrentUser({ ...currentUser, profilephoto: undefined });
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to remove profile photo.");
    }
  };

  const handleAddLink = async () => {
    if (!newLink.trim()) return;
    try {
      const added: IUserLink = await LinksService.addLink(newLink.trim());
      setLinks((prev) => [...prev, added]);
      setNewLink("");
      setSuccessMsg("Link added successfully.");
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to add link.");
    }
  };

  const startEdit = (id: number, link: string) => {
    setEditingLinkId(id);
    setEditingLinkValue(link);
  };

  const saveEdit = async (id: number) => {
    try {
      await LinksService.updateLink(id, editingLinkValue);
      setLinks((prev) =>
        prev.map((l) => (l.id === id ? { ...l, link: editingLinkValue } : l))
      );
      setEditingLinkId(null);
      setSuccessMsg("Link updated successfully.");
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to update link.");
    }
  };

  const deleteLink = async (id: number) => {
    try {
      await LinksService.deleteLink(id);
      setLinks((prev) => prev.filter((l) => l.id !== id));
      setSuccessMsg("Link deleted successfully.");
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to delete link.");
    }
  };
  const handleAddSkill = async () => {
    if (!newSkill.trim()) return;
    try {
      const added: IUserSkill = await SkillService.addSkill(newSkill.trim());
      setSkills((prev) => [...prev, added]);
      setNewSkill("");
      setSuccessMsg("Skill added successfully.");
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to add skill.");
    }
  };

  const startSkillEdit = (id: number, skill: string) => {
    setEditingSkillId(id);
    setEditingSkillValue(skill);
  };

  const saveSkillEdit = async (id: number) => {
    try {
      await SkillService.updateSkill(id, editingSkillValue);
      setSkills((prev) =>
        prev.map((s) => (s.id === id ? { ...s, skill: editingSkillValue } : s))
      );
      setEditingSkillId(null);
      setSuccessMsg("Skill updated successfully.");
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to update skill.");
    }
  };

  const deleteSkill = async (id: number) => {
    try {
      await SkillService.deleteSkill(id);
      setSkills((prev) => prev.filter((s) => s.id !== id));
      setSuccessMsg("Skill deleted successfully.");
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to delete Skill.");
    }
  };
  return (
    <div className="profile">
      <div className="page-content">
        <div className="profile__all">
          {errorMsg && <div className="error-msg">{errorMsg}</div>}
          {successMsg && <div className="success-msg">{successMsg}</div>}

          <Formik
            enableReinitialize
            initialValues={{
              username: user?.username ?? "",
              email: user?.email ?? "",
              usertitle: user?.usertitle ?? "",
              bio: user?.bio ?? "",
              statement: user?.statement ?? "",
              profilephoto: null as File | null,
            }}
            validationSchema={Yup.object({
              username: Yup.string()
                .max(50, "Max 50 characters")
                .required("Username is required"),
              usertitle: Yup.string().max(50, "Max 50 characters"),
              bio: Yup.string().max(10000, "Max 10000 characters"),
              statement: Yup.string().max(10000, "Max 10000 characters"),
            })}
            onSubmit={async (values, { setSubmitting }) => {
              setErrorMsg(null);
              setSuccessMsg(null);

              try {
                const form = new FormData();
                form.append("username", values.username);
                form.append("usertitle", values.usertitle);
                form.append("bio", values.bio);
                form.append("statement", values.statement);
                if (file) form.append("profilephoto", file);

                const resp = await ProfileService.updateProfile(form);
                const updatedUser: IUser = resp.data.user;

                const updatedStoredUser = TokenService.updateStoredUser({
                  username: updatedUser.username,
                  usertitle: updatedUser.usertitle,
                  bio: updatedUser.bio,
                  statement: updatedUser.statement,
                  profilephoto: updatedUser.profilephoto,
                });

                setCurrentUser(updatedStoredUser);

                setSuccessMsg("Profile updated successfully!");
                navigate("/profile");
              } catch (error: unknown) {
                const err = error as {
                  response?: { data?: { message?: string } };
                };
                if (
                  err.response?.data?.message === "Username is already taken."
                ) {
                  setErrorMsg("That username is already taken.");
                } else {
                  setErrorMsg("Failed to update profile.");
                }
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ isSubmitting, setFieldValue }) => (
              <Form>
                <header className="profile__wrapper">
                  <div className="profile__wrapper__info">
                    <h2 className="profile-name">
                      <Field
                        className="text__input"
                        name="username"
                        type="text"
                        placeholder="Username"
                      />
                      <ErrorMessage
                        name="username"
                        component="div"
                        className="modal__error"
                      />
                    </h2>

                    <p className="profile-title">
                      <Field
                        className="text__input"
                        name="usertitle"
                        type="text"
                        placeholder="Your title"
                      />
                      <ErrorMessage
                        name="usertitle"
                        component="div"
                        className="modal__error"
                      />
                    </p>

                    <div className="profile__wrapper__avatar">
                      <img
                        className="profile__wrapper__avatar-img"
                        src={preview || "/preview.png"}
                        alt="Profile Preview"
                      />
                    </div>

                    <input
                      className="add-btn_picture"
                      type="file"
                      accept="image/*"
                      onChange={(e) => onFileChange(e, setFieldValue)}
                    />

                    {preview && preview !== "/preview.png" && (
                      <button
                        className="add-btn"
                        type="button"
                        onClick={handleRemovePhoto}
                        disabled={isSubmitting}
                      >
                        Remove Photo
                      </button>
                    )}

                    <div className="profile-links">
                      <p>You can also follow me on:</p>
                      <div className="link-list">
                        <input
                          className="text__input"
                          type="text"
                          placeholder="https://..."
                          value={newLink}
                          onChange={(e) => setNewLink(e.target.value)}
                        />
                        <button
                          className="add-btn"
                          type="button"
                          onClick={handleAddLink}
                          disabled={isSubmitting}
                        >
                          Add
                        </button>
                        {links.map((l) => (
                          <div key={l.id} className="link-item">
                            {editingLinkId === l.id ? (
                              <>
                                <input
                                  className="text__input"
                                  value={editingLinkValue}
                                  onChange={(e) =>
                                    setEditingLinkValue(e.target.value)
                                  }
                                />
                                <button
                                  className="add-btn"
                                  type="button"
                                  onClick={() => saveEdit(l.id)}
                                  disabled={isSubmitting}
                                >
                                  Save
                                </button>
                                <button
                                  className="add-btn"
                                  type="button"
                                  onClick={() => setEditingLinkId(null)}
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <a
                                  href={l.link}
                                  className="small"
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  {l.link}
                                </a>
                                <br />

                                <button
                                  type="button"
                                  className="btn-special"
                                  onClick={() => startEdit(l.id, l.link)}
                                >
                                  <i className="material-symbols-outlined">
                                    edit
                                  </i>
                                </button>

                                <button
                                  type="button"
                                  className="btn-special"
                                  onClick={() => deleteLink(l.id)}
                                >
                                  <i className="material-symbols-outlined">
                                    delete
                                  </i>
                                </button>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="profile__wrapper__info">
                    <section className="profile__section">
                      <h3 className="section-title">About me</h3>
                      <Field
                        as="textarea"
                        name="bio"
                        className="input__about"
                      />
                      <ErrorMessage
                        name="bio"
                        component="div"
                        className="modal__error"
                      />
                    </section>
                    <section className="profile__section">
                      <h3 className="section-title">Artist's statement</h3>
                      <Field
                        as="textarea"
                        name="statement"
                        className="input__about"
                      />
                      <ErrorMessage
                        name="statement"
                        component="div"
                        className="modal__error"
                      />
                    </section>
                    <section className="profile__section">
                      <div className="profile-links">
                        <h3 className="section-title">My Skills:</h3>
                        <div className="link-list">
                          <input
                            className="text__input"
                            type="text"
                            placeholder="new Skill..."
                            value={newSkill}
                            onChange={(e) => setNewSkill(e.target.value)}
                          />
                          <button
                            className="add-btn"
                            type="button"
                            onClick={handleAddSkill}
                            disabled={isSubmitting}
                          >
                            Add
                          </button>
                          {skills.map((s) => (
                            <div key={s.id} className="link-item">
                              {editingSkillId === s.id ? (
                                <>
                                  <input
                                    className="text__input"
                                    value={editingSkillValue}
                                    onChange={(e) =>
                                      setEditingSkillValue(e.target.value)
                                    }
                                  />
                                  <button
                                    className="add-btn"
                                    type="button"
                                    onClick={() => saveSkillEdit(s.id)}
                                    disabled={isSubmitting}
                                  >
                                    Save
                                  </button>
                                  <button
                                    className="add-btn"
                                    type="button"
                                    onClick={() => setEditingSkillId(null)}
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : (
                                <>
                                  <p className="medium">{s.skill}</p>
                                  <br />

                                  <button
                                    type="button"
                                    className="btn-special"
                                    onClick={() =>
                                      startSkillEdit(s.id, s.skill)
                                    }
                                  >
                                    <i className="material-symbols-outlined">
                                      edit
                                    </i>
                                  </button>

                                  <button
                                    type="button"
                                    className="btn-special"
                                    onClick={() => deleteSkill(s.id)}
                                  >
                                    <i className="material-symbols-outlined">
                                      delete
                                    </i>
                                  </button>
                                </>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </section>
                  </div>
                </header>

                <button
                  type="submit"
                  className="save-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Saving..." : "Save changes"}
                </button>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </div>
  );
};

export default ProfileEditing;
