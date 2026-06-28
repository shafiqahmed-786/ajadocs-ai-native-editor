# Architecture Documentation
 
## High-Level Architecture
 
The application follows a typical full-stack architecture with a Next.js frontend and Express.js backend, communicating via REST API.
 
```
┌─────────────┐         ┌─────────────┐
│   Next.js    │◄────────►│   Express   │
│  Frontend    │  HTTP/HTTPS │  Backend    │
└─────────────┘         └─────────────┘
                              │
                              ├─────────────┐
                              │   MongoDB   │
                              │  Database   │
                              └─────────────┘
                              │
                              ├─────────────┐
                              │    Redis    │
                              │   Cache     │
                              └─────────────┘
```
 
## Authentication Flow
 
1. **Registration**
   - User submits email, password, and name to `/api/auth/register`
   - Password is hashed using bcrypt
   - User is created in MongoDB
   - JWT token is generated and returned
 
2. **Login**
   - User submits email and password to `/api/auth/login`
   - Password is verified against hash
   - JWT token is generated and returned
   - Token is stored in HTTP-only cookie
 
3. **Protected Routes**
   - Next.js middleware checks for auth_token cookie
   - If missing, redirect to login page
   - Backend validates JWT on protected endpoints
   - User ID is extracted from token and added to request context
 
## Request Flow
 
1. **Frontend Request**
   - Component calls API service function
   - Axios sends request with Authorization header
   - AbortController can cancel pending requests
 
2. **Backend Processing**
   - Request ID middleware assigns unique ID
   - Rate limiter checks request rate
   - Auth middleware validates JWT
   - Validation middleware validates request body
   - Controller processes request
   - Service layer executes business logic
   - Repository layer performs database operations
 
3. **Response**
   - Response is formatted using standardized helpers
   - Error middleware handles any errors
   - Response is logged with request ID
 
## Database Layer
 
### Models
- **User**: email, password (hashed), name, timestamps
- **Document**: documentId, userId, content (Lexical JSON), version, isDeleted, timestamps
 
### Repository Pattern
- Separates data access logic from business logic
- Provides CRUD operations for each entity
- Supports optional MongoDB sessions for transactions
- Returns typed entities
 
### Caching Strategy
- Redis caches document data with 60-second TTL
- Cache is invalidated on document updates
- Cache key format: `doc:{documentId}`
 
## Service Layer
 
### Document Service
- `saveDocumentService`: Creates or updates documents with version checking
- `getDocumentService`: Retrieves document with ownership verification
- `deleteDocumentService`: Soft deletes document with ownership verification
- `listDocumentsService`: Lists all documents for a user
 
### Auth Service
- `registerService`: Creates new user with password hashing
- `loginService`: Authenticates user and returns token
 
## Editor Architecture
 
### Lexical Plugins
- **RichTextPlugin**: Core rich text editing
- **HistoryPlugin**: Undo/redo functionality
- **ToolbarPlugin**: Format detection
- **MathPlugin**: LaTeX math equation support
- **TablePlugin**: Table insertion and editing
- **PersistencePlugin**: Autosave with debouncing and AbortController
- **KeyboardShortcutsPlugin**: Keyboard shortcuts (Ctrl+B, Ctrl+I, Ctrl+U, Ctrl+S)
 
### State Management
- Zustand store manages:
  - documentId
  - version (for conflict detection)
 
### Autosave Flow
1. User types in editor
2. Lexical fires update event
3. PersistencePlugin debounces save (1 second)
4. AbortController cancels previous pending save
5. New save request is sent
6. Version is checked for conflicts
7. Document is saved or conflict is reported
 
## Sharing Flow
 
Currently not implemented. Future implementation would include:
- Share model with permissions (read, write, admin)
- Share service for permission management
- Share controller for API endpoints
- Sharing UI with user search and permission selector
 
## Error Handling
 
### Custom Error Classes
- `AppError`: Base error class
- `BadRequestError`: 400 status
- `UnauthorizedError`: 401 status
- `ForbiddenError`: 403 status
- `NotFoundError`: 404 status
- `ConflictError`: 409 status
- `ValidationError`: 400 status
 
### Error Middleware
- Catches all errors
- Maps error types to HTTP status codes
- Handles Zod validation errors
- Handles Mongoose validation errors
- Handles JWT errors
- Logs errors with request context
- Returns standardized error responses
 
## Security
 
### Authentication
- JWT tokens with 7-day expiration
- Passwords hashed with bcrypt (10 rounds)
- HTTP-only cookies for token storage
- Route protection via middleware
 
### API Security
- Rate limiting (60 requests per minute per IP)
- Request ID for traceability
- CORS configuration
- Input validation with Zod
- SQL injection prevention (MongoDB sanitization)
- XSS prevention (Lexical's built-in sanitization)
 
## Performance
 
### Caching
- Redis caching for frequently accessed documents
- 60-second TTL for cached data
- Cache invalidation on updates
 
### Database Optimization
- Indexes on documentId and userId
- Soft delete pattern
- Connection pooling via Mongoose
 
### Frontend Optimization
- Debounced autosave (1 second)
- AbortController for request cancellation
- React components use hooks efficiently
 