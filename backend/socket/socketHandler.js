import Message from '../models/Message.js';
import Room from '../models/Room.js';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';

// Store online users
const onlineUsers = new Map(); // userId -> socketId
const userSockets = new Map(); // socketId -> userId

export const initializeSocket = (io) => {
    // Socket.io middleware for authentication
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth.token;

            if (!token) {
                return next(new Error('Authentication error'));
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id);

            if (!user) {
                return next(new Error('User not found'));
            }

            socket.userId = user._id.toString();
            socket.username = user.username;
            socket.avatar = user.avatar;

            next();
        } catch (error) {
            next(new Error('Authentication error'));
        }
    });

    io.on('connection', (socket) => {
        console.log(`User connected: ${socket.username} (${socket.id})`);

        // Add user to online users
        onlineUsers.set(socket.userId, socket.id);
        userSockets.set(socket.id, socket.userId);

        // Notify all users about online status
        io.emit('user:online', {
            userId: socket.userId,
            username: socket.username,
            avatar: socket.avatar
        });

        // Send list of online users to the newly connected user
        const onlineUsersList = Array.from(onlineUsers.keys());
        socket.emit('users:online', onlineUsersList);

        // Join room
        socket.on('room:join', async (roomId) => {
            try {
                const room = await Room.findById(roomId);

                if (!room) {
                    socket.emit('error', { message: 'Room not found' });
                    return;
                }

                // Check access for private rooms
                if (room.isPrivate && !room.participants.some(p => p.toString() === socket.userId)) {
                    socket.emit('error', { message: 'Access denied' });
                    return;
                }

                socket.join(roomId);
                console.log(`${socket.username} joined room: ${roomId}`);

                // Notify room members
                socket.to(roomId).emit('user:joined', {
                    userId: socket.userId,
                    username: socket.username,
                    avatar: socket.avatar,
                    roomId
                });
            } catch (error) {
                console.error('Join room error:', error);
                socket.emit('error', { message: 'Failed to join room' });
            }
        });

        // Leave room
        socket.on('room:leave', (roomId) => {
            socket.leave(roomId);
            console.log(`${socket.username} left room: ${roomId}`);

            socket.to(roomId).emit('user:left', {
                userId: socket.userId,
                username: socket.username,
                roomId
            });
        });

        // Send message
        socket.on('message:send', async (data) => {
            try {
                const { roomId, content, messageType, fileUrl, fileName, fileSize } = data;

                // Create message in database
                const message = await Message.create({
                    room: roomId,
                    sender: socket.userId,
                    content: content || '',
                    messageType: messageType || 'text',
                    fileUrl: fileUrl || '',
                    fileName: fileName || '',
                    fileSize: fileSize || 0
                });

                // Populate sender info
                await message.populate('sender', 'username avatar');

                // Broadcast message to room
                io.to(roomId).emit('message:received', message);

                console.log(`Message sent in room ${roomId} by ${socket.username}`);
            } catch (error) {
                console.error('Send message error:', error);
                socket.emit('error', { message: 'Failed to send message' });
            }
        });

        // Typing indicator
        socket.on('typing:start', (roomId) => {
            socket.to(roomId).emit('user:typing', {
                userId: socket.userId,
                username: socket.username,
                roomId
            });
        });

        socket.on('typing:stop', (roomId) => {
            socket.to(roomId).emit('user:stopped-typing', {
                userId: socket.userId,
                roomId
            });
        });

        // Private message
        socket.on('message:private', async (data) => {
            try {
                const { recipientId, content } = data;

                // Find or create private room between users
                let room = await Room.findOne({
                    isPrivate: true,
                    participants: { $all: [socket.userId, recipientId], $size: 2 }
                });

                if (!room) {
                    // Create new private room
                    const recipient = await User.findById(recipientId);
                    room = await Room.create({
                        name: `${socket.username} & ${recipient.username}`,
                        isPrivate: true,
                        participants: [socket.userId, recipientId],
                        createdBy: socket.userId
                    });
                }

                // Create message
                const message = await Message.create({
                    room: room._id,
                    sender: socket.userId,
                    content,
                    messageType: 'text'
                });

                await message.populate('sender', 'username avatar');

                // Send to recipient if online
                const recipientSocketId = onlineUsers.get(recipientId);
                if (recipientSocketId) {
                    io.to(recipientSocketId).emit('message:private-received', {
                        message,
                        roomId: room._id
                    });
                }

                // Send confirmation to sender
                socket.emit('message:private-sent', {
                    message,
                    roomId: room._id
                });
            } catch (error) {
                console.error('Private message error:', error);
                socket.emit('error', { message: 'Failed to send private message' });
            }
        });

        // Handle disconnect
        socket.on('disconnect', () => {
            console.log(`User disconnected: ${socket.username} (${socket.id})`);

            // Remove from online users
            onlineUsers.delete(socket.userId);
            userSockets.delete(socket.id);

            // Notify all users
            io.emit('user:offline', {
                userId: socket.userId,
                username: socket.username
            });
        });
    });

    return io;
};
