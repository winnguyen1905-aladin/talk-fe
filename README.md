# Chat Chit Frontend

A modern real-time chat application built with React, TypeScript, and Tailwind CSS.

## 🚀 Features

- Real-time messaging with WebSocket integration
- Video/voice calling functionality
- Friend management system
- Group conversations
- User authentication and authorization
- Responsive design with Telegram-inspired UI
- File and image sharing
- Emoji picker integration

## 🏗️ Architecture

### Root Level Structure

```
src/
├── api/           # API services and interfaces
├── components/    # React components organized by feature
├── hook/          # Custom React hooks
├── routes/        # Route definitions and protected routes
├── socket/        # WebSocket service
├── App.tsx        # Main application component
├── index.tsx      # Application entry point
├── index.css      # Global styles and Tailwind imports
└── App.css        # App-specific styles
```

### Recent Optimizations

#### ✨ Code Quality Improvements
- **TypeScript Migration**: Converted all root-level JavaScript files to TypeScript for better type safety
  - `App.test.js` → `App.test.tsx`
  - `reportWebVitals.js` → `reportWebVitals.ts`
  - `setupTests.js` → `setupTests.ts`

#### 🧹 File Cleanup
- Removed unused files:
  - `logo.svg` (replaced with external Telegram logo)
  - `output.css` (generated Tailwind file, shouldn't be in src)
  - `webpack.config.js` (not needed, in wrong location)

#### 📝 Code Organization
- **Enhanced App.tsx**: Added JSDoc documentation and improved structure
- **Optimized index.tsx**: Removed unnecessary polyfills, added React.StrictMode
- **Cleaned index.css**: Organized styles with proper sections and removed webpack hacks
- **Improved App.css**: Better organization with comments and proper CSS reset

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript
- **Styling**: Tailwind CSS, Custom SCSS
- **Real-time**: Socket.io
- **Routing**: React Router DOM
- **Build Tool**: Create React App
- **Testing**: Jest, React Testing Library

## 📦 Installation

```bash
# Install dependencies
npm install

# Start development server
npm start

# Run tests
npm test

# Build for production
npm run build
```

## 🔧 Development

### Environment Setup

1. Copy the environment example file:
   ```bash
   cp env.example .env
   ```

2. Configure your environment variables in `.env`

### Available Scripts

- `npm start` - Runs the app in development mode
- `npm test` - Launches the test runner
- `npm run build` - Builds the app for production
- `npm run eject` - Ejects from Create React App (one-way operation)

## 📱 Key Components

### Core Components
- **Home**: Main dashboard with navigation
- **Chat**: Real-time messaging interface
- **Friends**: Friend management and requests
- **Profile**: User profile management
- **Auth**: Login and registration

### Custom Hooks
- `useChat` - Chat message management
- `useSocket` - WebSocket connection handling
- `useConversations` - Conversation state management
- `useCallManager` - Video/voice call functionality

## 🎨 UI/UX Features

- **Telegram-inspired Design**: Clean, modern interface
- **Responsive Layout**: Works on desktop and mobile
- **Real-time Updates**: Instant message delivery
- **Rich Media Support**: Images, files, and emojis
- **Dark/Light Themes**: (Coming soon)

## 🔐 Security

- JWT-based authentication
- Protected routes
- Input validation and sanitization
- Secure WebSocket connections

## 📝 Contributing

1. Follow the established TypeScript patterns
2. Use functional components with hooks
3. Maintain consistent file organization
4. Add proper TypeScript types for all new code
5. Update tests for new functionality

## 🚧 Future Improvements

- [ ] Complete TypeScript migration for component files
- [ ] Add comprehensive test coverage
- [ ] Implement dark/light theme toggle
- [ ] Add internationalization (i18n)
- [ ] Optimize bundle size with code splitting
- [ ] Add PWA capabilities

---

Built with ❤️ using modern web technologies
