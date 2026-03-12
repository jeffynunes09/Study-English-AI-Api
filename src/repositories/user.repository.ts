import { IUserRepository, CreateUserDTO } from '../interfaces/IUserRepository';
import { User, IUser } from '../models/user.model';

export class UserRepository implements IUserRepository {
  async findByEmail(email: string): Promise<IUser | null> {
    return User.findOne({ email });
  }

  async findById(id: string): Promise<IUser | null> {
    return User.findById(id);
  }

  async create(data: CreateUserDTO): Promise<IUser> {
    return User.create(data);
  }

  async updateLevel(userId: string, level: string): Promise<void> {
    await User.findByIdAndUpdate(userId, { level });
  }

  async updatePerformance(userId: string, sessionData: Record<string, unknown>): Promise<void> {
    await User.findByIdAndUpdate(userId, {
      $inc: {
        'performance.totalSessions': 1,
        'performance.totalCorrections': (sessionData.corrections as number) ?? 0,
      },
      $set: {
        'performance.lastSessionAt': new Date(),
        'performance.accuracyRate': sessionData.accuracyRate ?? 0,
      },
    });
  }
}
