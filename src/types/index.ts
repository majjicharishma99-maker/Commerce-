export interface User {
  _id: string;
  username: string;
  email: string;
  profileImage: string;
  bio: string;
  followers: string[];
  following: string[];
  createdAt: string;
}

export interface PostUser {
  _id: string;
  username: string;
  profileImage: string;
  bio?: string;
}

export interface Post {
  _id: string;
  userId: PostUser;
  image?: string;
  caption: string;
  likes: string[];
  createdAt: string;
}

export interface CommentUser {
  _id: string;
  username: string;
  profileImage: string;
}

export interface Comment {
  _id: string;
  postId: string;
  userId: CommentUser;
  comment: string;
  createdAt: string;
}

export interface Notification {
  _id: string;
  recipient: string;
  sender: CommentUser;
  type: 'like' | 'comment' | 'follow';
  post?: {
    _id: string;
    caption: string;
    image?: string;
  };
  read: boolean;
  createdAt: string;
}
