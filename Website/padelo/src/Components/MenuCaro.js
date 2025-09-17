import { useNavigate, useLocation } from "react-router-dom";
import { FaBolt, FaComments, FaQuestionCircle, FaBook } from "react-icons/fa";
import { Container } from "react-bootstrap";
import { IconContext } from "react-icons";
const MenuCaro = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const goToNewsfeed = (e) => {
    e.preventDefault();
    navigate('/newsfeed');
  };

  const goToChat = (e) => {
    e.preventDefault();
    window.scrollTo(0, 0);
    navigate('/chat');
  };

  const goToAnonymousChat = (e) => {
    e.preventDefault();
    window.scrollTo(0, 0);
    navigate('/anonymous-chat');
  };

  const goToFAQ = (e) => {
    e.preventDefault();
    window.scrollTo(0, 0);
    navigate('/faq');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <Container>
      <IconContext.Provider value={{ color: "#62B0DA", size: "20px" }}>
        <div className="menu-caro">
          <div className="page-caro">
            <div className="link-item">
              <a
                className={isActive('/newsfeed') ? 'active' : ''}
                href="/newsfeed"
                onClick={goToNewsfeed}
                title=""
              >
                <FaBolt />
                <p>Newsfeed</p>
              </a>
            </div>

            <div className="link-item">
              <a
                className={isActive('/chat') ? 'active' : ''}
                href="/chat"
                onClick={goToChat}
                title=""
              >
                <FaComments />
                <p>Chat</p>
              </a>
            </div>

            <div className="link-item">
              <a
                className={isActive('/anonymous-chat') ? 'active' : ''}
                href="/anonymous-chat"
                onClick={goToAnonymousChat}
                title=""
              >
                <FaComments />
                <p>Anonymous Chat</p>
              </a>
            </div>

            <div className="link-item">
              <a
                className={isActive('/faq') ? 'active' : ''}
                href="/faq"
                onClick={goToFAQ}
                title=""
              >
                <FaBook />
                <p>FAQ</p>
              </a>
            </div>
          </div>
        </div>
      </IconContext.Provider>
    </Container>
  );
};

export default MenuCaro;