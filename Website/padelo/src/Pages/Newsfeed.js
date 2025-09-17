import { Container } from "react-bootstrap";
import PostList from "../Components/PostList";
import CreatePost from "../Components/CreatePost";


function Newsfeed() {
  return (
    <Container>
      <section>
        <div className="gap">
          <div className="row">
            <div className="col-lg-12">
              <div id="page-contents" className="row merged20">
                <div className="col-lg-3">
                  <aside className="sidebar static left">
                    <div className="widget whitish low-opacity">
                      <img src="images/time-clock.png" alt="" />
                      <div
                        className="bg-image"
                        style={{ backgroundImage: 'url("images/resources/time-bg.jpg")' }}
                      ></div>
                      <div className="date-time">
                        <div className="realtime">
                          <span id="hours">00</span>
                          <span id="point">:</span>
                          <span id="min">00</span>
                        </div>
                        <span id="date"></span>
                      </div>
                    </div>

                    <div className="advertisment-box">
                      <h4 className=""><i className="icofont-info-circle"></i> advertisment</h4>
                      <figure>
                        <a href="#" title="Advertisment"><img
                          src="images/resources/ad-widget2.gif" alt="" /></a>
                      </figure>
                    </div>

                  </aside>
                </div>
                <div className="col-lg-6">
                  <ul className="filtr-tabs">
                    <li><a className="active" href="#" title="">Home</a></li>
                    <li><a href="#" title="">Recent</a></li>
                    <li><a href="#" title="">Favourit</a></li>
                  </ul>
                  {/* Cteate new post area */}
                  <CreatePost/>

                  {/* Post list area */}
                  <PostList />

                  <div className="loadmore">
                    <div className="sp sp-bars"></div>
                  </div>
                </div>
                <div className="col-lg-3">
                  <aside className="sidebar static right">
                    <div className="widget">
                      <h4 className="widget-title">Suggested friends</h4>
                      <div className="sug-caro">
                        <div className="friend-box">
                          <figure>
                            <img alt="" src="images/resources/sidebar-info.jpg" />
                            <span>Members: 505K</span>
                          </figure>
                          <div className="frnd-meta">
                            <img alt="" src="images/resources/frnd-figure2.jpg" />
                            <div className="frnd-name">
                              <a title="" href="#">Social Research</a>
                              <span>@biolabest</span>

                            </div>
                            <a className="main-btn2" href="#" title="">Join Community</a>
                          </div>
                        </div>
                        <div className="friend-box">
                          <figure>
                            <img alt="" src="images/resources/sidebar-info2.jpg" />
                            <span>Members: 505K</span>
                          </figure>
                          <div className="frnd-meta">
                            <img alt="" src="images/resources/frnd-figure3.jpg" />
                            <div className="frnd-name">
                              <a title="" href="#">Bio Labest Group</a>
                              <span>@biolabest</span>

                            </div>
                            <a className="main-btn2" href="#" title="">Join Community</a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </aside>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Container>
  );
}

export default Newsfeed;