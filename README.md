# 📚 Student Collaboration Platform

A comprehensive full-stack application designed to help college students manage courses, deadlines, and shared study materials. This platform consists of a React Native mobile app (frontend) and a Node.js/Express REST API (backend) with Supabase integration.

## 🌟 Project Overview

The Student Collaboration Platform enables students to:
- Create and join courses using invite codes
- Track deadlines for assignments, quizzes, and exams
- Share and access course materials and notes
- Collaborate with classmates in a structured environment

## 🏗️ Project Structure

```
CRUD/
├── backend/           # Express.js API with Supabase
│   ├── src/           # Source code
│   │   ├── config/    # Database configurations
│   │   ├── controllers/  # Business logic
│   │   ├── middlewares/  # Custom middlewares
│   │   ├── models/    # Database models
│   │   ├── routes/    # API endpoints
│   │   ├── utils/     # Helper functions
│   │   ├── app.js     # Express configuration
│   │   └── server.js  # Server entry point
│   ├── __tests__/     # Test suite
│   ├── package.json   # Dependencies and scripts
│   └── README.md      # Backend documentation
│
└── frontend/
    └── StudyApp/      # React Native mobile application
        ├── src/
        │   ├── components/  # Reusable UI components
        │   ├── config/      # Configuration files
        │   ├── contexts/    # React contexts
        │   ├── hooks/       # Custom React hooks
        │   ├── navigation/  # Navigation configuration
        │   ├── screens/     # App screens
        │   ├── services/    # API services
        │   ├── theme/       # Theme configuration
        │   └── types/       # TypeScript type definitions
        ├── assets/          # Images and assets
        ├── package.json     # Dependencies and scripts
        └── README.md        # Frontend documentation
```

## 🚀 Key Features

### Backend (Express.js API)
- **Authentication**: Secure signup and login with JWT tokens
- **Course Management**: Create/join courses with unique invite codes
- **File Management**: Upload and retrieve study materials
- **Deadline Tracking**: Store and retrieve assignment deadlines
- **Security**: Input validation, error handling, and rate limiting

### Frontend (React Native App)
- **Modern UI**: Clean interface with light/dark theme support
- **Authentication**: Email/password login and signup
- **Dashboard**: Overview of courses and upcoming deadlines
- **Course Management**: Create or join courses easily
- **Deadlines View**: Track assignments with due dates
- **Notes Section**: Access and share course materials

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL via Supabase
- **Storage**: Supabase Storage
- **Authentication**: JWT with bcrypt
- **Validation**: Express Validator
- **Testing**: Jest

### Frontend
- **Framework**: React Native with TypeScript
- **State Management**: React Context API
- **UI Components**: React Native Paper
- **Navigation**: React Navigation
- **API Communication**: Axios
- **Local Storage**: AsyncStorage

## 🏁 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Supabase account
- React Native development environment

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file (see `.env.example` for required variables)

4. Start the development server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend/StudyApp
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the React Native development server:
   ```bash
   npm start
   ```

4. Follow the Expo instructions to run on a device or emulator

## 📝 Documentation

For more detailed information:

- [Backend Documentation](./backend/README.md)
- [Frontend Documentation](./frontend/StudyApp/README.md)

## 🔮 Future Enhancements

- Real-time chat functionality
- AI-powered study tools
- Calendar integration
- Advanced analytics
- Expanded file preview capabilities
- University system integrations

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

