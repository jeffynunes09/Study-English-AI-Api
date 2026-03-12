import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { IUserRepository } from '../interfaces/IUserRepository';
import { env } from '../config/env';

export interface RegisterDTO {
  name: string;
  email: string;
  password: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface AuthResult {
  token: string;
  user: { id: string; name: string; email: string; level: string };
}

export class AuthService {
  constructor(private userRepo: IUserRepository) {}

  async register(dto: RegisterDTO): Promise<AuthResult> {
    const exists = await this.userRepo.findByEmail(dto.email);
    if (exists) throw new Error('Email already in use');

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.userRepo.create({
      name: dto.name,
      email: dto.email,
      passwordHash,
    });

    const token = this.signToken(user.id);
    return { token, user: { id: user.id, name: user.name, email: user.email, level: user.level } };
  }

  async login(dto: LoginDTO): Promise<AuthResult> {
    const user = await this.userRepo.findByEmail(dto.email);
    if (!user) throw new Error('Invalid credentials');

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new Error('Invalid credentials');

    const token = this.signToken(user.id);
    return { token, user: { id: user.id, name: user.name, email: user.email, level: user.level } };
  }

  private signToken(userId: string): string {
    return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] });
  }
}
