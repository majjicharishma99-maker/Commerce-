import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { dbService } from '../services/dbService.js';
import { AuthRequest } from '../middleware/auth.js';

export const register = async (req: Request, res: Response) => {
  try {
    const { username, email, password, bio } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Username, email, and password are required.' });
    }

    // Check existing email
    const existingEmail = await dbService.findUserByEmail(email);
    if (existingEmail) {
      return res.status(400).json({ message: 'A user with this email already exists.' });
    }

    // Check existing username
    const existingUsername = await dbService.findUserByUsername(username);
    if (existingUsername) {
      return res.status(400).json({ message: 'This username is already taken.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Profile image uploaded or default
    let profileImage = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80';
    if (req.file) {
      profileImage = `/uploads/${req.file.filename}`;
    }

    const newUser = await dbService.createUser({
      username,
      email,
      password: hashedPassword,
      bio,
      profileImage,
    });

    const secret = process.env.JWT_SECRET || 'super-secret-jwt-key-change-in-production';
    const token = jwt.sign(
      { userId: newUser._id, username: newUser.username, email: newUser.email },
      secret,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      message: 'Registration successful!',
      token,
      user: newUser,
    });
  } catch (error: any) {
    console.error('Registration Error:', error);
    return res.status(500).json({ message: 'Server error during registration.', error: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await dbService.findUserByEmail(email);
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    const secret = process.env.JWT_SECRET || 'super-secret-jwt-key-change-in-production';
    const token = jwt.sign(
      { userId: user._id, username: user.username, email: user.email },
      secret,
      { expiresIn: '7d' }
    );

    const formatted = await dbService.findUserById(user._id);

    return res.json({
      message: 'Login successful!',
      token,
      user: formatted,
    });
  } catch (error: any) {
    console.error('Login Error:', error);
    return res.status(500).json({ message: 'Server error during login.', error: error.message });
  }
};

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Not authenticated.' });
    const user = await dbService.findUserById(req.user.userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    return res.json({ user });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch user.', error: error.message });
  }
};
