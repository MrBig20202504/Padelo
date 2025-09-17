import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import '../css/Profile.css';
import { Col, Container, Row } from "react-bootstrap";
import PostList from "../Components/PostList";
import { useAuth } from '../Data/AuthContext';
import CreatePost from "../Components/CreatePost";
import { API_BASE_URL, API_FRIEND_URL } from "../Data/API";

const Profile = () => {
    const { userId } = useParams();
    const { token } = useAuth();
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState('posts');
    const [friendsPage, setFriendsPage] = useState(1);
    const [picturesPage, setPicturesPage] = useState(1);
    const [isLoading, setIsLoading] = useState(false);

    const goToProfile = (id) => {
        window.location.href = `/profile/${id}`;
    };

    useEffect(() => {
        const fetchUserProfile = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/view-profile?userId=${userId}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                console.log("User Profile Data:", data);
                setUser(data.data);
            } catch (error) {
                console.error("Error fetching user profile:", error);
            }
        };
        fetchUserProfile();
    }, [userId, token]);

    useEffect(() => {
        if (user && user.friendshipStatus !== 'MYSELF' && user.friendshipStatus !== 'ACCEPTED' && activeTab === 'posts') {
            setActiveTab('profile');
        }
    }, [user, activeTab]);

    const handleSendRequest = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${API_FRIEND_URL}/send?friendId=${userId}`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                setUser(prev => ({ ...prev, friendshipStatus: 'PENDING' }));
            }
        } catch (error) {
            console.error("Error sending request:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAccept = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${API_FRIEND_URL}/accept?friendId=${userId}`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                setUser(prev => ({ ...prev, friendshipStatus: 'ACCEPTED' }));
            }
        } catch (error) {
            console.error("Error accepting:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleReject = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${API_FRIEND_URL}/reject?friendId=${userId}`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                setUser(prev => ({ ...prev, friendshipStatus: 'STRANGER' }));
            }
        } catch (error) {
            console.error("Error rejecting:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleRemove = async () => {
        if (!window.confirm("Are you sure you want to remove this friend?")) return;
        setIsLoading(true);
        try {
            const response = await fetch(`${API_FRIEND_URL}/remove?friendId=${userId}`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                setUser(prev => ({ ...prev, friendshipStatus: 'STRANGER' }));
            }
        } catch (error) {
            console.error("Error removing:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const calculateAge = (dob) => {
        if (!dob) return 'N/A';
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };
    const username = user ? user.email : 'user@mail';
    const friends = user?.friends || [];
    const pictures = user?.imgUrl || [];
    const perPage = 12;
    const totalFriends = friends.length;
    const totalPictures = pictures.length;
    const friendsPages = Math.ceil(totalFriends / perPage);
    const picturesPages = Math.ceil(totalPictures / perPage);

    const renderFriendButton = () => {
        if (!user || user.friendshipStatus === 'MYSELF') return null;
        if (isLoading) return <div className="loader">Loading...</div>;
        switch (user.friendshipStatus) {
            case 'STRANGER':
                return <a data-ripple="" title="" onClick={handleSendRequest} href="#" className="invite">Send Friend Request</a>;
            case 'PENDING':
                return <a data-ripple="" title="" onClick={handleRemove} href="#" className="invite">Cancel Request</a>;
            case 'RECEIVE':
                return (
                    <>
                        <a data-ripple="" title="" onClick={handleAccept} href="#" className="invite">Accept</a>
                        <a data-ripple="" title="" onClick={handleReject} href="#" className="invite">Deny</a>
                    </>
                );
            case 'ACCEPTED':
                return <a data-ripple="" title="" onClick={handleRemove} href="#" className="invite">Remove Friend</a>;
            default:
                return null;
        }
    };

    const canViewPosts = user?.friendshipStatus === 'MYSELF' || user?.friendshipStatus === 'ACCEPTED';
    const isMyself = user?.friendshipStatus === 'MYSELF';

    return (
        <Container>
            <div className="gap">
                <div className="top-area mate-black low-opacity">
                    <div
                        className="bg-image"
                    ></div>
                    <div className="container">
                        <div className="row">
                            <div className="col-lg-12">
                                <div className="post-subject">
                                    <div className="university-tag">
                                        <figure><img src={user?.profilePicture || "images/resources/user.jpg"} alt="" /></figure>
                                        <div className="uni-name">
                                            <h4>{user ? `${user.firstName} ${user.lastName}` : 'User Name'}</h4>
                                            <span style={{ fontStyle: 'italic', fontWeight: 'light' }}>{username}</span>
                                        </div>
                                        {renderFriendButton()}
                                    </div>
                                    <ul className="nav nav-tabs post-detail-btn">
                                        {canViewPosts && <li className="nav-item"><a className={activeTab === 'posts' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setActiveTab('posts'); }} href="#">Post</a></li>}
                                        <li className="nav-item"><a className={activeTab === 'profile' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setActiveTab('profile'); }} href="#">Profile</a></li>
                                        <li className="nav-item"><a className={activeTab === 'friends' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setActiveTab('friends'); }} href="#">Friends</a><span>{totalFriends}</span></li>
                                        <li className="nav-item"><a className={activeTab === 'pictures' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setActiveTab('pictures'); }} href="#">Pictures</a></li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <Row>
                <Col lg={activeTab === 'posts' ? 8 : 12}>
                    {activeTab === 'posts' && canViewPosts && (
                        <>
                            {isMyself && <CreatePost />}
                            <PostList />
                            <div className="loadmore">
                                <div className="sp sp-bars"></div>
                            </div>
                        </>
                    )}
                    {activeTab === 'profile' && (
                        <aside className="sidebar static right">
                            <div className="widget">
                                <Row>
                                    <h4 className="widget-title">Information</h4>
                                    <ul className="widget-analytics">
                                        <li>{user ? `${user.firstName} ${user.lastName}` : 'User Name'} <span className="stat-number">{user?.role || 'User'}</span></li>
                                        <li>Age <span className="stat-number">{calculateAge(user?.dateOfBirth)}</span></li>
                                    </ul>
                                </Row>
                                <Row>
                                    <h4 className="widget-title">About Me</h4>
                                    <div className="about-content">
                                        <p>Passionate full-stack developer with over 8 years of experience building scalable web applications and leading cross-functional teams. I specialize in modern JavaScript frameworks, cloud architecture, and creating user-centric digital experiences.</p>
                                        <p>Currently working as a Senior Software Engineer at TechFlow Solutions, where I lead the development of enterprise-grade applications serving over 100K+ users. I'm deeply committed to writing clean, maintainable code and mentoring junior developers.</p>
                                        <p>When I'm not coding, you'll find me exploring new technologies, contributing to open-source projects, or sharing knowledge through technical blogs and speaking at developer conferences.</p>
                                    </div>
                                </Row>
                                <Row>
                                    <h4 className="widget-title">Interests</h4>
                                    <Row xs={1} lg={2} className="interests-grid">
                                        <Col className="interest-tag mb-2">JavaScript</Col>
                                        <Col className="interest-tag mb-2">React</Col>
                                        <Col className="interest-tag mb-2">Node.js</Col>
                                        <Col className="interest-tag mb-2">Cloud Computing</Col>
                                        <Col className="interest-tag mb-2">AI/ML</Col>
                                        <Col className="interest-tag mb-2">DevOps</Col>
                                        <Col className="interest-tag mb-2">Open Source</Col>
                                        <Col className="interest-tag mb-2">Photography</Col>
                                        <Col className="interest-tag mb-2">Hiking</Col>
                                        <Col className="interest-tag mb-2">Tech Blogging</Col>
                                        <Col className="interest-tag mb-2">Mentoring</Col>
                                        <Col className="interest-tag mb-2">Gaming</Col>
                                    </Row>
                                </Row>
                            </div>
                        </aside>
                    )}
                    {activeTab === 'friends' && (
                        <aside className="sidebar static right">
                            <div className="widget">
                                <Row>
                                    <h4 className="widget-title">Friends</h4>
                                </Row>
                                <Row xs={4} md={5} lg={6}>
                                    {friends.slice((friendsPage - 1) * perPage, friendsPage * perPage).map((friend) => (
                                        <Col key={friend.id} className="p-2" onClick={() => goToProfile(friend.id)} style={{ cursor: 'pointer' }}>
                                            <img src={friend.profilePicture || "images/resources/user.jpg"} alt="" />
                                            <h4>{`${friend.firstName} ${friend.lastName}`}</h4>
                                        </Col>
                                    ))}
                                </Row>
                                <div className="pagination-container">
                                    <div className="pagination-info">
                                        Showing <strong>{(friendsPage - 1) * perPage + 1}-{Math.min(friendsPage * perPage, totalFriends)}</strong> of <strong>{totalFriends}</strong> friends
                                    </div>
                                    <ul className="custom-pagination">
                                        <li className={`page-item page-prev ${friendsPage === 1 ? 'disabled' : ''}`}>
                                            <a className="page-link" onClick={(e) => { e.preventDefault(); if (friendsPage > 1) setFriendsPage(p => p - 1); }} href="#"></a>
                                        </li>
                                        {Array.from({ length: friendsPages }).map((_, idx) => (
                                            <li key={idx + 1} className={`page-item ${idx + 1 === friendsPage ? 'active' : ''}`}>
                                                <a className="page-link" onClick={(e) => { e.preventDefault(); setFriendsPage(idx + 1); }} href="#">{idx + 1}</a>
                                            </li>
                                        ))}
                                        <li className={`page-item page-next ${friendsPage === friendsPages ? 'disabled' : ''}`}>
                                            <a className="page-link" onClick={(e) => { e.preventDefault(); if (friendsPage < friendsPages) setFriendsPage(p => p + 1); }} href="#"></a>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </aside>
                    )}
                    {activeTab === 'pictures' && (
                        <aside className="sidebar static right">
                            <div className="widget">
                                <Row>
                                    <h4 className="widget-title">Images</h4>
                                </Row>
                                <Row xs={1} md={2} lg={3}>
                                    {pictures.slice((picturesPage - 1) * perPage, picturesPage * perPage).map((pic, index) => (
                                        <Col key={index} className="p-2">
                                            <img src={pic} alt="" />
                                        </Col>
                                    ))}
                                </Row>
                                <div className="pagination-container">
                                    <div className="pagination-info">
                                        Showing <strong>{(picturesPage - 1) * perPage + 1}-{Math.min(picturesPage * perPage, totalPictures)}</strong> of <strong>{totalPictures}</strong> images
                                    </div>
                                    <ul className="custom-pagination">
                                        <li className={`page-item page-prev ${picturesPage === 1 ? 'disabled' : ''}`}>
                                            <a className="page-link" onClick={(e) => { e.preventDefault(); if (picturesPage > 1) setPicturesPage(p => p - 1); }} href="#"></a>
                                        </li>
                                        {Array.from({ length: picturesPages }).map((_, idx) => (
                                            <li key={idx + 1} className={`page-item ${idx + 1 === picturesPage ? 'active' : ''}`}>
                                                <a className="page-link" onClick={(e) => { e.preventDefault(); setPicturesPage(idx + 1); }} href="#">{idx + 1}</a>
                                            </li>
                                        ))}
                                        <li className={`page-item page-next ${picturesPage === picturesPages ? 'disabled' : ''}`}>
                                            <a className="page-link" onClick={(e) => { e.preventDefault(); if (picturesPage < picturesPages) setPicturesPage(p => p + 1); }} href="#"></a>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </aside>
                    )}
                </Col>
                {activeTab === 'posts' && (
                    <Col lg={4}>
                        <aside className="sidebar static right">
                            <div className="widget">
                                <Row>
                                    <h4 className="widget-title">Information</h4>
                                    <ul className="widget-analytics">
                                        <li>{user ? `${user.firstName} ${user.lastName}` : 'User Name'} <span className="stat-number">{user?.role || 'User'}</span></li>
                                        <li>Age <span className="stat-number">{calculateAge(user?.dateOfBirth)}</span></li>
                                    </ul>
                                </Row>
                                <Row>
                                    <h4 className="widget-title">About Me</h4>
                                    <div className="about-content">
                                        <p>Passionate full-stack developer with over 8 years of experience building scalable web applications and leading cross-functional teams. I specialize in modern JavaScript frameworks, cloud architecture, and creating user-centric digital experiences.</p>
                                        <p>Currently working as a Senior Software Engineer at TechFlow Solutions, where I lead the development of enterprise-grade applications serving over 100K+ users. I'm deeply committed to writing clean, maintainable code and mentoring junior developers.</p>
                                        <p>When I'm not coding, you'll find me exploring new technologies, contributing to open-source projects, or sharing knowledge through technical blogs and speaking at developer conferences.</p>
                                    </div>
                                </Row>
                                <Row>
                                    <h4 className="widget-title">Interests</h4>
                                    <Row xs={1} lg={2} className="interests-grid">
                                        <Col className="interest-tag mb-2">JavaScript</Col>
                                        <Col className="interest-tag mb-2">React</Col>
                                        <Col className="interest-tag mb-2">Node.js</Col>
                                        <Col className="interest-tag mb-2">Cloud Computing</Col>
                                        <Col className="interest-tag mb-2">AI/ML</Col>
                                        <Col className="interest-tag mb-2">DevOps</Col>
                                        <Col className="interest-tag mb-2">Open Source</Col>
                                        <Col className="interest-tag mb-2">Photography</Col>
                                        <Col className="interest-tag mb-2">Hiking</Col>
                                        <Col className="interest-tag mb-2">Tech Blogging</Col>
                                        <Col className="interest-tag mb-2">Mentoring</Col>
                                        <Col className="interest-tag mb-2">Gaming</Col>
                                    </Row>
                                </Row>
                            </div>
                            <div className="widget">
                                <Row>
                                    <h4 className="widget-title">Images<a className="see-all" onClick={(e) => { e.preventDefault(); setActiveTab('pictures'); }} href="#">See All</a></h4>
                                </Row>
                                <Row xs={1} md={2} lg={3}>
                                    {pictures.slice(0, 9).map((pic, index) => (
                                        <Col key={index} className="p-2"><img src={pic} alt="" /></Col>
                                    ))}
                                </Row>
                            </div>
                            <div className="widget">
                                <Row>
                                    <h4 className="widget-title">Friends<a className="see-all" onClick={(e) => { e.preventDefault(); setActiveTab('friends'); }} href="#">See All</a></h4>
                                </Row>
                                <Row xs={1} md={2} lg={3}>
                                    {friends.slice(0, 9).map((friend) => (
                                        <Col key={friend.id} className="p-2" onClick={() => goToProfile(friend.id)} style={{ cursor: 'pointer' }}><img src={friend.profilePicture || "images/resources/user.jpg"} alt="" />
                                        <h4>{`${friend.firstName}`}</h4>
                                        </Col>
                                    ))}
                                </Row>
                            </div>
                        </aside>
                    </Col>
                )}
            </Row>
        </Container>
    );
};
export default Profile;