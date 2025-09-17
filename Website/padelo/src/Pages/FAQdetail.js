import { FaQuestionCircle, FaChevronRight, FaFacebookF, FaPinterestP, FaInstagram, FaTwitter, FaGooglePlusG } from 'react-icons/fa';
import { useLocation, useNavigate } from 'react-router-dom';
import faqData from '../Data/FAQData';

const FAQDetail = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const title = location.state?.title || 'Default Title';

    const getAnswer = (title) => {
        const topic = faqData.topics.find(t => t.title === title);
        const faq = faqData.faqs.find(f => f.question === title);
        const relatedItem = faqData.related.find(r => r.title === title);
        return topic?.answer || faq?.answer || relatedItem?.answer || 'No answer available.';
    };

    const answer = getAnswer(title);

    const handleNavigate = (newTitle) => {
        window.scrollTo(0, 0);
        navigate('/faqdetail', { state: { title: newTitle } });
    };

    const linkStyle = { cursor: 'pointer', color: 'inherit', textDecoration: 'none' };
    const hoverStyle = { color: 'blue' };

    return (
        <>
            <section>
                <div className="gap">
                    <div className="container">
                        <div id="page-contents" className="row merged20">
                            <div className="col-lg-9">
                                <div className="main-wraper">
                                    <h4 className="main-title">{title}</h4>
                                    <div className="help-detail">
                                        <p>{answer}</p>
                                        <div className="gallery">
                                            <div className="row">
                                                <div className="col-lg-4"><div className="uk-card uk-card-default"><img src="images/resources/course-1.jpg" alt="" /></div></div>
                                                <div className="col-lg-4"><div className="uk-card uk-card-default"><img src="images/resources/course-4.jpg" alt="" /></div></div>
                                                <div className="col-lg-4"><div className="uk-card uk-card-default"><img src="images/resources/course-3.jpg" alt="" /></div></div>
                                            </div>
                                        </div>
                                        <h4>Help Tile write here</h4>
                                        <p>Nam a egestas libero, eget eleifend turpis...</p>
                                        <h4>How to find the new user</h4>
                                        <ol className="ol-list">
                                            <li>Go to your index page</li>
                                            <li>see the setting panel</li>
                                            <li>click on setting</li>
                                            <li>go to search filter</li>
                                            <li>write name and search</li>
                                        </ol>
                                        <div className="is-helpful">
                                            <span>is this topic helpful for you ?</span>
                                            <a className="button primary circle" title="" onClick={() => handleNavigate('Yes')} style={linkStyle} onMouseEnter={(e) => e.target.style.color = hoverStyle.color} onMouseLeave={(e) => e.target.style.color = linkStyle.color}>Yes</a>
                                            <a className="button primary circle" title="" onClick={() => handleNavigate('No')} style={linkStyle} onMouseEnter={(e) => e.target.style.color = hoverStyle.color} onMouseLeave={(e) => e.target.style.color = linkStyle.color}>No</a>
                                            <a className="button primary circle" title="" onClick={() => handleNavigate('Need more Help')} style={linkStyle} onMouseEnter={(e) => e.target.style.color = hoverStyle.color} onMouseLeave={(e) => e.target.style.color = linkStyle.color}>Need more Help</a>
                                            <em>80% users like this article</em>
                                        </div>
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
                                            <a title="" className="ask-qst" onClick={() => handleNavigate('Ask a question')} style={linkStyle} onMouseEnter={(e) => e.target.style.color = hoverStyle.color} onMouseLeave={(e) => e.target.style.color = linkStyle.color}>Ask a question</a>
                                        </div>
                                    </div>
                                    <div className="widget stick-widget">
                                        <h4 className="widget-title">Related Articles</h4>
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

export default FAQDetail;