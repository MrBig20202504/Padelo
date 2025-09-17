import {
    FaSearch,
    FaTimes,
    FaUserAlt,
    FaSlideshare,
    FaQuestionCircle,
    FaCog,
    FaRegStickyNote,
    FaMoon,
    FaPowerOff,
    FaBell,
    FaTh
} from "react-icons/fa";
import { IconContext } from "react-icons";
import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { Container } from "react-bootstrap";
import Offcanvas from "react-bootstrap/Offcanvas";
import Button from "react-bootstrap/Button";
import '../css/Header.css';
import MenuCaro from "./MenuCaro";
import { useAuth } from '../Data/AuthContext';
import Search from "./Searcher";
import Notificator from "./Notificator";

const Header = () => {
    const { user, logout } = useAuth();
    const [isMobile, setIsMobile] = useState(false);
    const [showSidebar, setShowSidebar] = useState(false);
    const navigate = useNavigate();

    const goToProfile = () => {
        window.scrollTo(0, 0);
        navigate('/profile/' + user.id);
    };

    const goToNewFeed = () => {
        window.scrollTo(0, 0);
        navigate('/newsfeed');
    };

    const handleLogout = () => {
        window.location.href = `/signin`; 
        logout();
    };

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth <= 768);
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    const toggleSidebar = () => setShowSidebar(!showSidebar);

    return (
        <IconContext.Provider value={{ color: "#62B0DA", size: "20px" }}>
            {isMobile ? (
                <>
                    {/* Mobile Header */}
                    <div className="mobile-header">
                        <Button variant="link" onClick={toggleSidebar} className="menu-btn">
                            <FaTh />
                        </Button>
                        <div className="logo">
                            <img src="/images/logo.png" alt="Logo" />
                        </div>
                        <div className="mobile-profile">
                            <img src={user?.profilePicture || "images/resources/user.jpg"} alt="Profile" />
                        </div>
                    </div>

                    {/* Sidebar Offcanvas */}
                    <Offcanvas show={showSidebar} onHide={toggleSidebar} placement="start">
                        <Offcanvas.Header closeButton>
                            <Offcanvas.Title>Menu</Offcanvas.Title>
                        </Offcanvas.Header>
                        <Offcanvas.Body>
                            <ul className="mobile-menu">
                                <li><FaUserAlt /> Your Profile</li>
                                <li><FaSlideshare /> Your Friends</li>
                                <li><FaQuestionCircle /> Help</li>
                                <li><FaCog /> Settings</li>
                                <li><FaRegStickyNote /> Privacy</li>
                                <li><FaMoon /> Dark Mode</li>
                                <li onClick={handleLogout}><FaPowerOff /> Logout</li>
                            </ul>
                        </Offcanvas.Body>
                    </Offcanvas>
                </>
            ) : (
                <>
                    {/* Desktop Header */}
                    <header>
                        <Container className="header">
                            <div className="topbar stick">
                                <div className="logo" onClick={goToNewFeed}>
                                    <img src="/images/logo.png" alt="Logo" loading="lazy" />

                                </div>
                                {/* <div className="searches">
                                    <form>
                                        <input type="text" placeholder="Search..." />
                                        <button type="submit">
                                            <FaSearch />
                                        </button>
                                    </form>
                                </div> */}
                                <Search />

                                <ul className="web-elements">
                                    <li>
                                        <div className="user-dp">
                                            <a onClick={goToProfile} title="">
                                                <img alt="" src={user?.profilePicture || "images/resources/user.jpg"} />
                                                <div className="name">
                                                    <h4>{user ? `${user.firstName} ${user.lastName}` : "User Name"}</h4>
                                                </div>
                                            </a>
                                        </div>
                                    </li>
                                    <li>
                                        <Notificator />
                                    </li>
                                    <li>
                                        <a><FaTh /></a>
                                        <ul className="dropdown">
                                            {user?.role === 'ADMIN' && (
                                                <li>
                                                    <a href="/admin/dashboard">
                                                        <div className="icon"><FaUserAlt /></div>
                                                        <div className="text">Admin Pages</div>
                                                    </a>
                                                </li>
                                            )}
                                            <li>
                                                <a href="#">
                                                    <div className="icon"><FaSlideshare /></div>
                                                    <div className="text">Your Friends</div>
                                                </a>
                                            </li>
                                            <li>
                                                <a href="#">
                                                    <div className="icon"><FaQuestionCircle /></div>
                                                    <div className="text">Help</div>
                                                </a>
                                            </li>
                                            <li>
                                                <a href="/setting">
                                                    <div className="icon"><FaCog /></div>
                                                    <div className="text">Settings</div>
                                                </a>
                                            </li>
                                            <li>
                                                <a href="#">
                                                    <div className="icon"><FaRegStickyNote /></div>
                                                    <div className="text">Privacy</div>
                                                </a>
                                            </li>
                                            <li>
                                                <a href="#">
                                                    <div className="icon"><FaMoon /></div>
                                                    <div className="text">Dark Mode</div>
                                                </a>
                                            </li>
                                            <li className="logout">
                                                <a onClick={handleLogout}>
                                                    <div className="icon"><FaPowerOff /></div>
                                                    <div className="text">Logout</div>
                                                </a>
                                            </li>
                                        </ul>
                                    </li>
                                </ul>
                            </div>
                        </Container>
                    </header>
                </>
            )}
        </IconContext.Provider>
    );
};

export default Header;