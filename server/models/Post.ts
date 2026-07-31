import mongoose, { Schema, Document } from 'mongoose';

export interface IPost extends Document {
  userId: any;
  image: string;
  caption: string;
  likes: string[];
  createdAt: Date;
}

const PostSchema = new Schema<IPost>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    image: { type: String, default: '' },
    caption: { type: String, required: true },
    likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

export const PostModel = mongoose.models.Post || mongoose.model<IPost>('Post', PostSchema);
