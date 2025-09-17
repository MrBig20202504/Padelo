import 'bootstrap/dist/css/bootstrap.css';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Signin from './Pages/Signin';
import Signup from './Pages/Signup';
import Newsfeed from './Pages/Newsfeed';
import Headers from './Components/Header';
import { AuthProvider } from './Data/AuthContext';
import Footer from './Components/Footer';
import ForgetPassword from './Pages/ForgetPassword';
import ResetPassword from './Pages/ResetPassword';
import Profile from './Pages/Profile';
import Chat from './Pages/Chat';
import FAQ from './Pages/FAQ';
import FAQDetail from './Pages/FAQdetail';
import EmailSentConfirmation from './Pages/EmailSentConfirmation';
import ErrorComponent from './Pages/Error';
import Dashboard from './AdminPages/Dashboard';
import MenuCaro from './Components/MenuCaro';
import UserManagement from './AdminPages/UserManagement';

import './App.css';
import ShowAllNotifications from './Pages/AllNotification';
import AnonymousChat from './Pages/AnonymousChat';
import SettingsPage from './Pages/SettingPage';

function AppWrapper() {
  return (
    <>
      <AuthProvider>
        <Router>
          <App />
        </Router>
      </AuthProvider>
    </>
  )
}

function App() {
  const location = useLocation();

  const hideHeaderPaths = ['/signin', '/signup', '/forgetPassword', '/resetPassword', '/emailSentConfirmation', '/error'];
  const hideFooterPaths = ['/signin', '/signup', '/error', '/anonymous-chat', '/chat'];
  const hideMenuCaroPaths = ['/admin/dashboard', '/admin/userManage'];

  const shouldHideHeader = hideHeaderPaths.includes(location.pathname);
  const shouldHideFooter = hideFooterPaths.includes(location.pathname);
  const shouldNotBeAdmin = hideMenuCaroPaths.includes(location.pathname);

  return (
    <div className="App">
      {!shouldHideHeader && !shouldNotBeAdmin && <Headers />}
      {!shouldHideHeader && !shouldNotBeAdmin && <MenuCaro />}

      <Routes>
        <Route path="/" element={<Navigate to="/signin" replace />} />
        {/* Client */}
        <Route path="/signin" element={<Signin />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgetPassword" element={<ForgetPassword />} />
        <Route path="/resetPassword" element={<ResetPassword />} />
        <Route path="/profile/:userId" element={<Profile />} />
        <Route path="/allNotifications" element={<ShowAllNotifications />} />
        {/* <Route path="/profile/:userId" element={<OtherProfile />} /> */}
        <Route path="/newsfeed" element={<Newsfeed />} />
        <Route path="/anonymous-chat" element={<AnonymousChat />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/faqDetail" element={<FAQDetail />} />
        <Route path="/setting" element={<SettingsPage />} />
        <Route path="/emailSentConfirmation" element={<EmailSentConfirmation />} />
        <Route path="/error" element={<ErrorComponent />} />

        {/* Admin */}
        <Route path="/admin/dashboard" element={<Dashboard />} />
        <Route path="/admin/userManage" element={<UserManagement />} />

        <Route path="*" element={<Navigate to="/error" replace />} />
      </Routes>
      {!shouldHideFooter && <Footer />}
    </div>
  );
}

export default AppWrapper;

