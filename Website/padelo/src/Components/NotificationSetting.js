import { FaBell, FaSave } from 'react-icons/fa';

const NotificationSettings = ({ notificationSettings, handleNotificationChange }) => (
    <div className="card">
        <div className="card-header d-flex align-items-center">
            <FaBell className="me-2" />
            <h5 className="mb-0">Notification Settings</h5>
        </div>
        <div className="card-body">
            <div className="mb-4">
                <h6>Communication Preferences</h6>
                <div className="form-check mb-2">
                    <input
                        className="form-check-input"
                        type="checkbox"
                        checked={notificationSettings.emailNotifications}
                        onChange={() => handleNotificationChange('emailNotifications')}
                        id="emailNotifications"
                    />
                    <label className="form-check-label" htmlFor="emailNotifications">
                        Email Notifications
                    </label>
                </div>
                <div className="form-check mb-2">
                    <input
                        className="form-check-input"
                        type="checkbox"
                        checked={notificationSettings.pushNotifications}
                        onChange={() => handleNotificationChange('pushNotifications')}
                        id="pushNotifications"
                    />
                    <label className="form-check-label" htmlFor="pushNotifications">
                        Push Notifications
                    </label>
                </div>
                <div className="form-check mb-2">
                    <input
                        className="form-check-input"
                        type="checkbox"
                        checked={notificationSettings.smsNotifications}
                        onChange={() => handleNotificationChange('smsNotifications')}
                        id="smsNotifications"
                    />
                    <label className="form-check-label" htmlFor="smsNotifications">
                        SMS Notifications
                    </label>
                </div>
            </div>

            <div className="mb-4">
                <h6>Marketing</h6>
                <div className="form-check mb-2">
                    <input
                        className="form-check-input"
                        type="checkbox"
                        checked={notificationSettings.marketingEmails}
                        onChange={() => handleNotificationChange('marketingEmails')}
                        id="marketingEmails"
                    />
                    <label className="form-check-label" htmlFor="marketingEmails">
                        Marketing Emails
                    </label>
                </div>
            </div>

            <button type="button" className="btn btn-primary">
                <FaSave className="me-2" />
                Save Preferences
            </button>
        </div>
    </div>
);

export default NotificationSettings;