# Nexus - Full Stack Mini Social Media Platform

Nexus is a feature-packed, responsive mini social media web application built with a modern tech stack (Node.js, Express.js, MongoDB / Mongoose, JWT, React, Tailwind CSS).

---

## 🚀 Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM (includes automatic resilient fallback store)
- **Authentication**: JSON Web Tokens (JWT)
- **Password Security**: bcrypt / bcryptjs
- **File Storage**: Multer (Local disk uploads served statically at `/uploads`)
- **Frontend**: React 19, TypeScript, Tailwind CSS, Lucide Icons, Motion

---

## ✨ Features

1. **Authentication**
   - User Registration (with profile picture upload)
   - User Login (with JWT issuance)
   - Persistent Auth state with JWT bearer verification
   - Secure Logout

2. **User Profile**
   - Profile Picture upload
   - Username and custom Bio
   - Edit Profile modal
   - Followers and Following counts
   - User Posts showcase

3. **Posts**
   - Create Post with caption & image (file upload or URL)
   - Edit Post caption (author restricted)
   - Delete Post (author restricted)
   - View All Posts in Home Feed (latest first)
   - View Single Post in detail view

4. **Likes**
   - Toggle Like / Unlike
   - Real-time animated heart reaction
   - Total Likes Counter

5. **Comments**
   - Add Comment to any post
   - Edit Comment (author restricted)
   - Delete Comment (author restricted)

6. **Follow System**
   - Follow / Unfollow other creators
   - Dynamic Followers and Following counters

7. **Feed**
   - Home Feed displaying latest posts first
   - User avatar, username, timestamp
   - Refresh feed capability

8. **Search**
   - Search Users by username or bio
   - Search Posts by caption keywords

9. **Notifications**
   - Like notifications
   - Comment notifications
   - Follower notifications
   - Mark as read feature & unread counter badge

10. **UI / UX**
    - Responsive mobile & desktop layout
    - Dark Mode & Light Mode toggle
    - Toast notifications
    - Loading spinners and smooth animations

---

## 🛠️ Project Structure

```
nexus-social-media/
├── server/
│   ├── config/
│   │   └── db.ts               # MongoDB Mongoose connection & fallback engine
│   ├── controllers/
│   │   ├── authController.ts   # Register, Login, GetMe
│   │   ├── userController.ts   # Profile view, Edit profile, User details
│   │   ├── postController.ts   # Create, Edit, Delete, Get Posts, Toggle Likes
│   │   ├── commentController.ts# Add, Edit, Delete Comments
│   │   ├── followController.ts # Toggle Follow/Unfollow
│   │   ├── searchController.ts # Search users and posts
│   │   └── notificationController.ts # Get & Mark read notifications
│   ├── middleware/
│   │   ├── auth.ts             # JWT authentication middleware
│   │   └── upload.ts           # Multer file upload middleware
│   ├── models/
│   │   ├── User.ts             # User Mongoose Schema
│   │   ├── Post.ts             # Post Mongoose Schema
│   │   ├── Comment.ts          # Comment Mongoose Schema
│   │   └── Notification.ts     # Notification Mongoose Schema
│   ├── routes/
│   │   ├── authRoutes.ts
│   │   ├── userRoutes.ts
│   │   ├── postRoutes.ts
│   │   ├── commentRoutes.ts
│   │   ├── searchRoutes.ts
│   │   └── notificationRoutes.ts
│   └── services/
│       └── dbService.ts        # Unified database abstraction
├── src/
│   ├── components/             # Navbar, Sidebar, PostCard, CommentSection, Toast, Modals
│   ├── context/                # AuthContext, ThemeContext
│   ├── pages/                  # HomeFeed, Profile, UserProfile, Search, Login, Register
│   ├── types/                  # TypeScript interfaces
│   ├── App.tsx
│   └── main.tsx
├── uploads/                    # Directory where Multer saves uploaded images
├── .env.example
├── server.ts                   # Express server entry point with Vite middleware
├── package.json
└── README.md
```

---

## 📥 Installation & Setup Steps

1. **Clone or Download Repository**
   ```bash
   git clone <repo-url>
   cd nexus-social-media
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the project root:
   ```env
   PORT=3000
   MONGO_URI=mongodb://127.0.0.1:27017/nexus_social
   JWT_SECRET=super-secret-jwt-key-change-in-production
   ```

4. **Run MongoDB**
   Start your local MongoDB service:
   ```bash
   mongod
   ```
   *(Note: If MongoDB is not running, Nexus automatically runs in resilient in-memory mode so you can test features instantly!)*

5. **Start Development Server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

6. **Build for Production**
   ```bash
   npm run build
   npm start
   ```

---

## 📡 API Documentation & Routes

### Auth Routes
- `POST /api/auth/register` - Register a new user (multipart/form-data with optional `profileImage`)
- `POST /api/auth/login` - Login with email and password
- `GET /api/auth/me` - Get current authenticated user profile (`Authorization: Bearer <token>`)

### User Routes
- `GET /api/users/profile` - Get logged-in user profile
- `PUT /api/users/profile` - Update profile details (username, bio, optional `profileImage`)
- `GET /api/users/:id` - Get public profile of target user with their posts
- `POST /api/users/:id/follow` - Toggle follow / unfollow target user

### Post Routes
- `GET /api/posts` - Fetch all posts (latest first)
- `GET /api/posts/:id` - Fetch single post detail with comments
- `POST /api/posts` - Create post (multipart/form-data with `caption` and optional `image`)
- `PUT /api/posts/:id` - Edit post caption
- `DELETE /api/posts/:id` - Delete post
- `POST /api/posts/:id/like` - Toggle like/unlike post
- `POST /api/posts/:id/comment` - Add comment to post

### Comment Routes
- `PUT /api/comments/:id` - Edit comment
- `DELETE /api/comments/:id` - Delete comment

### Search Routes
- `GET /api/search?q=<query>` - Search users and posts

### Notification Routes
- `GET /api/notifications` - Fetch user activity notifications
- `PUT /api/notifications/read` - Mark all notifications as read

---

## 🧪 Postman API Testing Instructions

1. **Register User**: Send `POST` to `http://localhost:3000/api/auth/register` with Body (`form-data` or `json`):
   - `username`: `testuser`
   - `email`: `test@example.com`
   - `password`: `password123`
2. **Login**: Send `POST` to `http://localhost:3000/api/auth/login` to receive JWT token.
3. **Authorized Requests**: Set `Authorization` header to `Bearer <YOUR_JWT_TOKEN>` in Postman headers.
