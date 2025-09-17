import '../css/Notificator.css';
import { useAuth } from '../Data/AuthContext';
import { API_NOTI_URL, API_FRIEND_URL, API_SECRET_URL } from '../Data/API';
import { useEffect, useState, useRef } from 'react';
import { FaBell, FaUserPlus, FaCheck, FaEnvelope, FaThumbsUp, FaComment, FaStar, FaCheckCircle } from 'react-icons/fa';
import { messaging, onMessage } from '../Data/Firebase';

const timeAgo = (ms) => {
    const sec = Math.floor(ms / 1000);
    const min = Math.floor(sec / 60);
    const hr = Math.floor(min / 60);
    const day = Math.floor(hr / 24);
    const mo = Math.floor(day / 30);
    const yr = Math.floor(day / 365);

    if (yr > 0) return `${yr} year${yr > 1 ? 's' : ''} ago`;
    if (mo > 0) return `${mo} month${mo > 1 ? 's' : ''} ago`;
    if (day > 0) return `${day} day${day > 1 ? 's' : ''} ago`;
    if (hr > 0) return `${hr} hour${hr > 1 ? 's' : ''} ago`;
    if (min > 0) return `${min} minute${min > 1 ? 's' : ''} ago`;
    return `${sec} second${sec > 1 ? 's' : ''} ago`;
};

const Notificator = () => {
    const { token, user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [hasUnread, setHasUnread] = useState(false);
    const dropdownRef = useRef(null);

    const fetchNotifications = () => {
        if (token) {
            fetch(`${API_NOTI_URL}/get-notifications`, {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(res => res.json())
                .then(data => {
                    const sorted = Array.isArray(data.data) ? data.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) : [];
                    setNotifications(sorted);
                    console.log(sorted)

                    // Check if there are unread notifications
                    const hasUnreadNotifications = sorted.some(noti => !noti.isRead);
                    setHasUnread(hasUnreadNotifications);
                })
                .catch(err => console.error('Fetch error:', err));
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, [token]);

    useEffect(() => {
        onMessage(messaging, (payload) => {
            fetchNotifications();
        });
    }, [token]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };

        if (showDropdown) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showDropdown]);

    const handleDropdownToggle = (e) => {
        e.preventDefault();
        setShowDropdown(!showDropdown);

        // Mark notifications as read when dropdown is opened
        if (!showDropdown && hasUnread) {
            // markNotificationsAsRead();
        }
    };

    // const markNotificationsAsRead = () => {
    //     if (token) {
    //         fetch(`${API_NOTI_URL}/mark-as-read`, {
    //             method: 'POST',
    //             headers: { 'Authorization': `Bearer ${token}` }
    //         })
    //             .then(() => {
    //                 setHasUnread(false);
    //             })
    //             .catch(err => console.error('Mark as read error:', err));
    //     }
    // };

    const handleAcceptFriend = (friendId) => {
        fetch(`${API_FRIEND_URL}/accept?friendId=${friendId}`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(() => fetchNotifications())
            .catch(err => console.error('Accept friend error:', err));
    };

    const handleRejectFriend = (friendId) => {
        fetch(`${API_FRIEND_URL}/reject?friendId=${friendId}`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(() => fetchNotifications())
            .catch(err => console.error('Reject friend error:', err));
    };

    const handleAcceptMatch = (matchId) => {
        fetch(`${API_SECRET_URL}/accept/${matchId}`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(() => fetchNotifications())
            .catch(err => console.error('Accept match error:', err));
    };

    const handleRejectMatch = (matchId) => {
        fetch(`${API_SECRET_URL}/reject/${matchId}`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(() => fetchNotifications())
            .catch(err => console.error('Reject match error:', err));
    };

    const getIcon = (type) => {
        switch (type) {
            case 'FRIEND_REQUEST': return <FaUserPlus />;
            case 'FRIEND_REQUEST_ACCEPTED': return <FaCheck />;
            case 'MESSAGE_RECEIVED': return <FaEnvelope />;
            case 'POST_LIKED': return <FaThumbsUp />;
            case 'COMMENT_RECEIVED': return <FaComment />;
            case 'POST_REVIEWED': return <FaStar />;
            case 'POST_APPROVED': return <FaCheckCircle />;
            case 'MATCH_SECRET_BIO_REQUEST': return <FaUserPlus />;
            case 'MATCH_SECRET_BIO_ACCEPTED': return <FaCheck />;
            default: return null;
        }
    };

    return (
        <>
            <a className="mesg-notif" href="#" onClick={handleDropdownToggle}>
                <FaBell />
                {hasUnread && <span className="notification-dot"></span>}
            </a>
            {showDropdown && (
                <div className="notification-dropdown" ref={dropdownRef}>
                    <div className="notification-header">Notifications</div>
                    <ul>
                        {notifications.slice(0, 6).map(noti => (
                            <li key={noti.id} className={noti.type.toLowerCase()}>
                                <img src={noti.senderAvatar} alt={noti.senderName} />
                                <div className="notification-content">
                                    <div className="notification-message">
                                        {getIcon(noti.type)}
                                        <span>{noti.message}</span>
                                    </div>
                                    <div className="notification-time">
                                        {timeAgo(Date.now() - new Date(noti.createdAt).getTime())}
                                    </div>
                                    {noti.type === 'FRIEND_REQUEST' && (
                                        <div className="notification-actions">
                                            <button className="no-accept-btn" onClick={() => handleAcceptFriend(noti.senderId)}>Accept</button>
                                            <button className="no-decline-btn" onClick={() => handleRejectFriend(noti.senderId)}>Decline</button>
                                        </div>
                                    )}
                                    {noti.type === 'MATCH_SECRET_BIO_REQUEST' && (
                                        <div className="notification-actions">
                                            <button className="no-accept-btn" onClick={() => handleAcceptMatch(noti.senderId)}>Accept</button>
                                            <button className="no-decline-btn" onClick={() => handleRejectMatch(noti.senderId)}>Decline</button>
                                        </div>
                                    )}
                                    {noti.type === 'MESSAGE_RECEIVED' &&
                                        <a href={`/chat/${noti.senderId}`} className="view-link">View Message</a>
                                    }
                                    {['POST_LIKED', 'COMMENT_RECEIVED', 'POST_REVIEWED', 'POST_APPROVED'].includes(noti.type) && noti.postId > 0 &&
                                        <a href={`/post/${noti.postId}`} className="view-link">View Post</a>
                                    }
                                </div>
                            </li>
                        ))}
                        {notifications.length === 0 && (
                            <li className="empty-notification">
                                <div>No notifications</div>
                            </li>
                        )}
                    </ul>
                    <div className="an-notification-footer">
                        <a href="/allNotifications" className="an-show-all">Show all notifications</a>
                    </div>
                </div>
            )}
        </>
    );
};

export default Notificator;