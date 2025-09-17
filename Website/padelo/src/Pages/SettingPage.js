import { useState } from 'react';
import {
    FaUser,
    FaLock,
    FaBell,
    FaShieldAlt
} from 'react-icons/fa';
import '../css/setting.css';

import ProfileSettings from '../Components/ProfileSetting';
import PasswordSettings from './PasswordSetting';
import NotificationSettings from '../Components/NotificationSetting';
import PrivacySettings from '../Components/PrivacySetting';

const SettingsPage = () => {
    const [activeTab, setActiveTab] = useState('profile');
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [profileData, setProfileData] = useState({
        firstName: 'Nam',
        lastName: 'Huynh Nhat',
        email: 'nam.huynh.cit20@eiu.edu.vn',
        phone: '+84 358367473',
        bio: 'Software developer with passion for creating amazing applications.'
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [notificationSettings, setNotificationSettings] = useState({
        emailNotifications: true,
        pushNotifications: true,
        smsNotifications: false,
        marketingEmails: false
    });

    const [privacySettings, setPrivacySettings] = useState({
        profileVisibility: 'public',
        showEmail: false,
        showPhone: false,
        allowSearchEngines: true
    });

    const handleProfileChange = (field, value) => {
        setProfileData(prev => ({ ...prev, [field]: value }));
    };

    const handlePasswordChange = (field, value) => {
        setPasswordData(prev => ({ ...prev, [field]: value }));
    };

    const handleNotificationChange = (field) => {
        setNotificationSettings(prev => ({ ...prev, [field]: !prev[field] }));
    };

    const handlePrivacyChange = (field, value) => {
        setPrivacySettings(prev => ({ ...prev, [field]: value ?? !prev[field] }));
    };

    const sidebarItems = [
        { id: 'profile', label: 'Edit Profile', icon: FaUser },
        { id: 'password', label: 'Change Password', icon: FaLock },
        { id: 'notifications', label: 'Notifications', icon: FaBell },
        { id: 'privacy', label: 'Privacy', icon: FaShieldAlt }
    ];

    const renderContent = () => {
        switch (activeTab) {
            case 'profile':
                return <ProfileSettings profileData={profileData} handleProfileChange={handleProfileChange} />;
            case 'password':
                return (
                    <PasswordSettings
                        passwordData={passwordData}
                        handlePasswordChange={handlePasswordChange}
                        showCurrentPassword={showCurrentPassword}
                        setShowCurrentPassword={setShowCurrentPassword}
                        showNewPassword={showNewPassword}
                        setShowNewPassword={setShowNewPassword}
                        showConfirmPassword={showConfirmPassword}
                        setShowConfirmPassword={setShowConfirmPassword}
                    />
                );
            case 'notifications':
                return <NotificationSettings notificationSettings={notificationSettings} handleNotificationChange={handleNotificationChange} />;
            case 'privacy':
                return <PrivacySettings privacySettings={privacySettings} handlePrivacyChange={handlePrivacyChange} />;
            default:
                return <ProfileSettings profileData={profileData} handleProfileChange={handleProfileChange} />;
        }
    };

    return (
        <div className='gap'>
            <div className="container se-container py-4">
                <div className="row">
                    {/* Sidebar */}
                    <div className="col-md-4 col-lg-3">
                        <div className="card">
                            <div className="card-header">
                                <h5 className="mb-0">Settings</h5>
                            </div>
                            <div className="list-group list-group-flush">
                                {sidebarItems.map((item) => {
                                    const IconComponent = item.icon;
                                    return (
                                        <button
                                            key={item.id}
                                            className={`list-group-item list-group-item-action d-flex align-items-center ${activeTab === item.id ? 'active' : ''}`}
                                            onClick={() => setActiveTab(item.id)}
                                        >
                                            <IconComponent className="me-3" />
                                            {item.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="col-md-8 col-lg-9">
                        {renderContent()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;