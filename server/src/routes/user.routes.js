const { authJwt } = require("../middleware");
const { verifySignUp } = require("../middleware");
const controller = require("../controllers/access.controller");
const settingsController = require("../controllers/user.settings.controller");
const uploadProfilePhoto = require("../middleware/uploadProfile");
const linksController = require("../controllers/links.controller");
const skillsController = require("../controllers/skills.controller");

module.exports = function (app) {
  app.use(function (req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "x-access-token, Origin, Content-Type, Accept"
    );
    next();
  });

  app.get("/api/test/all", controller.allAccess);

  app.get("/api/test/user", [authJwt.verifyToken], controller.userBoard);

  app.get(
    "/api/test/admin",
    [authJwt.verifyToken, authJwt.isAdmin],
    controller.adminBoard
  );

  //update account + profile pic + delete account
  app.get(
    "/api/users/me",
    [authJwt.verifyToken],
    settingsController.getMyProfile
  );
  app.get(
    "/api/users/:username",
    [authJwt.verifyToken],
    settingsController.getUser
  );
  // app.get(
  //   "/api/users",
  //   [authJwt.verifyToken],
  //   settingsController.searchUsers
  // );
  app.put(
    "/api/users/me",
    [authJwt.verifyToken],
    uploadProfilePhoto.single("profilephoto"),
    settingsController.updateProfile
  );
  app.put(
    "/api/users/me/password",
    [authJwt.verifyToken],
    settingsController.changePassword
  );

  app.delete(
    "/api/users/me/profilephoto",
    [authJwt.verifyToken],
    settingsController.deleteProfilePhoto
  );
  // User deletes their own account
  app.delete(
    "/api/users/me",
    [authJwt.verifyToken],
    settingsController.deleteMyAccount
  );

  // Admin deletes someone else
  app.delete(
    "/api/users/:id",
    [authJwt.verifyToken, authJwt.isAdmin],
    settingsController.adminDeleteAccount
  );

  //links
  app.get("/api/links/", [authJwt.verifyToken], linksController.getMyLinks);
  app.get(
    "/api/links/:username/",
    [authJwt.verifyToken],
    linksController.getUserLinks
  );
  app.post("/api/links/", [authJwt.verifyToken], linksController.addLink);
  app.put("/api/links/:id", [authJwt.verifyToken], linksController.updateLink);
  app.delete(
    "/api/links/:id",
    [authJwt.verifyToken],
    linksController.deleteLink
  );
  //skills
  app.get("/api/skills/", [authJwt.verifyToken], skillsController.getMySkills);
  app.get(
    "/api/skills/:username/",
    [authJwt.verifyToken],
    skillsController.getUserSkills
  );
  app.post("/api/skills/", [authJwt.verifyToken], skillsController.addSkill);
  app.put("/api/skills/:id", [authJwt.verifyToken], skillsController.updateSkill);
  app.delete(
    "/api/skills/:id",
    [authJwt.verifyToken],
    skillsController.deleteSkill
  );
};
