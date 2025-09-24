import express from "express";
import { 
  signup, 
  login, 
  getProfile, 
  updateProfile, 
  logout 
} from "../controllers/auth.js";
import { authenticateToken } from "../middlewares/auth.js";
import { 
  validateSignup, 
  validateLogin, 
  handleValidationErrors 
} from "../middlewares/validation.js";
import { body } from 'express-validator';

const router = express.Router();


router.post("/signup", validateSignup, signup);
router.post("/login", validateLogin, login);


router.get("/profile", authenticateToken, getProfile);
router.put("/profile", 
  authenticateToken,
  [
    body('name')
      .trim()
      .isLength({ min: 2 })
      .withMessage('Name must be at least 2 characters'),
    handleValidationErrors
  ],
  updateProfile
);
router.post("/logout", authenticateToken, logout);

export default router;
