# StudyApp

A modern React Native application for students to manage courses, deadlines, and shared notes.

## Features

- **Authentication**: Login/Signup with email, password, and Google sign-in
- **Dashboard**: View joined courses and upcoming deadlines at a glance
- **Course Management**: Create or join courses with invite codes
- **Deadlines**: Track assignments, quizzes, and exams with due dates
- **Notes**: Share and access course notes in one place
- **Dark Mode**: Toggle between light and dark themes

## Screenshots

(Screenshots will be added here)

## Tech Stack

- **Frontend**: React Native with TypeScript
- **State Management**: React Context API
- **UI Components**: React Native Paper, Vector Icons
- **Navigation**: React Navigation (Stack, Bottom Tabs, Top Tabs)
- **Storage**: AsyncStorage for local data
- **API Communication**: Axios for backend integration

## Backend Integration

This app integrates with a Node.js/Express backend that provides:

- User authentication and management
- Course creation and joining
- Deadline management
- Note uploads and retrieval

## Getting Started

### Prerequisites

- Node.js (v14 or newer)
- npm or yarn
- React Native development environment

### Installation

1. Clone the repository
2. Install dependencies:
   ```
   cd StudyApp
   npm install
   ```
3. Create a `.env` file with your backend API URL:
   ```
   API_URL=http://your-backend-url:5000/api
   ```
4. Start the app:
   ```
   npm start
   ```

## Folder Structure

```
src/
├── components/       # Reusable UI components
├── hooks/            # Custom React hooks (auth, theme)
├── navigation/       # Navigation configuration
├── screens/          # App screens
├── services/         # API services
├── theme/            # Theme configuration
└── types/            # TypeScript type definitions
```

