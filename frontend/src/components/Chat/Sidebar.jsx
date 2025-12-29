import { useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import { FiPlus, FiLogOut, FiSearch } from 'react-icons/fi';
import { HiUserGroup, HiLockClosed } from 'react-icons/hi';

const Sidebar = ({ onCreateRoom }) => {
    const { rooms, activeRoom, joinRoom, onlineUsers } = useChat();
    const { user, logout } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');

    const filteredRooms = rooms.filter(room =>
        room.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleRoomClick = (room) => {
        joinRoom(room);
    };

    const isUserOnline = (userId) => {
        return onlineUsers.includes(userId);
    };

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <div className="user-profile">
                    <div className="user-avatar">
                        {user?.username?.charAt(0).toUpperCase()}
                    </div>
                    <div className="user-info">
                        <h4>{user?.username}</h4>
                        <span className="user-status online">Online</span>
                    </div>
                </div>
                <button
                    className="btn btn-ghost btn-sm"
                    onClick={logout}
                    title="Logout"
                >
                    <FiLogOut size={18} />
                </button>
            </div>

            <div className="sidebar-search">
                <div className="search-input-wrapper">
                    <FiSearch className="search-icon" />
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search rooms..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            <div className="sidebar-actions">
                <button
                    className="btn btn-primary w-full"
                    onClick={onCreateRoom}
                >
                    <FiPlus size={18} />
                    Create Room
                </button>
            </div>

            <div className="rooms-list">
                <div className="rooms-header">
                    <h5>Rooms</h5>
                    <span className="room-count">{filteredRooms.length}</span>
                </div>

                {filteredRooms.length === 0 ? (
                    <div className="empty-rooms">
                        <p className="text-muted">No rooms found</p>
                    </div>
                ) : (
                    filteredRooms.map((room) => (
                        <div
                            key={room._id}
                            className={`room-item ${activeRoom?._id === room._id ? 'active' : ''}`}
                            onClick={() => handleRoomClick(room)}
                        >
                            <div className="room-icon">
                                {room.isPrivate ? (
                                    <HiLockClosed size={20} />
                                ) : (
                                    <HiUserGroup size={20} />
                                )}
                            </div>
                            <div className="room-details">
                                <div className="room-name">{room.name}</div>
                                {room.description && (
                                    <div className="room-description">{room.description}</div>
                                )}
                                <div className="room-meta">
                                    <span className="room-participants">
                                        {room.participants?.length || 0} members
                                    </span>
                                    {room.isPrivate && (
                                        <span className="room-badge">Private</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Sidebar;
