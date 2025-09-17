import { FaHome, FaSearch, FaQuestionCircle, FaChevronRight, FaCogs, FaGavel, FaBuilding, FaTools, FaShieldAlt, FaShoppingCart } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import Accordion from 'react-bootstrap/Accordion';
import faqData from '../Data/FAQData';

const iconMap = { FaCogs: <FaCogs />, FaGavel: <FaGavel />, FaBuilding: <FaBuilding />, FaTools: <FaTools />, FaShieldAlt: <FaShieldAlt />, FaShoppingCart: <FaShoppingCart /> };

const FAQ = () => {
    const navigate = useNavigate();
    const handleNavigate = (title) => {
        window.scrollTo(0, 0);
        navigate('/faqdetail', { state: { title } });
    };
    const linkStyle = { cursor: 'pointer', color: 'inherit', textDecoration: 'none' };
    const hoverStyle = { color: 'blue' };

    return (
        <>
            <section>
                <div className="gap no-bottom help-bg">
                    <div className="container">
                        <div className="row">
                            <div className="col-lg-12">
                                <div className="search-section">
                                    <h1>How can we help you?</h1>
                                    <form method="post">
                                        <input type="text" placeholder="Describe Your Issue" />
                                        <button><FaSearch /></button>
                                    </form>
                                    <p>The effortless support team is available for you 24/7.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <figure className="bottom-image"><img src="images/bg-4.png" alt="" /></figure>
                </div>
            </section>
            <section>
                <div className="gap">
                    <div className="container">
                        <div className="row" id="page-contents">
                            <div className="col-lg-9">
                                <div className="main-wraper">
                                    <h4 className="main-title">Browse Help Topics</h4>
                                    <div className="row col-xs-6">
                                        {faqData.topics.map((topic, i) => (
                                            <div key={i} className="col-lg-4 col-md-4 col-sm-4">
                                                <div className="help-topic">
                                                    <span>{iconMap[topic.icon]}</span>
                                                    <a title="" onClick={() => handleNavigate(topic.title)} style={linkStyle} onMouseEnter={(e) => e.target.style.color = hoverStyle.color} onMouseLeave={(e) => e.target.style.color = linkStyle.color}>{topic.title}</a>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="main-wraper">
                                    <h4 className="main-title">FAQ'S</h4>
                                    <p><FaQuestionCircle /> What are you struggling right now, what we can help with?</p>
                                    <div className="question-collaps">
                                        <Accordion defaultActiveKey="0">
                                            {faqData.faqs.map((faq, i) => (
                                                <Accordion.Item key={i} eventKey={i.toString()}>
                                                    <Accordion.Header>{faq.question}</Accordion.Header>
                                                    <Accordion.Body>
                                                        <p>{faq.answer}</p>
                                                        <ul className="help-qst">
                                                            {faqData.related.map((rel, j) => (
                                                                <li key={j}><a title="" onClick={() => handleNavigate(rel.title)} style={linkStyle} onMouseEnter={(e) => e.target.style.color = hoverStyle.color} onMouseLeave={(e) => e.target.style.color = linkStyle.color}>{rel.title}</a></li>
                                                            ))}
                                                        </ul>
                                                    </Accordion.Body>
                                                </Accordion.Item>
                                            ))}
                                        </Accordion>
                                    </div>
                                </div>
                            </div>
                            <div className="col-lg-3">
                                <aside className="sidebar static right">
                                    <div className="widget">
                                        <h4 className="widget-title">Ask Research Question?</h4>
                                        <div className="ask-question">
                                            <FaQuestionCircle />
                                            <h6>Ask questions in Q&A to get help from experts in your field.</h6>
                                            <a title="" onClick={() => handleNavigate('Ask a question')} className="ask-qst" style={linkStyle} onMouseEnter={(e) => e.target.style.color = hoverStyle.color} onMouseLeave={(e) => e.target.style.color = linkStyle.color}>Ask a question</a>
                                        </div>
                                    </div>
                                    <div className="widget stick-widget">
                                        <h4 className="widget-title">Popular Articles</h4>
                                        <ul className="pop-articles">
                                            {faqData.related.map((article, i) => (
                                                <li key={i}><FaChevronRight /><a title="" onClick={() => handleNavigate(article.title)} style={linkStyle} onMouseEnter={(e) => e.target.style.color = hoverStyle.color} onMouseLeave={(e) => e.target.style.color = linkStyle.color}>{article.title}</a></li>
                                            ))}
                                        </ul>
                                    </div>
                                </aside>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default FAQ;