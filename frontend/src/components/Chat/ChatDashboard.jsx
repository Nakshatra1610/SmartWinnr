import { useEffect, useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import Sidebar from './Sidebar';
import ChatWindow from './ChatWindow';
import CreateRoomModal from './CreateRoomModal';
import './Chat.css';

const ChatDashboard = () => {
    const { fetchRooms, activeRoom } = useChat();
    const { user } = useAuth();
    const [showCreateModal, setShowCreateModal] = useState(false);

    useEffect(() => {
        fetchRooms();
    }, [fetchRooms]);

    return (
        <div className="chat-dashboard">
            <Sidebar onCreateRoom={() => setShowCreateModal(true)} />

            <div className="chat-main">
                {activeRoom ? (
                    <ChatWindow />
                ) : (
                    <div className="chat-empty">
                        <div className="empty-state">
                            <div className="empty-icon">💬</div>
                            <h3>Welcome, {user?.username}!</h3>
                            <p className="text-secondary">
                                Select a room from the sidebar or create a new one to start chatting
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {showCreateModal && (
                <CreateRoomModal onClose={() => setShowCreateModal(false)} />
            )}
        </div>
    );
};

export default ChatDashboard;
