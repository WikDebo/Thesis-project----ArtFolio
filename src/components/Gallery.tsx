import React, { useEffect, useState, useContext } from "react";
import { useParams } from "react-router-dom";
import GalleryService from "../services/gallery.service";
import type { IGalleryFile, IUploadResponse } from "../types/gallery.type";
import type { IUser } from "../types/user.type";
import GalleryItem from "./GalleryItem";
import AuthContext from "../context/AuthContext";
import Pagination from "./Pagination";

const Gallery: React.FC = () => {
  const { username } = useParams<{ username?: string }>();
  const isOwner = !username;
  const { currentUser } = useContext(AuthContext);
  const [order, setOrder] = useState<"newest" | "oldest">("newest");
  const [files, setFiles] = useState<IGalleryFile[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState("");
  const [alt, setAlt] = useState("");
  const [message, setMessage] = useState<string>("");
  const [selectedItem, setSelectedItem] = useState<{
    user: IUser;
    file: IGalleryFile;
  } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);

  useEffect(() => {
    const loadGallery = async () => {
      try {
        const data: IGalleryFile[] = isOwner
          ? await GalleryService.getMyGalleryFiles(page, 20, order)
          : await GalleryService.getUserGallery(username!, page, 20, order);

        setFiles((prev) => (page === 1 ? data : [...prev, ...data]));
        setHasMore(data.length === 20);
      } catch (err) {
        console.error(err);
        setMessage("Failed to load gallery files.");
      }
    };
    loadGallery();
  }, [username, isOwner, page, order]);

  // Select file for upload
  const selectImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0] ?? null;
    if (!selectedFile) return;
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  // Upload new gallery file
  const handleUpload = async () => {
    if (!file) return setMessage("Please select a file.");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("caption", caption);
    formData.append("alt", alt);

    try {
      setUploading(true);
      const response: IUploadResponse =
        await GalleryService.uploadGalleryFile(formData);
      const fileWithUser: IGalleryFile = {
        ...response.file,
        user: currentUser!,
      };
      setFiles((prev) =>
        order === "newest" ? [fileWithUser, ...prev] : [...prev, fileWithUser],
      );
      setFile(null);
      setCaption("");
      setAlt("");
      setPreview("");
      setMessage(response.message || "Upload successful!");
    } catch (err) {
      const error = err as {
        response?: { data?: { message: string } };
        message?: string;
      };
      setMessage(
        error.response?.data?.message || error.message || "Upload failed",
      );
    } finally {
      setUploading(false);
    }
  };

  // Delete a gallery file
  const handleDelete = async (fileId: number) => {
    if (!window.confirm("Delete this file?")) return;

    try {
      await GalleryService.deleteGalleryFile(fileId);
      setFiles((prev) => prev.filter((f) => f.id !== fileId));
      if (selectedItem?.file.id === fileId) setSelectedItem(null);
      setMessage("File deleted successfully");
    } catch (err) {
      const error = err as {
        response?: { data?: { message: string } };
        message?: string;
      };
      setMessage(
        error.response?.data?.message || error.message || "Delete failed",
      );
    }
  };
  return (
    <div className="gallery">
      <div className="page-content">
        <h2 className="gallery__title" data-cy="galleryTitle">
          {isOwner ? "My Gallery" : `${username}'s Gallery`}
        </h2>

        {isOwner && (
          <div className="gallery__upload" data-cy="uploadSection">
            <label htmlFor="file-upload">Select image:</label>
            {file && (
              <img
                className="gallery__preview"
                src={preview}
                alt="Preview of selected image"
              />
            )}
            <input type="file" data-cy="fileInput" onChange={selectImage} />
            <label htmlFor="caption-input">Caption:</label>
            <input
              className="title__input"
              type="text"
              placeholder="Caption"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              data-cy="captionInput"
            />
            <label htmlFor="alt-input">Alt text:</label>
            <input
              className="title__input"
              type="text"
              placeholder="Alt"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              data-cy="altInput"
            />
            <button
              className="save-btn"
              data-cy="uploadSubmit"
              onClick={handleUpload}
              disabled={uploading}
            >
              {uploading ? "Uploading..." : "Upload"}
            </button>
          </div>
        )}

        {message && (
          <p className="gallery__message" data-cy="galleryMessage">
            {message}
          </p>
        )}

        <div className="gallery__filter">
          <label htmlFor="gallery-sort" className="filter-label">
            Sorting:
          </label>
          <select
            className="filter-btn"
            value={order}
            onChange={(e) => {
              setPage(1);
              setFiles([]);
              setOrder(e.target.value as "newest" | "oldest");
            }}
            data-cy="sortSelect"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>

        <div className="gallery__grid" data-cy="galleryGrid">
          {files.map((file) => (
            <button
              key={file.id}
              className="gallery__item-container"
              onClick={() => {
                if (!file.user) {
                  console.error("File has no user attached:", file);
                  return;
                }
                setSelectedItem({ file, user: file.user });
              }}
              data-cy={`galleryItem-${file.id}`}
            >
              <img
                src={`http://localhost:8080${file.path}`}
                alt={file.alt || "Gallery image"}
                className="gallery__item"
                data-cy={`galleryImage-${file.id}`}
              />
            </button>
          ))}
        </div>
      </div>

      {selectedItem && (
        <span
          className="modal"
          data-cy="galleryModal"
          onClick={() => setSelectedItem(null)}
        >
          <span
            className="modal__content"
            onClick={(e) => e.stopPropagation()}
            data-cy="modalContent"
          >
            <GalleryItem {...selectedItem} onDelete={handleDelete} />
          </span>
          <button
            className="btn-special"
            onClick={() => setSelectedItem(null)}
            data-cy="modalCloseButton"
          />
        </span>
      )}

      <div className="home__pagination" data-cy="galleryPagination">
        <Pagination
          data-cy="galleryPagin"
          page={page}
          totalPages={hasMore ? page + 1 : page}
          setPage={setPage}
        />
      </div>
    </div>
  );
};

export default Gallery;
