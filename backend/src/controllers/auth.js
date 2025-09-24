import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { supabase } from "../config/supabase.js";
import User from '../models/User.js';

const generateToken = (userId) => {
  return jwt.sign(
    { userId }, 
    process.env.JWT_SECRET, 
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const generateInviteCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

export const signup = async (req, res, next) => {
  try {
    const { email, password, name } = req.body;

    
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({ 
        error: 'User already exists with this email' 
      });
    }

    
    const saltRounds = 12;
    const password_hash = await bcrypt.hash(password, saltRounds);

    
    const user = await User.create({
      name,
      email,
      password_hash,
      created_at: new Date().toISOString()
    });

    
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: { 
        data: { 
          name,
          user_db_id: user.id 
        }
      }
    });

    if (authError) {
      console.warn('Supabase auth signup failed:', authError.message);
      
    }

    
    const token = generateToken(user.id);

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        created_at: user.created_at
      },
      token
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ 
        error: 'Invalid email or password' 
      });
    }

    
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ 
        error: 'Invalid email or password' 
      });
    }

    
    const token = generateToken(user.id);

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        created_at: user.created_at
      },
      token
    });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        created_at: user.created_at
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name } = req.body;
    const userId = req.user.id;

    const updatedUser = await User.update(userId, {
      name,
      updated_at: new Date().toISOString()
    });

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        updated_at: updatedUser.updated_at
      }
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res) => {
  
  
  res.json({ 
    message: 'Logged out successfully' 
  });
};
