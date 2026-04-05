import type { IUser } from "./user.type";

export interface IPortfolio {
  id: number;
  title: string;
  description?: string;
  userId?: number;
  user?: IUser;         // Add the user object
  categories?: ICategory[];
}

export interface ICategory {
  id: number;
  categoryName: string;
  description?: string;
  portfolioFiles?: IPortfolioFile[];
  portfolioId: number;
}

export interface IPortfolioFile {
  id: number;
  fileName: string;
  caption?: string;
  alt?: string;
  path: string;
  categoryId?: number;
}
export interface IUploadPortfolioResponse {
  file: IPortfolioFile;
  message?: string;
}