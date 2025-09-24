import { body, validationResult } from 'express-validator';

export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

export const validateSignup = [
  body('name')
    .trim()
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters'),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  handleValidationErrors
];

export const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

export const validateCourse = [
  body('name')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Course name is required'),
  body('semester')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Semester is required'),
  handleValidationErrors
];

export const validateJoinCourse = [
  body('invite_code')
    .trim()
    .isLength({ min: 6, max: 10 })
    .withMessage('Invalid invite code format'),
  handleValidationErrors
];

export const validateDeadline = [
  body('title')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Title is required'),
  body('type')
    .isIn(['assignment', 'quiz', 'exam', 'project'])
    .withMessage('Type must be assignment, quiz, exam, or project'),
  body('due_date')
    .isISO8601()
    .withMessage('Due date must be a valid date'),
  handleValidationErrors
];

export const validateNote = [
  body('title')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Title is required'),
  body('file_type')
    .isIn(['pdf', 'doc', 'docx', 'ppt', 'pptx', 'txt', 'md', 'image'])
    .withMessage('Invalid file type'),
  handleValidationErrors
];
