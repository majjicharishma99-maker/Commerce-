import mongoose, { Schema, Document } from 'mongoose';

export interface IComment extends Document {
  postId: any;
  userId: any;
  comment: string;
  createdAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    comment: { type: String, required: true },
  },
  { timestamps: true }
);

export const CommentModel = mongoose.models.Comment || mongoose.model<IComment>('Comment', CommentSchema);
