import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PortfolioService from "../services/portfolio.service";
import type {
  IPortfolioFile,
  ICategory,
  IUploadPortfolioResponse,
} from "../types/portfolio.type";

const CategoryEditPage: React.FC = () => {
  const { categoryId } = useParams();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [caption, setCaption] = useState("");
  const [alt, setAlt] = useState("");
  const [message, setMessage] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [files, setFiles] = useState<IPortfolioFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string>("");

  useEffect(() => {
    const loadCategory = async () => {
      try {
        const cat: ICategory = await PortfolioService.getMyCategoryById(
          Number(categoryId)
        );
        setTitle(cat.categoryName);
        setDescription(cat.description || "");
        setFiles(cat.portfolioFiles || []);
      } catch (err: unknown) {
        console.error(err);
        setMessage(
          err instanceof Error ? err.message : "Failed to load category."
        );
      }
    };
    loadCategory();
  }, [categoryId]);

  const handleSave = async () => {
    try {
      await PortfolioService.editCategory(Number(categoryId), {
        categoryName: title,
        description,
      });
      alert("Category updated");
    } catch (err: unknown) {
      if (err instanceof Error) setMessage(err.message);
      else setMessage("Failed to update category");
    }
  };

  const selectImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0] ?? null;
    if (!selectedFile) return;
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const canUpload = files.length < 12;

  const handleUpload = async () => {
    if (!file) return setMessage("Please select a file.");

    const formData = new FormData();
    formData.append("image", file);
    formData.append("caption", caption);
    formData.append("alt", alt);

    try {
      setUploading(true);
      const response: IUploadPortfolioResponse =
        await PortfolioService.uploadPortfolioFile(
          Number(categoryId),
          formData
        );
      setFiles((prev) => [response.file, ...prev]);
      setFile(null);
      setCaption("");
      setAlt("");
      setMessage(response.message ?? "Upload successful!");
    } catch (err: unknown) {
      if (err instanceof Error) setMessage(err.message);
      else setMessage("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFile = async (fileId: number) => {
    if (!window.confirm("Delete this file?")) return;
    try {
      await PortfolioService.deletePortfolioFiles(fileId);
      const cat: ICategory = await PortfolioService.getMyCategoryById(
        Number(categoryId)
      );
      setFiles(cat.portfolioFiles ?? []);
    } catch (err: unknown) {
      if (err instanceof Error) setMessage(err.message);
      else setMessage("Failed to delete file");
    }
  };

  return (
    <div className="page-content">
      <section className="portfolio">
        <div className="edit-icon">
          <Link to="/profile/portfolio/edit">
            <span className="material-symbols-outlined">
              keyboard_backspace
            </span>
          </Link>
        </div>
        <div className="portfolio__all">
          <h2>Edit Category</h2>
          <div className="portfolio__input">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSave();
              }}
            >
              <label htmlFor="title-input">
                Title:{" "}
                <input
                  className="title__input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>
              <br></br>
              <label htmlFor="desc-input">
                Description:{" "}
                <textarea
                  className="input__desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </label>

              {canUpload && (
                <fieldset className="gallery__upload">
                  {file && (
                    <img
                      className="gallery__preview"
                      src={preview}
                      alt="Preview of your photo"
                    />
                  )}
                  <label htmlFor="file-upload">Select image:</label>
                  <input type="file" onChange={selectImage} />
                  <label htmlFor="caption-input">Caption:</label>
                  <input
                    className="title__input"
                    type="text"
                    placeholder="Caption"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                  />
                  <label htmlFor="alt-input">Alt text:</label>
                  <input
                    className="title__input"
                    type="text"
                    placeholder="Alt"
                    value={alt}
                    onChange={(e) => setAlt(e.target.value)}
                  />
                  <button
                    className="save-btn"
                    onClick={handleUpload}
                    disabled={uploading}
                  >
                    {uploading ? "Uploading..." : "Upload"}
                  </button>
                </fieldset>
              )}
              {!canUpload && <p>Maximum 12 photos</p>}
              {message && (
                <p className="gallery__message" role="alert">
                  {message}
                </p>
              )}

              <div className="gallery__grid">
                {files.map((f) => (
                  <div key={f.id} className="gallery__item-container">
                    <img
                      src={`http://localhost:8080${f.path}`}
                      alt={f.alt || ""}
                      className="gallery__item"
                    />
                    <button
                      onClick={() => handleDeleteFile(f.id)}
                      className="btn-special material-symbols-outlined"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
              <button className="save-btn" type="submit">
                Save Category
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CategoryEditPage;
