export type UserRole = "attendee" | "organizer";

export interface ISignupPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface ILoginPayload {
  email: string;
  password: string;
}

export interface IUserPublic {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

export interface IUserSummary {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface IUserRecord extends IUserSummary {
  password: string;
}

export interface ILoginResponse {
  token: string;
  user: IUserSummary;
}
