import { useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { FiX } from 'react-icons/fi';

const CreateRoomModal = ({ onClose }) => {
    const { createRoom } = useChat();
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        isPrivate: false
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name.trim()) {
            setError('Room name is required');
            return;
        }

        setLoading(true);
        const result = await createRoom(formData);

        if (result.success) {
            onClose();
        } else {
            setError(result.message);
        }

        setLoading(false);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content card-glass" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>Create New Room</h3>
                    <button className="btn btn-ghost btn-sm" onClick={onClose}>
                        <FiX size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="modal-form">
                    {error && (
                        <div className="alert alert-error">
                            {error}
                        </div>
                    )}

                    <div className="input-group">
                        <label htmlFor="name" className="input-label">Room Name *</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            className="input-field"
                            placeholder="Enter room name"
                            value={formData.name}
                            onChange={handleChange}
                            maxLength={50}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="description" className="input-label">Description</label>
                        <textarea
                            id="description"
                            name="description"
                            className="input-field"
                            placeholder="Enter room description (optional)"
                            value={formData.description}
                            onChange={handleChange}
                            maxLength={200}
                            rows={3}
                        />
                    </div>

                    <div className="checkbox-group">
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                name="isPrivate"
                                checked={formData.isPrivate}
                                onChange={handleChange}
                            />
                            <span>Make this room private</span>
                        </label>
                        <p className="text-muted text-xs">
                            Private rooms are only visible to invited members
                        </p>
                    </div>

                    <div className="modal-actions">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                        >
                            {loading ? 'Creating...' : 'Create Room'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateRoomModal;
