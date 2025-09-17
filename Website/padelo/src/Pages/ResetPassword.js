import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../Data/API";

const ResetPassword = () => {
    const navigate = useNavigate();
    const ForgetPasswordURL = `${API_BASE_URL}/forgetPassword`;

    const goToSignIn = () => {
        navigate("/signin");
    };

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
                                <h4>Create a New Password</h4>
                                <form method="post">
                                    <input type="password" placeholder="New Password" required />
                                    <input type="password" placeholder="Repeat Password" required />
                                    <button className="main-btn" type="submit">Reset Password</button>
                                </form>
                                <span>
                                    Go Back To{" "}
                                    <span
                                        role="button"
                                        className="text-link"
                                        onClick={goToSignIn}
                                        style={{ cursor: "pointer", color: "#007bff" }}
                                    >
                                        Sign In
                                    </span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;
