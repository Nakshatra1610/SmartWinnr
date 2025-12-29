import { useState, useEffect, useRef } from 'react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import { FiSend, FiPaperclip, FiX } from 'react-icons/fi';
import MessageItem from './MessageItem';

const ChatWindow = () => {
    const { activeRoom, messages, sendMessage, uploadFile, startTyping, stopTyping, typingUsers } = useChat();
    const { user } = useAuth();
    const [messageInput, setMessageInput] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const messagesEndRef = useRef(null);
    const typingTimeoutRef = useRef(null);
    const fileInputRef = useRef(null);

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleInputChange = (e) => {
        setMessageInput(e.target.value);

        // Typing indicator
        startTyping();

        // Clear previous timeout
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        // Stop typing after 2 seconds of inactivity
        typingTimeoutRef.current = setTimeout(() => {
            stopTyping();
        }, 2000);
    };

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
        }
    };

    const handleRemoveFile = () => {
        setSelectedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();

        if (!messageInput.trim() && !selectedFile) return;

        stopTyping();

        try {
            if (selectedFile) {
                // Upload file first
                setUploading(true);
                const result = await uploadFile(selectedFile);

                if (result.success) {
                    sendMessage(
                        messageInput.trim() || selectedFile.name,
                        result.file.messageType,
                        {
                            fileUrl: result.file.fileUrl,
                            fileName: result.file.fileName,
                            fileSize: result.file.fileSize
                        }
                    );
                }
                setUploading(false);
                handleRemoveFile();
            } else {
                // Send text message
                sendMessage(messageInput.trim());
            }

            setMessageInput('');
        } catch (error) {
            console.error('Failed to send message:', error);
            setUploading(false);
        }
    };

    const currentTypingUser = typingUsers[activeRoom?._id];
    const isTyping = currentTypingUser && currentTypingUser.userId !== user?.id;

    return (
        <div className="chat-window">
            <div className="chat-header">
                <div className="chat-header-info">
                    <h3>{activeRoom?.name}</h3>
                    {activeRoom?.description && (
                        <p className="text-secondary text-sm">{activeRoom.description}</p>
                    )}
                </div>
                <div className="chat-header-meta">
                    <span className="text-secondary text-sm">
                        {activeRoom?.participants?.length || 0} members
                    </span>
                </div>
            </div>

            <div className="messages-container">
                {messages.length === 0 ? (
                    <div className="empty-messages">
                        <p className="text-muted">No messages yet. Start the conversation!</p>
                    </div>
                ) : (
                    messages.map((message) => (
                        <MessageItem
                            key={message._id}
                            message={message}
                            isOwn={message.sender._id === user?.id}
                        />
                    ))
                )}

                {isTyping && (
                    <div className="typing-indicator">
                        <span className="text-secondary text-sm">
                            {currentTypingUser.username} is typing
                        </span>
                        <div className="typing-dots">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            <div className="chat-input-container">
                {selectedFile && (
                    <div className="selected-file">
                        <span className="file-name">{selectedFile.name}</span>
                        <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={handleRemoveFile}
                        >
                            <FiX size={16} />
                        </button>
                    </div>
                )}

                <form onSubmit={handleSendMessage} className="chat-input-form">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                        style={{ display: 'none' }}
                        accept="image/*,.pdf,.doc,.docx,.txt,.zip,.rar"
                    />

                    <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                    >
                        <FiPaperclip size={20} />
                    </button>

                    <input
                        type="text"
                        className="message-input"
                        placeholder="Type a message..."
                        value={messageInput}
                        onChange={handleInputChange}
                        disabled={uploading}
                    />

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={(!messageInput.trim() && !selectedFile) || uploading}
                    >
                        {uploading ? 'Uploading...' : <FiSend size={20} />}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatWindow;
