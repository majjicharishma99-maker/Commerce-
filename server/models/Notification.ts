import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
  recipient: any;
  sender: any;
  type: 'like' | 'comment' | 'follow';
  post?: any;
  read: boolean;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    sender: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['like', 'comment', 'follow'], required: true },
    post: { type: Schema.Types.ObjectId, ref: 'Post' },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const NotificationModel = 
  mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema);
