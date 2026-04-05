export interface IUser {
  id: number;
  username: string;
  email: string;
  usertitle?: string;
  bio?: string;
  statement?: string;
  profilephoto?: string;
  roles?: string[];
}

export interface IAuth {
  accessToken: string;
  refreshToken: string;
}

export interface IUserLink {
  id: number;
  link: string;
  userId: number;
}
export interface IUserSkill {
  id: number;
  skill: string;
  userId: number;
}