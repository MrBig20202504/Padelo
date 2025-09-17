import { FaShieldAlt, FaSave } from 'react-icons/fa';

const PrivacySettings = ({ privacySettings, handlePrivacyChange }) => (
    <div className="card">
        <div className="card-header d-flex align-items-center">
            <FaShieldAlt className="me-2" />
            <h5 className="mb-0">Privacy Settings</h5>
        </div>
        <div className="card-body">
            <div className="mb-4">
                <label className="form-label">Profile Visibility</label>
                <select
                    className="form-select"
                    value={privacySettings.profileVisibility}
                    onChange={(e) => handlePrivacyChange('profileVisibility', e.target.value)}
                >
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                    <option value="friends">Friends Only</option>
                </select>
            </div>

            <div className="mb-4">
                <h6>Contact Information</h6>
                <div className="form-check mb-2">
                    <input
                        className="form-check-input"
                        type="checkbox"
                        checked={privacySettings.showEmail}
                        onChange={() => handlePrivacyChange('showEmail', !privacySettings.showEmail)}
                        id="showEmail"
                    />
                    <label className="form-check-label" htmlFor="showEmail">
                        Show Email Address
                    </label>
                </div>
                <div className="form-check mb-2">
                    <input
                        className="form-check-input"
                        type="checkbox"
                        checked={privacySettings.showPhone}
                        onChange={() => handlePrivacyChange('showPhone', !privacySettings.showPhone)}
                        id="showPhone"
                    />
                    <label className="form-check-label" htmlFor="showPhone">
                        Show Phone Number
                    </label>
                </div>
            </div>

            <div className="mb-4">
                <h6>Search Engine Visibility</h6>
                <div className="form-check mb-2">
                    <input
                        className="form-check-input"
                        type="checkbox"
                        checked={privacySettings.allowSearchEngines}
                        onChange={() => handlePrivacyChange('allowSearchEngines', !privacySettings.allowSearchEngines)}
                        id="allowSearchEngines"
                    />
                    <label className="form-check-label" htmlFor="allowSearchEngines">
                        Allow search engines to index my profile
                    </label>
                </div>
            </div>

            <button type="button" className="btn btn-primary">
                <FaSave className="me-2" />
                Save Settings
            </button>
        </div>
    </div>
);

export default PrivacySettings;