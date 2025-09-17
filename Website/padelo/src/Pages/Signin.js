import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../Data/AuthContext';
import { FiMail, FiLock } from 'react-icons/fi';
import { API_BASE_URL } from '../Data/API';
import { getFCMToken } from '../Data/Firebase';

const CONFIRM = new URL(window.location.href).searchParams.get('token');

function Signin() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState({ show: false, message: '', variant: 'danger' });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        if (alert.show) setAlert({ show: false, message: '', variant: 'danger' });
    };

    useEffect(() => {
        if (CONFIRM) {
            const confirmToken = async () => {
                try {
                    const response = await fetch(`${API_BASE_URL}/confirm?token=${CONFIRM}`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                    });

                    const result = await response.json();
                    if (result.status === 'success') {
                        setAlert({ show: true, message: 'Token confirmed successfully.', variant: 'success' });
                    }
                } catch (error) {
                    setAlert({ show: true, message: 'Error confirming token.', variant: 'danger' });
                }
            };
            confirmToken();
        }
    }, []);

    const validateToken = async (token) => {
        try {
            const response = await fetch(`${API_BASE_URL}/introspect`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ token })
            });

            const result = await response.json();
            return result.status === 'success' && result.data.valid;
        } catch (validationError) {
            console.error('Token validation error:', validationError);
            return false;
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setAlert({ show: false, message: '', variant: 'danger' });
        const notiToken = await getFCMToken();

        try {
            const response = await fetch(`${API_BASE_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password,
                    notificationToken: notiToken
                })
            });

            const result = await response.json();

            if (result.status === 'success' && result.data.authenticated) {
                const token = result.data.token;

                const isTokenValid = await validateToken(token);

                if (isTokenValid) {
                    login(result.data.user, token);
                    navigate('/newsfeed');
                } else {
                    setAlert({ show: true, message: 'Authentication failed. Please try again.', variant: 'danger' });
                }
            } else {
                setAlert({ show: true, message: result.message || 'Login failed. Please check your credentials.', variant: 'danger' });
            }
        } catch (loginError) {
            console.error('Login error:', loginError);
            setAlert({ show: true, message: 'Wrong password or email, please try again.', variant: 'danger' });
        } finally {
            setLoading(false);
        }
    };

    const goToSignup = () => {
        navigate('/signup');
    };

    const goToForgetPassword = () => {
        navigate('/forgetPassword');
    };

    return (
        <div className="container-fluid vh-100">
            <div className="row h-100">
                {/* Left Side - Welcome Carousel */}
                <div className="col-lg-5 d-none d-lg-flex align-items-center justify-content-center position-relative overflow-hidden p-4">
                    <div className="bluesh high-opacity">
                        <div className="verticle-center">
                            <div className="welcome-note">
                                <div className='signin-logo-bg'>
                                    <img src="/images/logo.png" alt="Logo" className="signin-logo" />
                                </div>
                                <h1>Welcome to Padelo</h1>
                                <p>
                                    We built Padelo for people who value real connections over follower counts. Whether you're naturally introverted or just tired of surface-level interactions, this is your space to be genuinely yourself.
                                    Share your thoughts, connect with people who share your hobbies, and discover conversations that matter.
                                </p>
                            </div>
                            <div className="bg-image" style={{ backgroundImage: "url(images/resources/login-bg.png)" }}></div>
                        </div>
                    </div>
                </div>

                {/* Right Side - Login Form */}
                <div className="col-lg-7 d-flex align-items-center justify-content-center bg-light">
                    <div className="w-100" style={{ maxWidth: '400px' }}>
                        {alert.show && (
                            <div
                                className={`toast-notification ${alert.variant}`}
                                role="alert"
                                aria-live="assertive"
                                aria-atomic="true"
                            >
                                <div className="toast-body">
                                    {alert.message}
                                    <button
                                        type="button"
                                        className="btn-close"
                                        onClick={() => setAlert({ show: false, message: '', variant: 'danger' })}
                                        aria-label="Close"
                                    ></button>
                                </div>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="needs-validation text-start" noValidate>
                            <div className="mb-3">
                                <label htmlFor="email" className="form-label">Email</label>
                                <div className="input-group">
                                    <span className="input-group-text">
                                        <FiMail size={16} />
                                    </span>
                                    <input
                                        type="email"
                                        className="form-control"
                                        id="email"
                                        name="email"
                                        placeholder="Enter your email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        required
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            <div className="mb-3">
                                <label htmlFor="password" className="form-label">Password</label>
                                <div className="input-group">
                                    <span className="input-group-text">
                                        <FiLock size={16} />
                                    </span>
                                    <input
                                        type="password"
                                        className="form-control"
                                        id="password"
                                        name="password"
                                        placeholder="••••••••••"
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        required
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <div className="form-check">
                                    <input className="form-check-input" type="checkbox" id="rememberMe" defaultChecked />
                                    <label className="form-check-label" htmlFor="rememberMe">
                                        Remember Me
                                    </label>
                                </div>
                                <a onClick={goToForgetPassword}
                                    className="text-decoration-none small"
                                    role="button"
                                    tabIndex={0}
                                    aria-label="Forgot password"
                                    style={{ cursor: 'pointer' }}>Forgot password?</a>
                            </div>

                            <button
                                className="btn btn-primary w-100 mb-3"
                                type="submit"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                        Signing in...
                                    </>
                                ) : (
                                    'Login'
                                )}
                            </button>

                            <p className="text-center small">
                                Don't have an account?
                                <button
                                    type="button"
                                    onClick={goToSignup}
                                    className="btn btn-link p-0 ms-1 text-decoration-none"
                                    style={{ verticalAlign: 'baseline' }}
                                    disabled={loading}
                                >
                                    Sign up
                                </button>
                            </p>
                        </form>

                        <div className="mb-4">
                            <button className="btn btn-outline-danger w-100" disabled={loading}>
                                Continue with Google
                            </button>
                        </div>

                        <div className="mb-4">
                            <div className="d-flex gap-3 align-items-center">
                                <a href="#" className="text-decoration-none d-flex gap-3">
                                    <h6 className="text-muted mb-3">Download Apps</h6>
                                    <img
                                        src="/images/google-play.svg"
                                        alt="Google Play"
                                        style={{ height: "20px" }}
                                    />
                                </a>
                            </div>
                        </div>

                        <p className="text-center small text-muted">
                            By signing up you are accepting the
                            <a href="#" className="text-decoration-none"> Terms of Service</a>,
                            <a href="#" className="text-decoration-none"> Privacy Policy</a> and use of
                            <a href="#" className="text-decoration-none"> Cookies</a>.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Signin;