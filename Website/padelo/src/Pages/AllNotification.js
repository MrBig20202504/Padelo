import React, { useState, useEffect } from 'react';
import {
    FaBell,
    FaUserPlus,
    FaCheck,
    FaEnvelope,
    FaThumbsUp,
    FaComment,
    FaStar,
    FaCheckCircle,
    FaSearch,
    FaFilter,
    FaChevronLeft,
    FaChevronRight
} from 'react-icons/fa';
import { useAuth } from '../Data/AuthContext';
import { API_NOTI_URL, API_FRIEND_URL, API_SECRET_URL } from '../Data/API';
import '../css/ShowAllNoti.css';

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

const ShowAllNotifications = () => {
    const { token, user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [filteredNotifications, setFilteredNotifications] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedFilter, setSelectedFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [showFilters, setShowFilters] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const notificationsPerPage = 10;

    const filterOptions = [
        { value: 'all', label: 'All Notifications' },
        { value: 'unread', label: 'Unread' },
        { value: 'FRIEND_REQUEST', label: 'Friend Requests' },
        { value: 'MESSAGE_RECEIVED', label: 'Messages' },
        { value: 'POST_LIKED', label: 'Likes' },
        { value: 'COMMENT_RECEIVED', label: 'Comments' },
        { value: 'POST_APPROVED', label: 'Approvals' },
        { value: 'POST_REVIEWED', label: 'Reviews' },
        { value: 'MATCH_SECRET_BIO_REQUEST', label: 'Secret Bio Requests' },
        { value: 'MATCH_SECRET_BIO_ACCEPTED', label: 'Secret Bio Acceptances' }
    ];

    const fetchNotifications = () => {
        if (token) {
            setLoading(true);
            setError(null);
            fetch(`${API_NOTI_URL}/get-notifications`, {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(res => res.json())
                .then(data => {
                    const sorted = Array.isArray(data.data) ? data.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) : [];
                    setNotifications(sorted);
                    setLoading(false);
                })
                .catch(err => {
                    console.error('Fetch error:', err);
                    setError('Failed to load notifications');
                    setLoading(false);
                });
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, [token]);

    useEffect(() => {
        let filtered = notifications;

        if (searchTerm) {
            filtered = filtered.filter(notification =>
                notification.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
                notification.senderName.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (selectedFilter !== 'all') {
            if (selectedFilter === 'unread') {
                filtered = filtered.filter(notification => !notification.isRead);
            } else {
                filtered = filtered.filter(notification => notification.type === selectedFilter);
            }
        }

        setFilteredNotifications(filtered);
        setCurrentPage(1);
    }, [searchTerm, selectedFilter, notifications]);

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
            default: return <FaBell />;
        }
    };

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

    const markAsRead = (notificationId) => {
        setNotifications(prev =>
            prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
        );
    };

    const markAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    };

    const totalPages = Math.ceil(filteredNotifications.length / notificationsPerPage);
    const startIndex = (currentPage - 1) * notificationsPerPage;
    const endIndex = startIndex + notificationsPerPage;
    const currentNotifications = filteredNotifications.slice(startIndex, endIndex);

    const goToPage = (page) => {
        setCurrentPage(Math.max(1, Math.min(totalPages, page)));
    };

    return (
        <div className='gap'>
            <div className="an-notification-container">
                {loading && (
                    <div className="an-loading-state">
                        <FaBell className="an-loading-icon" />
                        <div>Loading notifications...</div>
                    </div>
                )}

                {error && (
                    <div className="an-error-state">
                        <div className="an-error-message">{error}</div>
                        <button onClick={fetchNotifications} className="an-retry-button">Try Again</button>
                    </div>
                )}

                {!loading && !error && (
                    <>
                        <div className="an-header">
                            <div className="an-header-top">
                                <h1 className="an-header-title">
                                    <FaBell /> All Notifications
                                </h1>
                                <button onClick={markAllAsRead} className="an-mark-all-read">Mark All Read</button>
                            </div>

                            <div className="an-search-filter-controls">
                                <div className="an-search-bar">
                                    <FaSearch className="an-search-icon" />
                                    <input
                                        type="text"
                                        placeholder="Search notifications..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="an-search-input"
                                    />
                                </div>

                                <button onClick={() => setShowFilters(!showFilters)} className={`an-filter-button ${showFilters ? 'an-active' : ''}`}>
                                    <FaFilter /> Filter
                                </button>
                            </div>

                            {showFilters && (
                                <div className="an-filter-options">
                                    <div className="an-filter-buttons">
                                        {filterOptions.map(option => (
                                            <button
                                                key={option.value}
                                                onClick={() => setSelectedFilter(option.value)}
                                                className={`an-filter-option ${selectedFilter === option.value ? 'an-selected' : ''}`}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="an-notifications-list">
                            {currentNotifications.length === 0 ? (
                                <div className="an-no-notifications">
                                    <FaBell className="an-no-notifications-icon" />
                                    <div>No notifications found</div>
                                </div>
                            ) : (
                                <ul className="an-notification-ul">
                                    {currentNotifications.map((notification, index) => (
                                        <li
                                            key={notification.id}
                                            onClick={() => !notification.isRead && markAsRead(notification.id)}
                                            className={`an-notification-item ${!notification.isRead ? 'an-unread' : ''}`}
                                            style={{ borderBottom: index < currentNotifications.length - 1 ? '1px solid #f1f3f4' : 'none' }}
                                        >
                                            {!notification.isRead && <div className="an-unread-dot" />}

                                            <img
                                                src={notification.senderAvatar || '/default-avatar.png'}
                                                alt={notification.senderName}
                                                className="an-sender-avatar"
                                                onError={(e) => { e.target.src = '/default-avatar.png'; }}
                                            />

                                            <div className="an-notification-content">
                                                <div className="an-notification-message">
                                                    <span className={`an-notification-icon ${notification.type.toLowerCase()}`}>
                                                        {getIcon(notification.type)}
                                                    </span>
                                                    <span>{notification.message}</span>
                                                </div>

                                                <div className="an-notification-time">
                                                    {timeAgo(Date.now() - new Date(notification.createdAt).getTime())}
                                                </div>

                                                <div className="an-action-buttons">
                                                    {notification.type === 'FRIEND_REQUEST' && (
                                                        <>
                                                            <button onClick={(e) => { e.stopPropagation(); handleAcceptFriend(notification.senderId); }} className="an-accept-button">Accept</button>
                                                            <button onClick={(e) => { e.stopPropagation(); handleRejectFriend(notification.senderId); }} className="an-decline-button">Decline</button>
                                                        </>
                                                    )}

                                                    {notification.type === 'MATCH_SECRET_BIO_REQUEST' && (
                                                        <>
                                                            <button onClick={(e) => { e.stopPropagation(); handleAcceptMatch(notification.senderId); }} className="an-accept-button">Accept</button>
                                                            <button onClick={(e) => { e.stopPropagation(); handleRejectMatch(notification.senderId); }} className="an-decline-button">Decline</button>
                                                        </>
                                                    )}

                                                    {notification.type === 'MESSAGE_RECEIVED' && (
                                                        <a href={`/chat/${notification.senderId}`} onClick={(e) => e.stopPropagation()} className="an-view-message">View Message</a>
                                                    )}

                                                    {['POST_LIKED', 'COMMENT_RECEIVED', 'POST_REVIEWED', 'POST_APPROVED'].includes(notification.type) && notification.postId > 0 && (
                                                        <a href={`/post/${notification.postId}`} onClick={(e) => e.stopPropagation()} className="an-view-post">View Post</a>
                                                    )}
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        {totalPages > 1 && (
                            <div className="an-pagination">
                                <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1} className="an-pagination-button an-prev">
                                    <FaChevronLeft /> Previous
                                </button>

                                <div className="an-page-numbers">
                                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                        let pageNum;
                                        if (totalPages <= 5) {
                                            pageNum = i + 1;
                                        } else if (currentPage <= 3) {
                                            pageNum = i + 1;
                                        } else if (currentPage >= totalPages - 2) {
                                            pageNum = totalPages - 4 + i;
                                        } else {
                                            pageNum = currentPage - 2 + i;
                                        }
                                        return (
                                            <button
                                                key={pageNum}
                                                onClick={() => goToPage(pageNum)}
                                                className={`an-page-number ${currentPage === pageNum ? 'an-active' : ''}`}
                                            >
                                                {pageNum}
                                            </button>
                                        );
                                    })}
                                </div>

                                <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages} className="an-pagination-button an-next">
                                    Next <FaChevronRight />
                                </button>
                            </div>
                        )}

                        <div className="an-results-info">
                            Showing {startIndex + 1}-{Math.min(endIndex, filteredNotifications.length)} of {filteredNotifications.length} notifications
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default ShowAllNotifications;