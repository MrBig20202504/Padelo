import { useState } from 'react';
import { FiHome, FiZap, FiUsers, FiStar, FiMessageSquare, FiSmile, FiFile, FiSettings } from 'react-icons/fi';
import { useNavigate, useLocation } from 'react-router-dom';

const AdminSideBar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const initialItem = location.pathname.split('/').pop() || 'dashboard';
    const [activeItem, setActiveItem] = useState(initialItem);

    const handleItemClick = (selectedItem) => {
        navigate(`/admin/${selectedItem}`);
    };

    return (
        <div className="adminSideBar-container">
            <div className="adminSideBar-header p-3 border-bottom">
                <h5 className="text-primary fw-bold">
                    <a href='/newsfeed' className="logo">
                        <img src="../images/logo.png" alt="Logo" />
                    </a>
                </h5>
            </div>

            <nav className="adminSideBar-nav p-2">
                <ul className="nav flex-column">
                    <li className="nav-item mb-1">
                        <a
                            href="#"
                            className={`nav-link d-flex align-items-center justify-content-between px-3 py-2 rounded ${activeItem === 'dashboard' ? 'active bg-primary text-white' : 'text-dark hover-item'}`}
                            onClick={(e) => {
                                e.preventDefault();
                                handleItemClick('dashboard');
                            }}
                        >
                            <div className="d-flex align-items-center">
                                <FiHome size={16} className="me-3" />
                                <span>Dashboard</span>
                            </div>
                        </a>
                    </li>

                    <li className="nav-item mb-1">
                        <a
                            href="#"
                            className={`nav-link d-flex align-items-center justify-content-between px-3 py-2 rounded ${activeItem === 'userManage' ? 'active bg-primary text-white' : 'text-dark hover-item'}`}
                            onClick={(e) => {
                                e.preventDefault();
                                handleItemClick('userManage');
                            }}
                        >
                            <div className="d-flex align-items-center">
                                <FiUsers size={16} className="me-3" />
                                <span>User Management</span>
                            </div>
                        </a>
                    </li>

                    <li className="nav-item mb-1">
                        <a
                            href="#"
                            className={`nav-link d-flex align-items-center justify-content-between px-3 py-2 rounded ${activeItem === 'messages' ? 'active bg-primary text-white' : 'text-dark hover-item'}`}
                            onClick={(e) => {
                                e.preventDefault();
                                handleItemClick('messages');
                            }}
                        >
                            <div className="d-flex align-items-center">
                                <FiMessageSquare size={16} className="me-3" />
                                <span>Messages</span>
                            </div>
                        </a>
                    </li>

                    <li className="nav-item mb-1">
                        <a
                            href="#"
                            className={`nav-link d-flex align-items-center justify-content-between px-3 py-2 rounded ${activeItem === 'team' ? 'active bg-primary text-white' : 'text-dark hover-item'}`}
                            onClick={(e) => {
                                e.preventDefault();
                                handleItemClick('team');
                            }}
                        >
                            <div className="d-flex align-items-center">
                                <FiSmile size={16} className="me-3" />
                                <span>Team</span>
                            </div>
                        </a>
                    </li>

                    <li className="nav-item mb-1">
                        <a
                            href="#"
                            className={`nav-link d-flex align-items-center justify-content-between px-3 py-2 rounded ${activeItem === 'projects' ? 'active bg-primary text-white' : 'text-dark hover-item'}`}
                            onClick={(e) => {
                                e.preventDefault();
                                handleItemClick('projects');
                            }}
                        >
                            <div className="d-flex align-items-center">
                                <FiFile size={16} className="me-3" />
                                <span>Projects</span>
                            </div>
                        </a>
                    </li>

                    <li className="nav-item mb-1">
                        <a
                            href="#"
                            className={`nav-link d-flex align-items-center justify-content-between px-3 py-2 rounded ${activeItem === 'settings' ? 'active bg-primary text-white' : 'text-dark hover-item'}`}
                            onClick={(e) => {
                                e.preventDefault();
                                handleItemClick('settings');
                            }}
                        >
                            <div className="d-flex align-items-center">
                                <FiSettings size={16} className="me-3" />
                                <span>Settings</span>
                            </div>
                        </a>
                    </li>
                </ul>
            </nav>
        </div>
    );
};

export default AdminSideBar;