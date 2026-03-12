import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'unknown';
  performance: {
    totalSessions: number;
    totalCorrections: number;
    accuracyRate: number;
    lastSessionAt?: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'unknown'],
      default: 'unknown',
    },
    performance: {
      totalSessions: { type: Number, default: 0 },
      totalCorrections: { type: Number, default: 0 },
      accuracyRate: { type: Number, default: 0 },
      lastSessionAt: { type: Date },
    },
  },
  { timestamps: true }
);

export const User = model<IUser>('User', userSchema);
