const express = require("express");
const router = express.Router();
const authJwt = require("../middleware/authJwt");
const controller = require("../controllers/portfolio.controller");
const uploadPortfolioFile = require("../middleware/upload");
const checkPortfolioExists = require("../middleware/checkPortfolio");
const checkCategoryExists = require("../middleware/checkCategory");

// Handle CORS headers if needed
router.use((req, res, next) => {
  res.header("Access-Control-Allow-Headers", "x-access-token, Origin, Content-Type, Accept");
  next();
});

// ====== PORTFOLIO ======
router.get("/user", authJwt.verifyToken, controller.getMyPortfolio);
router.get("/:username", authJwt.verifyToken, controller.getPortfolio);
router.post("/user/", authJwt.verifyToken, controller.createPortfolio);
router.put("/user/", authJwt.verifyToken, controller.editPortfolio);

// ====== CATEGORIES ======
router.post(
  "/user/category/",
  authJwt.verifyToken,
  checkPortfolioExists,
  controller.addCategory
);

router.put("/user/category/:categoryId/", authJwt.verifyToken, controller.editCategory);
router.delete("/user/category/:categoryId/", authJwt.verifyToken, controller.deleteCategory);

router.get("/user/categories/", authJwt.verifyToken, controller.getMyCategories);
router.get("/:username/categories", authJwt.verifyToken, controller.getUserCategories);
router.get("/user/category/:categoryId", authJwt.verifyToken, controller.getMyCategoryById);
router.get("/:username/category/:categoryId", authJwt.verifyToken, controller.getUserCategoryById);

// ====== FILES ======
router.post(
  "/user/:categoryId/",
  authJwt.verifyToken,
  checkPortfolioExists,
  uploadPortfolioFile.single("image"),
  checkCategoryExists,
  controller.uploadPortfolioFiles
);
router.get("/user/files", authJwt.verifyToken, controller.getMyPortfolioFiles);
router.get("/:username/files", authJwt.verifyToken, controller.getPortfolioFiles);
router.delete("/user/files/:id", authJwt.verifyToken, controller.deletePortfolioFiles);

module.exports = router;