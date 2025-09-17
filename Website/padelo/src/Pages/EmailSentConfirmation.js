import { useNavigate } from "react-router-dom";

const EmailSentConfirmation = () => {
  const navigate = useNavigate();

  return (
    <div className="gray-bg">
      <div className="container">
        <div className="row justify-content-md-center">
          <div className="col-lg-8">
            <div className="forget-password">
              <figure className="logo">
                <img src="../images/logo.png" alt="Logo" />
              </figure>
              <div className="pass-form">
                <div className="confirmation-message">
                  <h4>Check Your Email</h4>
                  <p>We've sent a reset password link to your email.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailSentConfirmation;