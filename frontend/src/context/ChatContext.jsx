import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { roomsAPI, messagesAPI } from '../services/api';
import socketService from '../services/socket';
import { useAuth } from './AuthContext';

const ChatContext = createContext(null);

export const useChat = () => {
    const context = useContext(ChatContext);
    if (!context) {
        throw new Error('useChat must be used within ChatProvider');
    }
    return context;
};

export const ChatProvider = ({ children }) => {
    const { user, token } = useAuth();
    const [rooms, setRooms] = useState([]);
    const [activeRoom, setActiveRoom] = useState(null);
    const [messages, setMessages] = useState([]);
    const [onlineUsers, setOnlineUsers] = useState([]);
    const [typingUsers, setTypingUsers] = useState({});
    const [loading, setLoading] = useState(false);

    // Initialize socket connection
    useEffect(() => {
        if (token && user) {
            const socket = socketService.connect(token);

            // Listen for online users
            socket.on('users:online', (users) => {
                setOnlineUsers(users);
            });

            socket.on('user:online', (userData) => {
                setOnlineUsers(prev => [...new Set([...prev, userData.userId])]);
            });

            socket.on('user:offline', (userData) => {
                setOnlineUsers(prev => prev.filter(id => id !== userData.userId));
            });

            // Listen for new messages
            socket.on('message:received', (message) => {
                setMessages(prev => [...prev, message]);
            });

            // Listen for typing indicators
            socket.on('user:typing', ({ userId, username, roomId }) => {
                setTypingUsers(prev => ({
                    ...prev,
                    [roomId]: { userId, username }
                }));
            });

            socket.on('user:stopped-typing', ({ userId, roomId }) => {
                setTypingUsers(prev => {
                    const updated = { ...prev };
                    delete updated[roomId];
                    return updated;
                });
            });

            return () => {
                socketService.disconnect();
            };
        }
    }, [token, user]);

    // Fetch rooms
    const fetchRooms = useCallback(async () => {
        try {
            const response = await roomsAPI.getRooms();
            setRooms(response.data.rooms);
        } catch (error) {
            console.error('Failed to fetch rooms:', error);
        }
    }, []);

    // Fetch messages for a room
    const fetchMessages = useCallback(async (roomId) => {
        try {
            setLoading(true);
            const response = await messagesAPI.getMessages(roomId);
            setMessages(response.data.messages);
        } catch (error) {
            console.error('Failed to fetch messages:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    // Join a room
    const joinRoom = useCallback(async (room) => {
        setActiveRoom(room);
        socketService.joinRoom(room._id);
        await fetchMessages(room._id);
    }, [fetchMessages]);

    // Leave current room
    const leaveRoom = useCallback(() => {
        if (activeRoom) {
            socketService.leaveRoom(activeRoom._id);
            setActiveRoom(null);
            setMessages([]);
        }
    }, [activeRoom]);

    // Send a message
    const sendMessage = useCallback((content, messageType = 'text', fileData = {}) => {
        if (!activeRoom) return;

        const messageData = {
            roomId: activeRoom._id,
            content,
            messageType,
            ...fileData
        };

        socketService.sendMessage(messageData);
    }, [activeRoom]);

    // Create a new room
    const createRoom = useCallback(async (roomData) => {
        try {
            const response = await roomsAPI.createRoom(roomData);
            setRooms(prev => [response.data.room, ...prev]);
            return { success: true, room: response.data.room };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to create room'
            };
        }
    }, []);

    // Upload file
    const uploadFile = useCallback(async (file) => {
        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await messagesAPI.uploadFile(formData);
            return { success: true, file: response.data.file };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to upload file'
            };
        }
    }, []);

    // Start typing indicator
    const startTyping = useCallback(() => {
        if (activeRoom) {
            socketService.startTyping(activeRoom._id);
        }
    }, [activeRoom]);

    // Stop typing indicator
    const stopTyping = useCallback(() => {
        if (activeRoom) {
            socketService.stopTyping(activeRoom._id);
        }
    }, [activeRoom]);

    const value = {
        rooms,
        activeRoom,
        messages,
        onlineUsers,
        typingUsers,
        loading,
        fetchRooms,
        joinRoom,
        leaveRoom,
        sendMessage,
        createRoom,
        uploadFile,
        startTyping,
        stopTyping
    };

    return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};
