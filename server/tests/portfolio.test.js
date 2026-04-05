jest.mock("../src/models", () => ({
  portfolios: {
    findOne: jest.fn(),
    create: jest.fn(),
  },
  users: {
    findByPk: jest.fn(),
  },
  category: {},
  portfolioFiles: {},
}));

const { createPortfolio } = require("../src/controllers/portfolio.controller");
const { portfolios, users } = require("../src/models");

describe("createPortfolio", () => {
  let req, res;

  beforeEach(() => {
    req = { userId: 1, body: {} };
    res = { status: jest.fn(() => res), json: jest.fn() };
    jest.clearAllMocks();
  });

  it("creates portfolio successfully", async () => {
    portfolios.findOne.mockResolvedValue(null);
    users.findByPk.mockResolvedValue({ username: "alice" });
    portfolios.create.mockResolvedValue({ id: 1, title: "alice's Portfolio" });

    await createPortfolio(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      message: "Portfolio created successfully",
      portfolio: { id: 1, title: "alice's Portfolio" },
    });
  });

  it("returns 400 if portfolio exists", async () => {
    portfolios.findOne.mockResolvedValue({ id: 1 });

    await createPortfolio(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "You already have a portfolio." });
  });
});
