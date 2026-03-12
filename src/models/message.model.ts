import { Schema, model, Document, Types } from 'mongoose';

export type MessageRole = 'user' | 'assistant';
export type MessageKind = 'text' | 'audio' | 'correction' | 'approved';

export interface IMessage extends Document {
  sessionId: Types.ObjectId;
  userId: Types.ObjectId;
  role: MessageRole;
  kind: MessageKind;
  text?: string;
  audioUrl?: string;
  correction?: {
    original: string;
    errors: Array<{ type: 'grammar' | 'pronunciation'; detail: string }>;
    suggestion: string;
  };
  createdAt: Date;
}

const messageSchema = new Schema<IMessage>(
  {
    sessionId: { type: Schema.Types.ObjectId, required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    kind: { type: String, enum: ['text', 'audio', 'correction', 'approved'], default: 'text' },
    text: { type: String },
    audioUrl: { type: String },
    correction: {
      original: String,
      errors: [{ type: { type: String }, detail: String }],
      suggestion: String,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Message = model<IMessage>('Message', messageSchema);
