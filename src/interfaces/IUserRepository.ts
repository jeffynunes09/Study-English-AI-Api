import { IUser } from '../models/user.model';

export interface CreateUserDTO {
  name: string;
  email: string;
  passwordHash: string;
}

export interface IUserRepository {
  findByEmail(email: string): Promise<IUser | null>;
  findById(id: string): Promise<IUser | null>;
  create(data: CreateUserDTO): Promise<IUser>;
  updateLevel(userId: string, level: string): Promise<void>;
  updatePerformance(userId: string, sessionData: Record<string, unknown>): Promise<void>;
}
