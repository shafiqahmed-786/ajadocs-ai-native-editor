# Rich Text Editor
 
A collaborative rich text editor built with Next.js, Lexical, Node.js, Express, and MongoDB.
 
## Features
 
- **Rich Text Editing**: Powered by Lexical with support for bold, italic, underline, tables, and math equations
- **Real-time Autosave**: Debounced automatic saving with version conflict detection
- **Authentication**: JWT-based authentication with secure password hashing
- **Document Management**: Create, read, update, and delete documents with ownership
- **Keyboard Shortcuts**: Ctrl+B (bold), Ctrl+I (italic), Ctrl+U (underline), Ctrl+S (save)
- **Caching**: Redis integration for improved performance
- **Rate Limiting**: API rate limiting to prevent abuse
- **Error Handling**: Centralized error handling with proper HTTP status codes
 
## Tech Stack
 
### Frontend
- Next.js 14
- React 18
- Lexical Editor
- Zustand (state management)
- Axios (HTTP client)
- TypeScript
 
### Backend
- Node.js
- Express.js
- MongoDB (with Mongoose)
- Redis (caching)
- JWT (authentication)
- bcrypt (password hashing)
- Winston (logging)
- Zod (validation)
 
## Architecture
 
### Frontend Architecture
- **App Router**: Next.js App Router for routing
- **Editor**: Lexical-based rich text editor with plugin architecture
- **State Management**: Zustand for global state
- **API Layer**: Axios-based API client with AbortController support
- **Middleware**: Next.js middleware for route protection
 
### Backend Architecture
- **Repository Pattern**: Separation of data access logic
- **Service Layer**: Business logic implementation
- **Controller Layer**: Request handling and response formatting
- **Middleware**: Authentication, rate limiting, request ID, validation, error handling
- **Error Handling**: Custom error classes with centralized error middleware
 
## Setup Instructions
 
### Prerequisites
- Node.js 18+
- MongoDB
- Redis
 
### Installation
 
1. Clone the repository
```bash
git clone <repository-url>
cd fullstack-richtext-editor
```
 
2. Install backend dependencies
```bash
cd server
npm install
```
 
3. Install frontend dependencies
```bash
cd client
npm install
```
 
### Environment Variables
 
Create `.env` file in the `server` directory:
 
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/richtext-editor
JWT_SECRET=your-secret-key-change-in-production
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```
 
### Running the Application
 
1. Start MongoDB and Redis
 
2. Start the backend server:
```bash
cd server
npm run dev
```
 
3. Start the frontend development server:
```bash
cd client
npm run dev
```
 
4. Open http://localhost:3000 in your browser
 
## API Endpoints
 
### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
 
### Documents
- `GET /api/document` - List user's documents (authenticated)
- `POST /api/document` - Create/update document (authenticated)
- `GET /api/document/:id` - Get document by ID (authenticated)
- `DELETE /api/document/:id` - Delete document (authenticated)
 
## Project Structure
 
```
fullstack-richtext-editor/
├── client/                 # Next.js frontend
│   ├── src/
│   │   ├── app/           # App router pages
│   │   ├── components/    # React components
│   │   ├── editor/        # Lexical editor configuration
│   │   ├── services/      # API client
│   │   ├── store/         # State management
│   │   ├── types/         # TypeScript types
│   │   └── utils/         # Utility functions
│   └── middleware.ts     # Next.js middleware
└── server/                 # Express backend
    ├── src/
    │   ├── controllers/   # Request controllers
    │   ├── services/      # Business logic
    │   ├── repositories/  # Data access layer
    │   ├── models/        # Database models
    │   ├── routes/        # API routes
    │   ├── middlewares/   # Express middleware
    │   ├── utils/         # Utility functions
    │   └── config/        # Configuration
    └── utils/             # Shared utilities
```
 
## Development
 
### Running Tests
```bash
npm test
```
 
### Building for Production
```bash
# Backend
cd server
npm run build
npm start
 
# Frontend
cd client
npm run build
npm start
```
 
## Deployment
 
### Vercel Deployment
1. Deploy frontend to Vercel
2. Deploy backend to a hosting service (e.g., Railway, Render, AWS)
3. Update environment variables in production
4. Configure MongoDB Atlas and Redis Cloud
 
## Assumptions
 
- MongoDB and Redis are running locally or accessible via cloud services
- JWT_SECRET is set to a strong random string in production
- CORS is configured to allow requests from the frontend domain
 
## Known Limitations
 
- Sharing features are not implemented
- No real-time collaboration (WebSockets)
- No markdown import functionality
- No file upload support
- Limited keyboard shortcuts (basic formatting only)
 
## Future Improvements
 
- Add real-time collaboration with WebSockets
- Implement document sharing with permissions
- Add markdown import/export
- Add file upload support
- Implement more keyboard shortcuts
- Add version history and rollback
- Add document search
- Implement analytics dashboard