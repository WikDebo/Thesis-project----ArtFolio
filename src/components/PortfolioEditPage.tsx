import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PortfolioService from "../services/portfolio.service";
import type { ICategory, IPortfolio } from "../types/portfolio.type";

const PortfolioEditPage: React.FC = () => {
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [portfolioExists, setPortfolioExists] = useState<boolean>(false);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [newCategoryName, setNewCategoryName] = useState<string>("");

  useEffect(() => {
    const loadPortfolio = async () => {
      try {
        const portfolio: IPortfolio = await PortfolioService.getMyPortfolio();
        if (portfolio) {
          setPortfolioExists(true);
          setTitle(portfolio.title);
          setDescription(portfolio.description || "");
          setCategories(portfolio.categories || []);
        }
      } catch (err) {
        console.error("Failed to load portfolio", err);
        setPortfolioExists(false);
      }
    };
    loadPortfolio();
  }, []);

  const handleSavePortfolio = async () => {
    try {
      if (portfolioExists) {
        await PortfolioService.editPortfolio({ title, description });
        alert("Portfolio updated!");
      } else {
        await PortfolioService.createPortfolio({ title, description });
        alert("Portfolio created!");
        setPortfolioExists(true);
      }
    } catch (err) {
      console.error("Failed to save portfolio:", err);
      alert("Failed to save portfolio. Please try again.");
    }
  };

  const handleConfirmAddCategory = async () => {
    if (!newCategoryName.trim()) return;

    try {
      await PortfolioService.addCategory({ categoryName: newCategoryName });

      const portfolio = await PortfolioService.getMyPortfolio();
      setCategories(portfolio.categories || []);

      setNewCategoryName("");
      setIsAdding(false);
    } catch (err) {
      console.error("Failed to add category:", err);
      alert("Failed to add category. Please try again.");
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (!window.confirm("Delete this category?")) return;

    try {
      await PortfolioService.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      console.error("Failed to delete category:", err);
      alert("Failed to delete category. Please try again.");
    }
  };

  return (
    <div className="page-content">
      <div className="portfolio">
        <div className="edit-icon">
          <Link to="/profile/portfolio">
            <span className="material-symbols-outlined">
              keyboard_backspace
            </span>
          </Link>
        </div>
        <div className="portfolio__all">
          <h2>
            {portfolioExists ? "Edit Portfolio" : "Create Your Portfolio"}
          </h2>

          <div className="portfolio__input">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSavePortfolio();
              }}
            >
              <label htmlFor="portfolio-title">
                Title:
                <input
                  className="title__input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>

              <label htmlFor="portfolio-description">
                Description:
                <textarea
                  className="input__desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </label>

              {portfolioExists && (
                <>
                  <div>
                    <h3>Categories</h3>
                    {!isAdding ? (
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => setIsAdding(true)}
                      >
                        Add Category
                      </button>
                    ) : (
                      <div className="portfolio__add-category">
                        <input
                          placeholder="Category name"
                          className="portfolio__add-category__input"
                          value={newCategoryName}
                          onChange={(e) => setNewCategoryName(e.target.value)}
                        />
                        <button
                          type="button"
                          className="portfolio__add-category__btn"
                          onClick={handleConfirmAddCategory}
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          className="portfolio__add-category__btn"
                          onClick={() => setIsAdding(false)}
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>

                  {categories.map((cat) => (
                    <div key={cat.id} className="portfolio__input-catlist">
                      <span>{cat.categoryName}</span>
                      <Link to={`/profile/portfolio/category/${cat.id}/edit`}>
                        <i className="material-symbols-outlined">edit</i>
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="btn-special material-symbols-outlined"
                      >
                        delete
                      </button>
                    </div>
                  ))}
                </>
              )}

              <button className="save-btn" type="submit">
                {portfolioExists ? "Save Changes" : "Create Portfolio"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortfolioEditPage;
