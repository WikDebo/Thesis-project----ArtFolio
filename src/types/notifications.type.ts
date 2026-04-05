import type { IUser } from "./user.type";

export interface INotifications {
  sender: IUser;
  id: number;
  read: boolean;
  template: {
    title: string;
    description: string;
    content:string;
  };
  createdAt: Date;
}