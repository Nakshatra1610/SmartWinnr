import { io } from 'socket.io-client';

class SocketService {
    constructor() {
        this.socket = null;
    }

    connect(token) {
        if (this.socket?.connected) {
            return this.socket;
        }

        this.socket = io('http://localhost:5000', {
            auth: {
                token
            },
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5
        });

        this.socket.on('connect', () => {
            console.log('Socket connected:', this.socket.id);
        });

        this.socket.on('disconnect', () => {
            console.log('Socket disconnected');
        });

        this.socket.on('connect_error', (error) => {
            console.error('Socket connection error:', error);
        });

        return this.socket;
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }

    // Room events
    joinRoom(roomId) {
        this.socket?.emit('room:join', roomId);
    }

    leaveRoom(roomId) {
        this.socket?.emit('room:leave', roomId);
    }

    // Message events
    sendMessage(data) {
        this.socket?.emit('message:send', data);
    }

    sendPrivateMessage(data) {
        this.socket?.emit('message:private', data);
    }

    // Typing events
    startTyping(roomId) {
        this.socket?.emit('typing:start', roomId);
    }

    stopTyping(roomId) {
        this.socket?.emit('typing:stop', roomId);
    }

    // Event listeners
    on(event, callback) {
        this.socket?.on(event, callback);
    }

    off(event, callback) {
        this.socket?.off(event, callback);
    }

    getSocket() {
        return this.socket;
    }
}

const socketService = new SocketService();
export default socketService;
