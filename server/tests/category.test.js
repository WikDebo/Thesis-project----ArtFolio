
jest.mock("../src/models", () => ({
  portfolios: {
    findOne: jest.fn(),
  },
  users: {
    findByPk: jest.fn(),
  },
  category: {
    create: jest.fn(),
    count: jest.fn(),
},
  portfolioFiles: {},
}));
const { addCategory } = require("../src/controllers/portfolio.controller");
const { portfolios, category, users } = require("../src/models");

describe("addCategory", () => {
  let req, res;

 beforeEach(() => {
    req = { userId: 1, portfolioId:1, body: {categoryName: "Digital Art", description: "New category"} };
    res = { status: jest.fn(() => res), json: jest.fn() };
    jest.clearAllMocks();
  });

    it("creates category successfully", async () => {
    portfolios.findOne.mockResolvedValue({ id: 1});
    category.count.mockResolvedValue(0); 
    category.create.mockResolvedValue({ id: 1, title: "Digital Art", description: "New category", portfolioId:1 });

    await addCategory(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      message: "Category created",
      category: { id: 1,  title: "Digital Art", description: "New category", portfolioId:1,},
    });
  });
   it("returns 404 if portfolio not found", async () => {
    portfolios.findOne.mockResolvedValue(null);

    await addCategory(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      message: "Portfolio not found.",
    });
  });
});