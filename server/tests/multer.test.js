const { imageFilter, storage, maxSize } = require("../src/middleware/upload");

describe("Gallery upload middleware", () => {
  describe("imageFilter", () => {
    it("should accept image files", () => {
      const cb = jest.fn();
      const file = { mimetype: "image/png" };

      imageFilter({}, file, cb);

      expect(cb).toHaveBeenCalledWith(null, true);
    });

    it("should reject non-image files", () => {
      const cb = jest.fn();
      const file = { mimetype: "application/pdf" };

      imageFilter({}, file, cb);

      expect(cb).toHaveBeenCalledWith("Please upload only images.", false);
    });
  });

  describe("file size limit", () => {
    it("should set max file size to 4MB", () => {
      expect(maxSize).toBe(4 * 1024 * 1024);
    });
  });

  describe("storage filename", () => {
    it("should generate filename with timestamp and original name", () => {
      const cb = jest.fn();
      const file = { originalname: "photo.png" };

      jest.spyOn(Date, "now").mockReturnValue(123456);

      storage.getFilename({}, file, cb);

      expect(cb).toHaveBeenCalledWith(null, "123456-gallery-photo.png");

      Date.now.mockRestore();
    });
  });
});
