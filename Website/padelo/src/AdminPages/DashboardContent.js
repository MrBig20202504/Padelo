import React, { useState, useEffect } from 'react';
import { FiSearch, FiBell, FiClock, FiCalendar } from 'react-icons/fi';
import { useAuth } from '../Data/AuthContext';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';



const API_ADMIN_URL = "http://10.60.1.203:8080/data/admin";

const fetchData = async (url, token, method = 'GET') => {
    try {
        const response = await fetch(url, {
            method,
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        if (method !== 'GET') return;
        const result = await response.json();
        return result.data;
    } catch (error) {
        console.error('Fetch error:', error);
        throw error;
    }
};

const StatsCard = ({ title, value, icon: Icon }) => (
    <div className="ad-stats-card">
        <div className="ad-stats-content">
            <div className="ad-stats-icon">
                <Icon size={24} />
            </div>
            <div className="ad-stats-info">
                <h3 className="ad-stats-title">{title}</h3>
                <p className="ad-stats-value">{value}</p>
            </div>
        </div>
    </div>
);

const PostsTable = () => {
    const [posts, setPosts] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [postsPerPage] = useState(10);
    const ALL_POSTS = `${API_ADMIN_URL}/all-posts`;
    const { token } = useAuth();

    useEffect(() => {
        fetchData(ALL_POSTS, token).then(setPosts).catch(() => setPosts([]));
    }, [token, ALL_POSTS]);

    const sortedPosts = posts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // Pagination logic
    const indexOfLastPost = currentPage * postsPerPage;
    const indexOfFirstPost = indexOfLastPost - postsPerPage;
    const currentPosts = sortedPosts.slice(indexOfFirstPost, indexOfLastPost);
    const totalPages = Math.ceil(sortedPosts.length / postsPerPage);

    const approvePost = async (postId) => {
        await fetchData(`${API_ADMIN_URL}/post/${postId}/approve`, token, 'PUT');
        setPosts(posts.map(p => p.id === postId ? { ...p, approved: true } : p));
    };

    const rejectPost = async (postId) => {
        await fetchData(`${API_ADMIN_URL}/post/${postId}/reject`, token, 'PUT');
        setPosts(posts.filter(p => p.id !== postId));
    };

    const formatDate = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    };

    const truncateContent = (content, maxLength = 100) => {
        return content.length > maxLength ? content.substring(0, maxLength) + '...' : content;
    };

    return (
        <div className="ad-table-container">
            <div className="ad-table-header">
                <h3>All Posts ({posts.length})</h3>
                <div className="ad-table-actions">
                    <input
                        type="text"
                        placeholder="Search posts..."
                        className="ad-search-input"
                    />
                    <button className="ad-filter-btn">Filter</button>
                </div>
            </div>

            <div className="ad-table-wrapper">
                <table className="ad-posts-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Content</th>
                            <th>Author</th>
                            <th>Date/Time</th>
                            <th>Engagement</th>
                            <th>Images</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentPosts.map(post => (
                            <tr key={post.id} className={post.approved ? 'approved' : 'pending'}>
                                <td className="ad-post-id">#{post.id}</td>
                                <td className="ad-post-content">
                                    <div className="ad-content-preview">
                                        {truncateContent(post.content)}
                                    </div>
                                </td>
                                <td className="ad-post-author">User {post.userId}</td>
                                <td className="ad-post-datetime">
                                    <div className="ad-datetime-wrapper">
                                        <FiCalendar size={14} />
                                        <span>{formatDate(post.timestamp)}</span>
                                    </div>
                                </td>
                                <td className="ad-post-engagement">
                                    <div className="ad-engagement-stats">
                                        <span className="ad-likes">❤️ {post.likesCount}</span>
                                        <span className="ad-comments">💬 {post.commentsCount}</span>
                                    </div>
                                </td>
                                <td className="ad-post-images">
                                    {post.imageUrlList && post.imageUrlList.length > 0 ? (
                                        <div className="ad-image-preview">
                                            <img
                                                src={post.imageUrlList[0]}
                                                alt="Preview"
                                                className="ad-preview-image"
                                            />
                                            {post.imageUrlList.length > 1 && (
                                                <span className="ad-image-count">+{post.imageUrlList.length - 1}</span>
                                            )}
                                        </div>
                                    ) : (
                                        <span className="ad-no-image">No images</span>
                                    )}
                                </td>
                                <td className="ad-post-status">
                                    <span className={`ad-status-badge ${post.approved ? 'approved' : 'pending'}`}>
                                        {post.approved ? 'Approved' : 'Pending'}
                                    </span>
                                </td>
                                <td className="ad-post-actions">
                                    {!post.approved && (
                                        <div className="ad-action-buttons">
                                            <button
                                                className="ad-approve-btn"
                                                onClick={() => approvePost(post.id)}
                                            >
                                                ✓
                                            </button>
                                            <button
                                                className="ad-reject-btn"
                                                onClick={() => rejectPost(post.id)}
                                            >
                                                ✗
                                            </button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="ad-pagination">
                <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="ad-page-btn"
                >
                    Previous
                </button>

                <span className="ad-page-info">
                    Page {currentPage} of {totalPages}
                </span>

                <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="ad-page-btn"
                >
                    Next
                </button>
            </div>
        </div>
    );
};

const BarChartStats = ({ title, data }) => {
    const chartData = Object.entries(data).map(([name, value]) => ({ name, value }));

    return (
        <div className="ad-stats-panel">
            <h3>{title}</h3>
            <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#8884d8" />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

const DateTimeWidget = () => {
    const [currentDateTime, setCurrentDateTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentDateTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const formatDate = (date) => {
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatTime = (date) => {
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    return (
        <div className="ad-datetime-widget">
            <div className="ad-date-section">
                <FiCalendar className="ad-datetime-icon" />
                <span className="ad-date-text">{formatDate(currentDateTime)}</span>
            </div>
            <div className="ad-time-section">
                <FiClock className="ad-datetime-icon" />
                <span className="ad-time-text">{formatTime(currentDateTime)}</span>
            </div>
        </div>
    );
};

const DashboardContent = () => {
    const [totalUsers, setTotalUsers] = useState(0);
    const [activeUsers, setActiveUsers] = useState(0);
    const [inactiveUsers, setInactiveUsers] = useState(0);
    const [totalPosts, setTotalPosts] = useState(0);
    const [dailyStats, setDailyStats] = useState({});
    const [hourlyStats, setHourlyStats] = useState({});
    const { token } = useAuth();

    const TOTAL_USERS = `${API_ADMIN_URL}/total-users`;
    const TOTAL_ACTIVE_USERS = `${API_ADMIN_URL}/total-active-users`;
    const TOTAL_INACTIVE_USERS = `${API_ADMIN_URL}/total-inactive-users`;
    const POSTS_STATS_DAILY = `${API_ADMIN_URL}/posts/stats/daily`;
    const POSTS_STATS_HOURLY = `${API_ADMIN_URL}/posts/stats/hourly`;

    useEffect(() => {
        Promise.allSettled([
            fetchData(TOTAL_USERS, token).then(setTotalUsers),
            fetchData(TOTAL_ACTIVE_USERS, token).then(setActiveUsers),
            fetchData(TOTAL_INACTIVE_USERS, token).then(setInactiveUsers),
            fetchData(POSTS_STATS_DAILY, token).then(stats => {
                setDailyStats(stats);
                const total = Object.values(stats).reduce((sum, val) => sum + val, 0);
                setTotalPosts(total);
            }),
            fetchData(POSTS_STATS_HOURLY, token).then(setHourlyStats)
        ]);
    }, [token, TOTAL_USERS, TOTAL_ACTIVE_USERS, TOTAL_INACTIVE_USERS, POSTS_STATS_DAILY, POSTS_STATS_HOURLY]);

    return (
        <>
            <div className="ad-dashboard-header">
                <div className="ad-header-left">
                    <h1>Admin Dashboard</h1>
                    <p>Welcome back! Here's what's happening with your platform.</p>
                </div>
                <div className="ad-header-right">
                    <div className="ad-header-actions">
                        <button className="ad-header-btn">
                            <FiSearch style={{ marginRight: '8px' }} />
                            Search
                        </button>
                        <button className="ad-header-btn">
                            <FiBell />
                        </button>
                    </div>
                    <DateTimeWidget />
                </div>
            </div>

            <div className="ad-stats-section">
                <StatsCard title="Total Users" value={totalUsers} icon={FiSearch} />
                <StatsCard title="Active Users" value={activeUsers} icon={FiSearch} />
                <StatsCard title="Inactive Users" value={inactiveUsers} icon={FiSearch} />
                <StatsCard title="Total Posts" value={totalPosts} icon={FiSearch} />
            </div>

            <div className="ad-main-content">
                <div className="ad-charts">
                    <BarChartStats title="Daily Stats" data={dailyStats} />
                    <BarChartStats title="Hourly Stats" data={hourlyStats} />
                </div>
                <PostsTable />
            </div>
        </>
    );
};

export default DashboardContent;