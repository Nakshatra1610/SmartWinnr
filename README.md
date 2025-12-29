# Real-Time Chat Application

A production-ready real-time chat application built with the MERN stack (MongoDB, Express.js, React, Node.js) featuring WebSocket support, authentication, chat rooms, private messaging, and media sharing.

## Features

✨ **Core Features**
- Real-time messaging with WebSocket (Socket.io)
- User authentication with JWT
- Public and private chat rooms
- One-on-one private conversations
- File and image sharing
- Persistent message history
- Typing indicators
- Online user status
- Responsive design for all devices

## Tech Stack

**Backend:**
- Node.js & Express.js
- MongoDB Atlas (Cloud Database)
- Socket.io (WebSocket)
- JWT Authentication
- Multer (File uploads)
- Bcrypt (Password hashing)

**Frontend:**
- React 18
- React Router v6
- Socket.io Client
- Axios (HTTP client)
- React Icons
- Date-fns (Date formatting)
- Vite (Build tool)

## Prerequisites

Before running this application, make sure you have:

- Node.js (v16 or higher)
- npm or yarn
- MongoDB Atlas account (free tier works)

## Installation

### 1. Clone the repository

```bash
cd "c:\Desktop\SmartWinnr Task"
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```env
PORT=5000
NODE_ENV=development

# MongoDB Atlas Connection
# Get your connection string from MongoDB Atlas
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/chatapp?retryWrites=true&w=majority

# JWT Secret (use a strong random string)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Client URL
CLIENT_URL=http://localhost:5173
```

**To get your MongoDB Atlas connection string:**
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Click "Connect" → "Connect your application"
4. Copy the connection string
5. Replace `<username>` and `<password>` with your database credentials

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

## Running the Application

### Start Backend Server

```bash
cd backend
npm start
```

The backend server will run on `http://localhost:5000`

### Start Frontend Development Server

```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:5173`

## Usage

1. **Register an Account**
   - Navigate to `http://localhost:5173/register`
   - Create a new account with username, email, and password

2. **Login**
   - Use your credentials to log in
   - You'll be redirected to the chat dashboard

3. **Create a Room**
   - Click "Create Room" button
   - Enter room name and description
   - Choose public or private visibility

4. **Start Chatting**
   - Select a room from the sidebar
   - Type your message and press Enter or click Send
   - Upload files using the paperclip icon

5. **Real-time Features**
   - See who's online
   - View typing indicators
   - Receive messages instantly

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Rooms
- `GET /api/rooms` - Get all accessible rooms
- `POST /api/rooms` - Create new room
- `GET /api/rooms/:id` - Get room details
- `POST /api/rooms/:id/join` - Join a room
- `DELETE /api/rooms/:id` - Delete room

### Messages
- `GET /api/messages/:roomId` - Get room messages
- `POST /api/messages/upload` - Upload file

## WebSocket Events

### Client → Server
- `room:join` - Join a room
- `room:leave` - Leave a room
- `message:send` - Send a message
- `typing:start` - Start typing
- `typing:stop` - Stop typing

### Server → Client
- `message:received` - New message received
- `user:online` - User came online
- `user:offline` - User went offline
- `user:typing` - User is typing
- `user:stopped-typing` - User stopped typing

## Project Structure

```
chatapp/
├── backend/
│   ├── models/          # Mongoose models
│   ├── routes/          # API routes
│   ├── middleware/      # Authentication middleware
│   ├── socket/          # Socket.io handlers
│   ├── uploads/         # Uploaded files
│   ├── server.js        # Main server file
│   └── .env            # Environment variables
│
└── frontend/
    ├── src/
    │   ├── components/  # React components
    │   │   ├── Auth/   # Authentication components
    │   │   └── Chat/   # Chat components
    │   ├── context/    # React context providers
    │   ├── services/   # API and Socket services
    │   ├── App.jsx     # Main App component
    │   ├── main.jsx    # Entry point
    │   └── index.css   # Global styles
    └── index.html      # HTML template
```

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Protected API routes
- Input validation
- File type restrictions
- XSS protection

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

Feel free to submit issues and enhancement requests!

## License

ISC

## Author

Built with ❤️ using the MERN stack
