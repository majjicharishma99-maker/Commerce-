import { UserModel } from '../models/User.js';
import { PostModel } from '../models/Post.js';
import { CommentModel } from '../models/Comment.js';
import { NotificationModel } from '../models/Notification.js';
import { getIsConnectedToMongo } from '../config/db.js';
import bcrypt from 'bcryptjs';

interface MemoryUser {
  _id: string;
  username: string;
  email: string;
  password: string;
  profileImage: string;
  bio: string;
  followers: string[];
  following: string[];
  createdAt: Date;
}

interface MemoryPost {
  _id: string;
  userId: string;
  image: string;
  caption: string;
  likes: string[];
  createdAt: Date;
}

interface MemoryComment {
  _id: string;
  postId: string;
  userId: string;
  comment: string;
  createdAt: Date;
}

interface MemoryNotification {
  _id: string;
  recipient: string;
  sender: string;
  type: 'like' | 'comment' | 'follow';
  post?: string;
  read: boolean;
  createdAt: Date;
}

const generateId = () => Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
const defaultPasswordHash = bcrypt.hashSync('password123', 10);

const memoryUsers: MemoryUser[] = [
  {
    _id: 'user_alex',
    username: 'alex_dev',
    email: 'alex@example.com',
    password: defaultPasswordHash,
    profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    bio: 'Full stack developer & UI designer. Building modern web experiences! 🚀',
    followers: ['user_sarah'],
    following: ['user_sarah', 'user_marcus'],
    createdAt: new Date('2026-01-15'),
  },
  {
    _id: 'user_sarah',
    username: 'sarah_design',
    email: 'sarah@example.com',
    password: defaultPasswordHash,
    profileImage: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80',
    bio: 'Product designer & photo enthusiast. Capturing life through color. 🎨📸',
    followers: ['user_alex'],
    following: ['user_alex'],
    createdAt: new Date('2026-02-01'),
  },
  {
    _id: 'user_marcus',
    username: 'marcus_tech',
    email: 'marcus@example.com',
    password: defaultPasswordHash,
    profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    bio: 'AI researcher and open source contributor. Passionate about innovation.',
    followers: ['user_alex'],
    following: [],
    createdAt: new Date('2026-03-10'),
  },
];

const memoryPosts: MemoryPost[] = [
  {
    _id: 'post_1',
    userId: 'user_alex',
    image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1000&auto=format&fit=crop&q=80',
    caption: 'Building Nexus Social Media app with Node.js, Express, React & Tailwind CSS! What do you think of this clean UI design? 💻✨',
    likes: ['user_sarah', 'user_marcus'],
    createdAt: new Date(Date.now() - 3600000 * 2),
  },
  {
    _id: 'post_2',
    userId: 'user_sarah',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1000&auto=format&fit=crop&q=80',
    caption: 'Morning mountain hikes bring the best clarity and creative inspiration. Have a great weekend everyone! 🏔️🌄',
    likes: ['user_alex'],
    createdAt: new Date(Date.now() - 3600000 * 8),
  },
];

const memoryComments: MemoryComment[] = [
  {
    _id: 'comment_1',
    postId: 'post_1',
    userId: 'user_sarah',
    comment: 'The interface looks super smooth! Love the responsive layout and typography.',
    createdAt: new Date(Date.now() - 3600000 * 1),
  },
  {
    _id: 'comment_2',
    postId: 'post_1',
    userId: 'user_marcus',
    comment: 'Awesome full stack architecture! JWT auth + multer uploads working great.',
    createdAt: new Date(Date.now() - 1800000),
  },
];

const memoryNotifications: MemoryNotification[] = [
  {
    _id: 'notif_1',
    recipient: 'user_alex',
    sender: 'user_sarah',
    type: 'like',
    post: 'post_1',
    read: false,
    createdAt: new Date(Date.now() - 3600000 * 2),
  },
  {
    _id: 'notif_2',
    recipient: 'user_alex',
    sender: 'user_sarah',
    type: 'comment',
    post: 'post_1',
    read: false,
    createdAt: new Date(Date.now() - 3600000 * 1),
  },
];

export const formatUser = (u: any) => {
  if (!u) return null;
  const obj = typeof u.toObject === 'function' ? u.toObject() : { ...u };
  delete obj.password;
  return obj;
};

