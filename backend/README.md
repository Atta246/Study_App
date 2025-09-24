# Student Collaboration Platform - Backend API

A robust REST API for a student collaboration platform built with Express.js and Supabase, designed to help college students manage courses, deadlines, and shared study materials.

## 🚀 Features

### MVP Features
- **User Authentication**: Secure signup, login with JWT tokens
- **Course Management**: Create/join courses with invite codes
- **File Sharing**: Upload and manage study materials
- **Deadline Tracking**: Add and view assignments, quizzes, exams
- **Role-based Access**: Student and admin roles per course

### Technical Features
- **Security**: Helmet, CORS, rate limiting, input validation
- **Error Handling**: Comprehensive error handling and logging
- **Database**: PostgreSQL with Supabase
- **File Storage**: Supabase Storage for file uploads
- **Validation**: Express-validator for input validation
- **Authentication**: JWT-based auth with bcrypt password hashing

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/         # Database and external service configs
│   │   └── supabase.js
│   ├── controllers/    # Business logic
│   │   ├── auth.js
│   │   ├── courses.js
│   │   └── notes.js
│   ├── models/         # Database query abstractions
│   │   ├── User.js
│   │   └── Course.js
│   ├── routes/         # API endpoint definitions
│   │   ├── auth.js
│   │   ├── courses.js
│   │   └── notes.js
│   ├── middlewares/    # Custom middleware functions
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── validation.js
│   ├── utils/          # Helper functions
│   │   └── helpers.js
│   ├── app.js          # Express app configuration
│   └── server.js       # Server startup
├── .env.example        # Environment variables template
├── package.json
└── README.md
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Supabase account and project

### 1. Clone and Install Dependencies

```bash
git clone <repository-url>
cd backend
npm install
```

### 2. Environment Configuration

Copy `.env.example` to `.env` and fill in your values:

```env
NODE_ENV=development
PORT=5000

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_at_least_32_characters_long
JWT_EXPIRES_IN=7d

# Supabase Configuration
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_KEY=your_supabase_service_role_key

# Frontend Configuration
FRONTEND_URL=http://localhost:3000
```


### 3. Start the Server

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`

## 📚 API Documentation

### Authentication Endpoints

#### POST `/api/auth/signup`
Create a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "created_at": "2024-01-01T00:00:00.000Z"
  },
  "token": "jwt_token_here"
}
```

#### POST `/api/auth/login`
Login with existing credentials.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

#### GET `/api/auth/profile`
Get current user profile (requires authentication).

**Headers:**
```
Authorization: Bearer <jwt_token>
```

### Course Endpoints

#### POST `/api/courses`
Create a new course (requires authentication).

**Request Body:**
```json
{
  "name": "Computer Science 101",
  "semester": "Fall 2024"
}
```

#### POST `/api/courses/join`
Join a course using invite code.

**Request Body:**
```json
{
  "invite_code": "ABC123"
}
```

#### GET `/api/courses`
Get all courses for authenticated user.

#### GET `/api/courses/:courseId`
Get detailed course information including members.

### Notes Endpoints

#### POST `/api/notes`
Upload a new note/file to a course.

#### GET `/api/courses/:courseId/notes`
Get all notes for a specific course.

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds for secure password storage
- **Rate Limiting**: Prevent API abuse with express-rate-limit
- **Input Validation**: Comprehensive validation with express-validator
- **CORS Configuration**: Proper cross-origin resource sharing setup
- **Helmet**: Security headers for Express apps
- **Error Handling**: Secure error responses without sensitive information leakage

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## 🚀 Deployment

### Environment Variables for Production

```env
NODE_ENV=production
PORT=5000
JWT_SECRET=your_production_jwt_secret_64_characters_minimum
SUPABASE_URL=your_production_supabase_url
SUPABASE_SERVICE_KEY=your_production_service_key
FRONTEND_URL=https://your-frontend-domain.com
```

### Health Check

The API includes a health check endpoint:

```
GET /health
```

Response:
```json
{
  "status": "OK",
  "timestamp": "2025-01-01T00:00:00.000Z",
  "environment": "production"
}
```

## 🔄 Future Enhancements

- [ ] Real-time chat functionality with Socket.io
- [ ] AI-powered flashcard generation
- [ ] Calendar integration
- [ ] Mobile app API extensions
- [ ] Advanced file preview capabilities
- [ ] Integration with university systems
- [ ] Advanced analytics and reporting

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request
