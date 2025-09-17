// AnonymousChat.js
import React, { useState, useEffect } from 'react';
import { Col, Row, Container, Form, Button } from 'react-bootstrap';
import { useAuth } from '../Data/AuthContext';
import { API_BASE_URL, API_CLOUD_URL, API_SECRET_URL } from '../Data/API';
import '../css/AnonymousChat.css';
import AvatarGeneratorContent from '../Components/GenerateAvatar';

// Custom Alert Component
const CustomAlert = ({ message, type, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 3000);

        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className={`custom-alert custom-alert-${type}`}>
            <div className="custom-alert-content">
                <span className="custom-alert-icon">
                    {type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}
                </span>
                <span className="custom-alert-message">{message}</span>
                <button className="custom-alert-close" onClick={onClose}>×</button>
            </div>
        </div>
    );
};

// Current user mock data (fallback)
const initialUser = {
    name: "You",
    age: 27,
    location: "Ho Chi Minh City",
    hobbies: ["Technology", "Food", "Movies"],
    about: "Tech-savvy foodie who loves good movies and meaningful conversations. Looking to connect with interesting people from around the world.",
    avatar: "🧑‍💼",
    gender: null,
    race: null,
    skinColor: null,
    zodiac: null,
    tattoo: false
};

const AnonymousChat = () => {
    const [selectedUser, setSelectedUser] = useState(null);
    const [isGeneratingAvatar, setIsGeneratingAvatar] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [currentUser, setCurrentUser] = useState(initialUser);
    const [avatarData, setAvatarData] = useState(null);
    const [secretBioData, setSecretBioData] = useState(null);
    const [isLoadingBio, setIsLoadingBio] = useState(true);
    const [isCreatingBio, setIsCreatingBio] = useState(false);
    const [availableUsers, setAvailableUsers] = useState([]);
    const [alert, setAlert] = useState(null);
    const [bioForm, setBioForm] = useState({
        nickName: '',
        aiAvatar: '',
        aboutMe: '',
        skinColor: '',
        tattoo: false,
    });
    const { token } = useAuth();

    // Custom alert function
    const showAlert = (message, type = 'info') => {
        setAlert({ message, type });
    };

    const closeAlert = () => {
        setAlert(null);
    };

    // Update current user when secret bio is loaded
    useEffect(() => {
        if (secretBioData) {
            setCurrentUser({
                name: secretBioData.nickName || "You",
                age: secretBioData.age || initialUser.age,
                location: secretBioData.country || initialUser.location,
                hobbies: secretBioData.hobbiesList || initialUser.hobbies,
                about: secretBioData.aboutMe || initialUser.about,
                avatar: secretBioData.aiAvatar || initialUser.avatar,
                gender: secretBioData.gender,
                race: secretBioData.race,
                skinColor: secretBioData.skinColor,
                zodiac: secretBioData.zodiac,
                tattoo: secretBioData.tattoo
            });
        }
    }, [secretBioData]);

    const getSecretBio = async () => {
        setIsLoadingBio(true);
        try {
            const response = await fetch(`${API_SECRET_URL}/get-secret-bio`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const result = await response.json();
                if (result && result.data) {
                    setSecretBioData(result.data);
                } else {
                    setSecretBioData(null);
                }
            } else {
                setSecretBioData(null);
            }
        } catch (error) {
            console.error('Error fetching secret bio:', error);
            setSecretBioData(null);
        }
        setIsLoadingBio(false);
    };

    // Fetch secret bio on component mount
    useEffect(() => {
        getSecretBio();
    }, [token]);

    // Fetch matches when secret bio is loaded and exists
    useEffect(() => {
        if (secretBioData) {
            fetchMatches();
        }
    }, [secretBioData, token]);

    const fetchMatches = async () => {
        setIsRefreshing(true);
        try {
            const response = await fetch(`${API_SECRET_URL}/matches`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const result = await response.json();
                const matches = result.data || [];

                const mappedUsers = matches.map(match => ({
                    id: match.id,
                    name: match.nickName || match.user.firstName || "Anonymous",
                    age: match.age || "Unknown",
                    location: match.country || "Unknown",
                    hobbies: match.hobbiesList || [],
                    about: match.aboutMe || "",
                    isOnline: match.user.online || false,
                    avatar: match.aiAvatar || "🧑",
                    gender: match.gender || match.user.gender || null,
                    race: match.race || match.user.race || null,
                    skinColor: match.skinColor || null,
                    zodiac: match.zodiac || null,
                    tattoo: match.tattoo || false
                }));
                setAvailableUsers(mappedUsers);
            } else {
                console.error('Failed to fetch matches');
                setAvailableUsers([]);
            }
        } catch (error) {
            console.error('Error fetching matches:', error);
            setAvailableUsers([]);
        }
        setIsRefreshing(false);
    };

    const createSecretBio = async () => {
        setIsCreatingBio(true);
        try {
            const response = await fetch(`${API_SECRET_URL}/create-secret-bio`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(bioForm)
            });

            if (response.ok) {
                const result = await response.json();
                setSecretBioData(result.data || bioForm);
                showAlert('Secret bio created successfully!', 'success');
            } else {
                const errorText = await response.text();
                showAlert(`Error creating secret bio: ${errorText}`, 'error');
            }
        } catch (error) {
            console.error('Error creating secret bio:', error);
            showAlert('Error creating secret bio. Please try again.', 'error');
        }
        setIsCreatingBio(false);
    };

    const handleFormChange = (field, value) => {
        setBioForm(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!bioForm.nickName.trim() || !bioForm.aboutMe.trim()) {
            showAlert('Please fill in all required fields (Nickname and About Me)', 'error');
            return;
        }
        if (!bioForm.aiAvatar) {
            showAlert('Please generate an avatar before creating your bio', 'error');
            return;
        }
        createSecretBio();
    };

    const getAvatarOptions = async () => {
        setIsGeneratingAvatar(true);
        try {
            const response = await fetch(`${API_BASE_URL}/get-all-behavior`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            setAvatarData(result.data);
        } catch (error) {
            console.error('API error:', error);
        }
        setIsGeneratingAvatar(false);
    };

    const handleAvatarGenerated = (newAvatar) => {
        if (secretBioData) {
            setCurrentUser(prev => ({ ...prev, avatar: newAvatar }));
        } else {
            handleFormChange('aiAvatar', newAvatar);
        }
        setAvatarData(null);
    };

    const renderAvatar = (avatar, sizeStyle) => {
        if (avatar.startsWith('http') || avatar.startsWith('data:')) {
            return <img src={avatar} alt="Avatar" loading="lazy" style={sizeStyle} />;
        }
        return <span className="avatar-placeholder" style={sizeStyle}>{avatar}</span>;
    };

    const refreshProfiles = () => {
        fetchMatches();
    };

    const matchUser = async (bio) => {
        showAlert(`Sending match request to ${bio.name}! 💫`, 'info');
        try {
            const response = await fetch(`${API_SECRET_URL}/send/${bio.id}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (response.ok) {
                showAlert('Match request sent successfully!', 'success');

                // Remove the user from the available users list
                setAvailableUsers(prevUsers => prevUsers.filter(user => user.id !== bio.id));

                // Clear selected user if it was the one we just matched
                if (selectedUser?.id === bio.id) {
                    setSelectedUser(null);
                }
            } else {
                showAlert('Error sending match request. Please try again.', 'error');
            }
        } catch (error) {
            console.error('Error sending match request:', error);
            showAlert('Error sending match request. Please try again.', 'error');
        }
    };

    // Loading state
    if (isLoadingBio) {
        return (
            <section>
                <div className="gap anonymous-container">
                    <Container fluid>
                        <div className="text-center p-4">
                            <div className="loading-spinner mb-3"></div>
                            <p>Loading your profile...</p>
                        </div>
                    </Container>
                </div>
            </section>
        );
    }

    // Show form if no secret bio exists
    if (!secretBioData) {
        return (
            <section>
                {alert && (
                    <CustomAlert
                        message={alert.message}
                        type={alert.type}
                        onClose={closeAlert}
                    />
                )}
                <div className="gap anonymous-container">
                    <Container fluid>
                        <Row className="justify-content-center">
                            <Col md={8} lg={6}>
                                <div className="profile-section">
                                    <h2 className="text-center mb-4">Create Your Secret Bio</h2>
                                    <p className="text-center mb-4">
                                        To start matching with other users, please create your anonymous profile first.
                                    </p>

                                    <Form onSubmit={handleSubmit}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Nickname *</Form.Label>
                                            <Form.Control
                                                type="text"
                                                placeholder="Enter your nickname"
                                                value={bioForm.nickName}
                                                onChange={(e) => handleFormChange('nickName', e.target.value)}
                                                required
                                            />
                                        </Form.Group>

                                        <Form.Group className="mb-3">
                                            <Form.Label>AI Avatar *</Form.Label>
                                            <button
                                                className="generate-btn"
                                                onClick={getAvatarOptions}
                                                disabled={isGeneratingAvatar}
                                                type="button"
                                            >
                                                {isGeneratingAvatar ? (
                                                    <>
                                                        <span className="loading"></span> Generating...
                                                    </>
                                                ) : (
                                                    'Generate New Avatar'
                                                )}
                                            </button>
                                            <div className="mt-2 text-center">
                                                {renderAvatar(bioForm.aiAvatar || initialUser.avatar, { width: '100px', height: '100px', borderRadius: '50%' })}
                                            </div>
                                            <Form.Text className="text-muted">
                                                Required: Generate an avatar using the button above.
                                            </Form.Text>
                                        </Form.Group>

                                        <Form.Group className="mb-3">
                                            <Form.Label>About Me *</Form.Label>
                                            <Form.Control
                                                as="textarea"
                                                rows={4}
                                                placeholder="Tell others about yourself..."
                                                value={bioForm.aboutMe}
                                                onChange={(e) => handleFormChange('aboutMe', e.target.value)}
                                                required
                                            />
                                        </Form.Group>

                                        <Form.Group className="mb-3">
                                            <Form.Label>Skin Color</Form.Label>
                                            <Form.Select
                                                value={bioForm.skinColor}
                                                onChange={(e) => handleFormChange('skinColor', e.target.value)}
                                            >
                                                <option value="Light">Light</option>
                                                <option value="Medium">Medium</option>
                                                <option value="Dark">Dark</option>
                                            </Form.Select>
                                        </Form.Group>

                                        <Form.Group className="mb-4">
                                            <Form.Check
                                                type="checkbox"
                                                label="Have tattoos"
                                                checked={bioForm.tattoo}
                                                onChange={(e) => handleFormChange('tattoo', e.target.checked)}
                                            />
                                        </Form.Group>

                                        <div className="text-center">
                                            <Button
                                                type="submit"
                                                className="px-5"
                                                disabled={isCreatingBio || !bioForm.aiAvatar}
                                            >
                                                {isCreatingBio ? (
                                                    <>
                                                        <span className="loading me-2"></span>
                                                        Creating...
                                                    </>
                                                ) : (
                                                    'Create Secret Bio'
                                                )}
                                            </Button>
                                        </div>
                                    </Form>
                                </div>
                            </Col>
                        </Row>
                    </Container>
                </div>

                {(isGeneratingAvatar || avatarData) && (
                    <div className="gen-overlay">
                        <div className="gen-overlay-content">
                            {isGeneratingAvatar ? (
                                <div className="gen-loading-state">
                                    <div className="gen-loading-spinner"></div>
                                    <p>Loading avatar options...</p>
                                </div>
                            ) : (
                                <AvatarGeneratorContent
                                    avatarData={avatarData}
                                    onClose={() => setAvatarData(null)}
                                    onGenerated={handleAvatarGenerated}
                                    token={token}
                                    API_CLOUD_URL={API_CLOUD_URL}
                                />
                            )}
                        </div>
                    </div>
                )}
            </section>
        );
    }

    // Show main features if secret bio exists
    return (
        <section>
            {alert && (
                <CustomAlert
                    message={alert.message}
                    type={alert.type}
                    onClose={closeAlert}
                />
            )}
            <div className="gap anonymous-container">
                <Container fluid>
                    <Row>
                        {/* User Profile Column */}
                        <Col sm={3}>
                            <div className="profile-section">
                                <div className="avatar-container text-center">
                                    <div className="big-avatar">
                                        {renderAvatar(currentUser.avatar, { fontSize: '4rem', width: '150px', height: '150px' })}
                                    </div>
                                </div>

                                <div className="user-details">
                                    <h3>{currentUser.name}</h3>

                                    <div className="detail-item">
                                        <span className="detail-label">Age:</span>
                                        <span className="detail-value">{currentUser.age}</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Location:</span>
                                        <span className="detail-value">{currentUser.location}</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Gender:</span>
                                        <span className="detail-value">{currentUser.gender || 'Not specified'}</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Race:</span>
                                        <span className="detail-value">{currentUser.race || 'Not specified'}</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Skin Color:</span>
                                        <span className="detail-value">{currentUser.skinColor || 'Not specified'}</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Zodiac:</span>
                                        <span className="detail-value">{currentUser.zodiac || 'Not specified'}</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Tattoos:</span>
                                        <span className="detail-value">{currentUser.tattoo ? 'Yes' : 'No'}</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="detail-label">Hobbies:</span>
                                        <div className="hobbies-container mt-20">
                                            {currentUser.hobbies.map((hobby, index) => (
                                                <span key={index} className="hobby-tag">{hobby}</span>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="about-section">
                                        <h4>About Me</h4>
                                        <p className="about-text">{currentUser.about}</p>
                                    </div>
                                </div>
                            </div>
                        </Col>

                        {/* Available Profiles Column */}
                        <Col sm={6}>
                            <div className="profile-section">
                                <h5>Available Profiles</h5>
                                <button
                                    className="refresh-btn"
                                    onClick={refreshProfiles}
                                    disabled={isRefreshing}
                                >
                                    {isRefreshing ? (
                                        <>
                                            <span className="loading"></span> Refreshing...
                                        </>
                                    ) : (
                                        '🔄 Refresh Profiles'
                                    )}
                                </button>

                                <div className="profile-list">
                                    {isRefreshing ? (
                                        <div className="text-center p-4">
                                            <div className="loading-spinner mb-3"></div>
                                            <p>Refreshing profiles...</p>
                                        </div>
                                    ) : (
                                        availableUsers.map((user) => (
                                            <div
                                                key={user.id}
                                                className={`profile-item ${selectedUser?.id === user.id ? 'active' : ''}`}
                                                onClick={() => setSelectedUser(user)}
                                            >
                                                <div className="medium-avatar">
                                                    {renderAvatar(user.avatar, { fontSize: '2rem', borderRadius: '20px' })}
                                                </div>

                                                <div className="profile-info">
                                                    <h4 className="profile-name">{user.name}</h4>
                                                    <div className="profile-age-location">
                                                        {user.age} years old • {user.location}
                                                    </div>

                                                    {user.isOnline ? (
                                                        <div className="online-status">
                                                            <span className="online-dot"></span>
                                                            Online
                                                        </div>
                                                    ) : (
                                                        <div className="offline-status">
                                                            <span className="offline-dot"></span>
                                                            Offline
                                                        </div>
                                                    )}

                                                    <div className="hobbies-container">
                                                        {user.hobbies.slice(0, 3).map((hobby, index) => (
                                                            <span key={index} className="hobby-tag">{hobby}</span>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>

                                {availableUsers.length === 0 && !isRefreshing && (
                                    <div className="empty-state">
                                        <div className="empty-state-icon">🔍</div>
                                        <p>No profiles available right now. Try refreshing!</p>
                                    </div>
                                )}
                            </div>
                        </Col>

                        {/* Selected Profile Column */}
                        <Col sm={3}>
                            <div className="profile-section">
                                {selectedUser ? (
                                    <>
                                        <div className="avatar-container text-center">
                                            <div className="big-avatar">
                                                {renderAvatar(selectedUser.avatar, { fontSize: '4rem', width: '150px', height: '150px' })}
                                            </div>
                                            {selectedUser.isOnline ? (
                                                <div className="online-status text-center">
                                                    <span className="online-dot"></span>
                                                    Currently Online
                                                </div>
                                            ) : (
                                                <div className="offline-status text-center">
                                                    <span className="offline-dot"></span>
                                                    Currently Offline
                                                </div>
                                            )}
                                        </div>

                                        <div className="user-details">
                                            <h3>{selectedUser.name}</h3>

                                            <div className="detail-item">
                                                <span className="detail-label">Age:</span>
                                                <span className="detail-value">{selectedUser.age}</span>
                                            </div>

                                            <div className="detail-item">
                                                <span className="detail-label">Location:</span>
                                                <span className="detail-value">{selectedUser.location}</span>
                                            </div>

                                            <div className="detail-item">
                                                <span className="detail-label">Gender:</span>
                                                <span className="detail-value">{selectedUser.gender || 'Not specified'}</span>
                                            </div>

                                            <div className="detail-item">
                                                <span className="detail-label">Race:</span>
                                                <span className="detail-value">{selectedUser.race || 'Not specified'}</span>
                                            </div>

                                            <div className="detail-item">
                                                <span className="detail-label">Skin Color:</span>
                                                <span className="detail-value">{selectedUser.skinColor || 'Not specified'}</span>
                                            </div>

                                            <div className="detail-item">
                                                <span className="detail-label">Zodiac:</span>
                                                <span className="detail-value">{selectedUser.zodiac || 'Not specified'}</span>
                                            </div>

                                            <div className="detail-item">
                                                <span className="detail-label">Tattoos:</span>
                                                <span className="detail-value">{selectedUser.tattoo ? 'Yes' : 'No'}</span>
                                            </div>

                                            <div className="detail-item">
                                                <span className="detail-label">Interests:</span>
                                                <div className="hobbies-container mt-20">
                                                    {selectedUser.hobbies.map((hobby, index) => (
                                                        <span key={index} className="hobby-tag">{hobby}</span>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="about-section">
                                                <h4>About {selectedUser.name}</h4>
                                                <p className="about-text">{selectedUser.about}</p>
                                            </div>

                                            <button
                                                className="match-btn"
                                                onClick={() => matchUser(selectedUser)}
                                            >
                                                💫 Send Match Request
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <div className="empty-state">
                                        <div className="empty-state-icon">👈</div>
                                        <p>Select a profile from the list to view details and start matching!</p>
                                    </div>
                                )}
                            </div>
                        </Col>
                    </Row>
                </Container>
            </div>

            {(isGeneratingAvatar || avatarData) && (
                <div className="gen-overlay">
                    <div className="gen-overlay-content">
                        {isGeneratingAvatar ? (
                            <div className="gen-loading-state">
                                <div className="gen-loading-spinner"></div>
                                <p>Loading avatar options...</p>
                            </div>
                        ) : (
                            <AvatarGeneratorContent
                                avatarData={avatarData}
                                onClose={() => setAvatarData(null)}
                                onGenerated={handleAvatarGenerated}
                                token={token}
                                API_CLOUD_URL={API_CLOUD_URL}
                            />
                        )}
                    </div>
                </div>
            )}
        </section>
    );
};

export default AnonymousChat;