export const dbService = {
  // USER METHODS
  async createUser(data: { username: string; email: string; password: string; profileImage?: string; bio?: string }) {
    if (getIsConnectedToMongo()) {
      const newUser = new UserModel(data);
      await newUser.save();
      return formatUser(newUser);
    } else {
      const newUser: MemoryUser = {
        _id: generateId(),
        username: data.username,
        email: data.email.toLowerCase(),
        password: data.password,
        profileImage: data.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
        bio: data.bio || 'Welcome to my profile!',
        followers: [],
        following: [],
        createdAt: new Date(),
      };
      memoryUsers.push(newUser);
      return formatUser(newUser);
    }
  },

  async findUserByEmail(email: string) {
    if (getIsConnectedToMongo()) {
      return await (UserModel as any).findOne({ email: email.toLowerCase() });
    } else {
      return memoryUsers.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
    }
  },

  async findUserByUsername(username: string) {
    if (getIsConnectedToMongo()) {
      return await (UserModel as any).findOne({ username });
    } else {
      return memoryUsers.find((u) => u.username === username) || null;
    }
  },

  async findUserById(id: string) {
    if (getIsConnectedToMongo()) {
      return await (UserModel as any).findById(id).select('-password');
    } else {
      const user = memoryUsers.find((u) => u._id === id);
      return user ? formatUser(user) : null;
    }
  },

  async findUserByIdWithPassword(id: string) {
    if (getIsConnectedToMongo()) {
      return await (UserModel as any).findById(id);
    } else {
      return memoryUsers.find((u) => u._id === id) || null;
    }
  },

  async updateUserProfile(id: string, updates: { username?: string; bio?: string; profileImage?: string }) {
    if (getIsConnectedToMongo()) {
      const updated = await (UserModel as any).findByIdAndUpdate(id, { $set: updates }, { new: true }).select('-password');
      return updated;
    } else {
      const user = memoryUsers.find((u) => u._id === id);
      if (!user) return null;
      if (updates.username) user.username = updates.username;
      if (updates.bio !== undefined) user.bio = updates.bio;
      if (updates.profileImage) user.profileImage = updates.profileImage;
      return formatUser(user);
    }
  },

  async searchUsers(query: string) {
    if (getIsConnectedToMongo()) {
      const regex = new RegExp(query, 'i');
      return await (UserModel as any).find({ $or: [{ username: regex }, { bio: regex }] }).select('-password');
    } else {
      const q = query.toLowerCase();
      return memoryUsers
        .filter((u) => u.username.toLowerCase().includes(q) || u.bio.toLowerCase().includes(q))
        .map(formatUser);
    }
  },

  // POST METHODS
  async createPost(data: { userId: string; caption: string; image?: string }) {
    if (getIsConnectedToMongo()) {
      const newPost = new PostModel({
        userId: data.userId,
        caption: data.caption,
        image: data.image || '',
        likes: [],
      });
      await newPost.save();
      return await (PostModel as any).findById(newPost._id).populate('userId', 'username profileImage bio');
    } else {
      const newPost: MemoryPost = {
        _id: generateId(),
        userId: data.userId,
        caption: data.caption,
        image: data.image || '',
        likes: [],
        createdAt: new Date(),
      };
      memoryPosts.unshift(newPost);
      return this.populatePost(newPost);
    }
  },

  async getPosts() {
    if (getIsConnectedToMongo()) {
      return await (PostModel as any).find()
        .sort({ createdAt: -1 })
        .populate('userId', 'username profileImage bio');
    } else {
      const posts = [...memoryPosts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return posts.map((p) => this.populatePost(p));
    }
  },

  async getPostById(id: string) {
    if (getIsConnectedToMongo()) {
      return await (PostModel as any).findById(id).populate('userId', 'username profileImage bio');
    } else {
      const post = memoryPosts.find((p) => p._id === id);
      return post ? this.populatePost(post) : null;
    }
  },

  async updatePost(id: string, userId: string, caption: string) {
    if (getIsConnectedToMongo()) {
      const post = await (PostModel as any).findOne({ _id: id, userId });
      if (!post) return null;
      post.caption = caption;
      await post.save();
      return await (PostModel as any).findById(id).populate('userId', 'username profileImage bio');
    } else {
      const post = memoryPosts.find((p) => p._id === id && p.userId === userId);
      if (!post) return null;
      post.caption = caption;
      return this.populatePost(post);
    }
  },

  async deletePost(id: string, userId: string) {
    if (getIsConnectedToMongo()) {
      const deleted = await (PostModel as any).findOneAndDelete({ _id: id, userId });
      if (deleted) {
        await (CommentModel as any).deleteMany({ postId: id });
        await (NotificationModel as any).deleteMany({ post: id });
      }
      return !!deleted;
    } else {
      const index = memoryPosts.findIndex((p) => p._id === id && p.userId === userId);
      if (index === -1) return false;
      memoryPosts.splice(index, 1);
      for (let i = memoryComments.length - 1; i >= 0; i--) {
        if (memoryComments[i].postId === id) memoryComments.splice(i, 1);
      }
      for (let i = memoryNotifications.length - 1; i >= 0; i--) {
        if (memoryNotifications[i].post === id) memoryNotifications.splice(i, 1);
      }
      return true;
    }
  },

  async toggleLikePost(postId: string, userId: string) {
    if (getIsConnectedToMongo()) {
      const post = await (PostModel as any).findById(postId);
      if (!post) return null;
      const likeIndex = post.likes.indexOf(userId as any);
      let isLiked = false;
      if (likeIndex > -1) {
        post.likes.splice(likeIndex, 1);
      } else {
        post.likes.push(userId as any);
        isLiked = true;
      }
      await post.save();

      if (isLiked && post.userId.toString() !== userId) {
        await this.createNotification({
          recipient: post.userId.toString(),
          sender: userId,
          type: 'like',
          post: postId,
        });
      }

      const updated = await (PostModel as any).findById(postId).populate('userId', 'username profileImage bio');
      return { post: updated, isLiked };
    } else {
      const post = memoryPosts.find((p) => p._id === postId);
      if (!post) return null;
      const likeIndex = post.likes.indexOf(userId);
      let isLiked = false;
      if (likeIndex > -1) {
        post.likes.splice(likeIndex, 1);
      } else {
        post.likes.push(userId);
        isLiked = true;
      }

      if (isLiked && post.userId !== userId) {
        await this.createNotification({
          recipient: post.userId,
          sender: userId,
          type: 'like',
          post: postId,
        });
      }

      return { post: this.populatePost(post), isLiked };
    }
  },

  async searchPosts(query: string) {
    if (getIsConnectedToMongo()) {
      const regex = new RegExp(query, 'i');
      return await (PostModel as any).find({ caption: regex }).sort({ createdAt: -1 }).populate('userId', 'username profileImage bio');
    } else {
      const q = query.toLowerCase();
      const posts = memoryPosts.filter((p) => p.caption.toLowerCase().includes(q));
      return posts.map((p) => this.populatePost(p));
    }
  },

  // COMMENT METHODS
  async addComment(postId: string, userId: string, commentText: string) {
    if (getIsConnectedToMongo()) {
      const newComment = new CommentModel({
        postId,
        userId,
        comment: commentText,
      });
      await newComment.save();

      const post = await (PostModel as any).findById(postId);
      if (post && post.userId.toString() !== userId) {
        await this.createNotification({
          recipient: post.userId.toString(),
          sender: userId,
          type: 'comment',
          post: postId,
        });
      }

      return await (CommentModel as any).findById(newComment._id).populate('userId', 'username profileImage');
    } else {
      const newComment: MemoryComment = {
        _id: generateId(),
        postId,
        userId,
        comment: commentText,
        createdAt: new Date(),
      };
      memoryComments.push(newComment);

      const post = memoryPosts.find((p) => p._id === postId);
      if (post && post.userId !== userId) {
        await this.createNotification({
          recipient: post.userId,
          sender: userId,
          type: 'comment',
          post: postId,
        });
      }

      return this.populateComment(newComment);
    }
  },

  async getCommentsByPostId(postId: string) {
    if (getIsConnectedToMongo()) {
      return await (CommentModel as any).find({ postId }).sort({ createdAt: 1 }).populate('userId', 'username profileImage');
    } else {
      const comments = memoryComments.filter((c) => c.postId === postId);
      return comments.map((c) => this.populateComment(c));
    }
  },

  async updateComment(commentId: string, userId: string, text: string) {
    if (getIsConnectedToMongo()) {
      const comment = await (CommentModel as any).findOne({ _id: commentId, userId });
      if (!comment) return null;
      comment.comment = text;
      await comment.save();
      return await (CommentModel as any).findById(commentId).populate('userId', 'username profileImage');
    } else {
      const comment = memoryComments.find((c) => c._id === commentId && c.userId === userId);
      if (!comment) return null;
      comment.comment = text;
      return this.populateComment(comment);
    }
  },

  async deleteComment(commentId: string, userId: string) {
    if (getIsConnectedToMongo()) {
      const deleted = await (CommentModel as any).findOneAndDelete({ _id: commentId, userId });
      return !!deleted;
    } else {
      const index = memoryComments.findIndex((c) => c._id === commentId && c.userId === userId);
      if (index === -1) return false;
      memoryComments.splice(index, 1);
      return true;
    }
  },

  // FOLLOW METHODS
  async toggleFollowUser(currentUserId: string, targetUserId: string) {
    if (currentUserId === targetUserId) return null;

    if (getIsConnectedToMongo()) {
      const currentUser = await (UserModel as any).findById(currentUserId);
      const targetUser = await (UserModel as any).findById(targetUserId);

      if (!currentUser || !targetUser) return null;

      const isFollowing = currentUser.following.includes(targetUserId as any);

      if (isFollowing) {
        currentUser.following = currentUser.following.filter((id: any) => id.toString() !== targetUserId);
        targetUser.followers = targetUser.followers.filter((id: any) => id.toString() !== currentUserId);
      } else {
        currentUser.following.push(targetUserId as any);
        targetUser.followers.push(currentUserId as any);

        await this.createNotification({
          recipient: targetUserId,
          sender: currentUserId,
          type: 'follow',
        });
      }

      await currentUser.save();
      await targetUser.save();

      return {
        isFollowing: !isFollowing,
        followersCount: targetUser.followers.length,
        followingCount: targetUser.following.length,
      };
    } else {
      const currentUser = memoryUsers.find((u) => u._id === currentUserId);
      const targetUser = memoryUsers.find((u) => u._id === targetUserId);

      if (!currentUser || !targetUser) return null;

      const isFollowing = currentUser.following.includes(targetUserId);

      if (isFollowing) {
        currentUser.following = currentUser.following.filter((id) => id !== targetUserId);
        targetUser.followers = targetUser.followers.filter((id) => id !== currentUserId);
      } else {
        currentUser.following.push(targetUserId);
        targetUser.followers.push(currentUserId);

        await this.createNotification({
          recipient: targetUserId,
          sender: currentUserId,
          type: 'follow',
        });
      }

      return {
        isFollowing: !isFollowing,
        followersCount: targetUser.followers.length,
        followingCount: targetUser.following.length,
      };
    }
  },

  // NOTIFICATION METHODS
  async createNotification(data: { recipient: string; sender: string; type: 'like' | 'comment' | 'follow'; post?: string }) {
    if (getIsConnectedToMongo()) {
      const notif = new NotificationModel({
        recipient: data.recipient,
        sender: data.sender,
        type: data.type,
        post: data.post,
      });
      await notif.save();
      return notif;
    } else {
      const notif: MemoryNotification = {
        _id: generateId(),
        recipient: data.recipient,
        sender: data.sender,
        type: data.type,
        post: data.post,
        read: false,
        createdAt: new Date(),
      };
      memoryNotifications.unshift(notif);
      return notif;
    }
  },

  async getUserNotifications(userId: string) {
    if (getIsConnectedToMongo()) {
      return await (NotificationModel as any).find({ recipient: userId })
        .sort({ createdAt: -1 })
        .populate('sender', 'username profileImage')
        .populate('post', 'caption image');
    } else {
      const notifs = memoryNotifications.filter((n) => n.recipient === userId);
      return notifs.map((n) => {
        const senderObj = memoryUsers.find((u) => u._id === n.sender);
        const postObj = n.post ? memoryPosts.find((p) => p._id === n.post) : undefined;
        return {
          ...n,
          sender: senderObj ? { _id: senderObj._id, username: senderObj.username, profileImage: senderObj.profileImage } : null,
          post: postObj ? { _id: postObj._id, caption: postObj.caption, image: postObj.image } : null,
        };
      });
    }
  },

  async markNotificationsRead(userId: string) {
    if (getIsConnectedToMongo()) {
      await (NotificationModel as any).updateMany({ recipient: userId, read: false }, { $set: { read: true } });
      return true;
    } else {
      memoryNotifications.forEach((n) => {
        if (n.recipient === userId) n.read = true;
      });
      return true;
    }
  },

  // Helpers
  populatePost(p: MemoryPost) {
    const userObj = memoryUsers.find((u) => u._id === p.userId);
    return {
      ...p,
      userId: userObj
        ? {
            _id: userObj._id,
            username: userObj.username,
            profileImage: userObj.profileImage,
            bio: userObj.bio,
          }
        : { _id: p.userId, username: 'Unknown User', profileImage: '', bio: '' },
    };
  },

  populateComment(c: MemoryComment) {
    const userObj = memoryUsers.find((u) => u._id === c.userId);
    return {
      ...c,
      userId: userObj
        ? {
            _id: userObj._id,
            username: userObj.username,
            profileImage: userObj.profileImage,
          }
        : { _id: c.userId, username: 'Unknown User', profileImage: '' },
    };
  },
};
