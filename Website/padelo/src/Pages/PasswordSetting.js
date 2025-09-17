import { FaLock, FaSave, FaEye, FaEyeSlash } from 'react-icons/fa';
import { API_BASE_URL } from '../Data/API';
import { useAuth } from '../Data/AuthContext';

const PasswordSettings = ({ passwordData, handlePasswordChange, showCurrentPassword, setShowCurrentPassword, showNewPassword, setShowNewPassword, showConfirmPassword, setShowConfirmPassword }) => {
    const { token, logout } = useAuth();

    const validatePassword = (pwd) => {
        return pwd.length >= 8 &&
            /[A-Z]/.test(pwd) &&
            /[a-z]/.test(pwd) &&
            /[0-9]/.test(pwd) &&
            /[^A-Za-z0-9]/.test(pwd);
    };

    const handleUpdate = async () => {
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            alert('New password and confirmation do not match.');
            return;
        }
        if (!validatePassword(passwordData.newPassword)) {
            alert('Password must be at least 8 characters long and contain uppercase, lowercase, numbers, and special characters.');
            return;
        }
        if (!token) {
            alert('Authentication token is missing.');
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/update-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    oldPassword: passwordData.currentPassword,
                    newPassword: passwordData.newPassword
                })
            });

            if (!response.ok) {
                throw new Error('Password update failed.');
            }

            alert('Password updated successfully.');
            
            handlePasswordChange('currentPassword', '');
            handlePasswordChange('newPassword', '');
            handlePasswordChange('confirmPassword', '');
            logout();
            window.location.href = '/signin';
        } catch (error) {
            alert(`Error: ${error.message}`);
        }
    };

    return (
        <div className="card">
            <div className="card-header d-flex align-items-center">
                <FaLock className="me-2" />
                <h5 className="mb-0">Change Password</h5>
            </div>
            <div className="card-body">
                <div>
                    <div className="mb-3">
                        <label className="form-label">Current Password</label>
                        <div className="input-group">
                            <input
                                type={showCurrentPassword ? "text" : "password"}
                                className="form-control"
                                value={passwordData.currentPassword}
                                onChange={(e) => handlePasswordChange('currentPassword', e.target.value)}
                            />
                            <button
                                className="btn btn-outline-secondary"
                                type="button"
                                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                            >
                                {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
                            </button>
                        </div>
                    </div>
                    <div className="mb-3">
                        <label className="form-label">New Password</label>
                        <div className="input-group">
                            <input
                                type={showNewPassword ? "text" : "password"}
                                className="form-control"
                                value={passwordData.newPassword}
                                onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
                            />
                            <button
                                className="btn btn-outline-secondary"
                                type="button"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                            >
                                {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                            </button>
                        </div>
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Confirm New Password</label>
                        <div className="input-group">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                className="form-control"
                                value={passwordData.confirmPassword}
                                onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
                            />
                            <button
                                className="btn btn-outline-secondary"
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                            </button>
                        </div>
                    </div>
                    <div className="alert alert-info">
                        <small>Password must be at least 8 characters long and contain uppercase, lowercase, numbers, and special characters.</small>
                    </div>
                    <button type="button" className="btn btn-primary" onClick={handleUpdate}>
                        <FaSave className="me-2" />
                        Update Password
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PasswordSettings;