import { format } from 'date-fns';
import { FiFile, FiDownload } from 'react-icons/fi';

const MessageItem = ({ message, isOwn }) => {
    const { sender, content, messageType, fileUrl, fileName, createdAt } = message;

    const formatTime = (date) => {
        return format(new Date(date), 'HH:mm');
    };

    const renderMessageContent = () => {
        switch (messageType) {
            case 'image':
                return (
                    <div className="message-image">
                        <img src={fileUrl} alt={fileName} />
                        {content && <p className="message-caption">{content}</p>}
                    </div>
                );

            case 'file':
                return (
                    <div className="message-file">
                        <div className="file-icon">
                            <FiFile size={24} />
                        </div>
                        <div className="file-info">
                            <div className="file-name">{fileName}</div>
                            <a
                                href={fileUrl}
                                download={fileName}
                                className="file-download"
                            >
                                <FiDownload size={16} />
                                Download
                            </a>
                        </div>
                    </div>
                );

            default:
                return <p className="message-text">{content}</p>;
        }
    };

    return (
        <div className={`message-item ${isOwn ? 'own' : ''}`}>
            {!isOwn && (
                <div className="message-avatar">
                    {sender.username?.charAt(0).toUpperCase()}
                </div>
            )}

            <div className="message-content">
                {!isOwn && (
                    <div className="message-sender">{sender.username}</div>
                )}

                <div className="message-bubble">
                    {renderMessageContent()}
                    <div className="message-time">{formatTime(createdAt)}</div>
                </div>
            </div>
        </div>
    );
};

export default MessageItem;
