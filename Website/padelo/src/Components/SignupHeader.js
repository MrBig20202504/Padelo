import React from 'react';

const SignupHeader = () => {
    return (
        <>
            <div className="signup-header">
                {/* Decorative background elements */}
                <div className="bg-decoration-1"></div>
                <div className="bg-decoration-2"></div>

                {/* Sparkle decorations */}
                <div className="sparkle-1">✨</div>
                <div className="sparkle-2">⭐</div>

                {/* Main content */}
                <div className="header-content">
                    {/* Icon container */}
                    <div className="logo-container">
                        <img src="/images/logo.png" alt="Logo" className="sign-up-logo" />
                    </div>

                    {/* Text content */}
                    <h2 className="main-title">Create your account</h2>
                    <p className="subtitle">Join our community</p>

                    {/* Optional description */}
                    <div className="description">Start your journey with us today</div>
                </div>
            </div>
            <style>
                {`

          .sign-up-logo {
            max-height: 150px;
            max-width: 150px;
            width: auto;
            height: auto;
            object-fit: contain;
            filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.1));
          }

           .logo-container {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: fit-content;
            height: auto;
            background-color: white;
            backdrop-filter: blur(8px);
            border-radius: 50%;
            margin-bottom: 1rem;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
          }
        
          .signup-header {
            position: relative;
            background: linear-gradient(135deg, #2563eb, #9333ea, #4338ca);
            padding: 2rem;
            border-radius: 0.75rem 0.75rem 0 0;
            overflow: hidden;
            text-align: center;
            margin: 0 auto;
          }

          .bg-decoration-1 {
            position: absolute;
            top: 0;
            right: 0;
            width: 8rem;
            height: 8rem;
            background-color: rgba(255, 255, 255, 0.1);
            border-radius: 50%;
            transform: translate(4rem, -4rem);
          }

          .bg-decoration-2 {
            position: absolute;
            bottom: 0;
            left: 0;
            width: 6rem;
            height: 6rem;
            background-color: rgba(255, 255, 255, 0.05);
            border-radius: 50%;
            transform: translate(-3rem, 3rem);
          }

          .sparkle-1 {
            position: absolute;
            top: 1rem;
            right: 2rem;
            color: rgba(253, 224, 71, 0.6);
            width: 1.25rem;
            height: 1.25rem;
            font-size: 1.25rem;
          }

          .sparkle-2 {
            position: absolute;
            top: 3rem;
            left: 3rem;
            color: rgba(249, 168, 212, 0.4);
            width: 0.75rem;
            height: 0.75rem;
            font-size: 0.75rem;
          }

          .header-content {
            position: relative;
            z-index: 10;
          }

          .main-icon {
            width: 2rem;
            height: 2rem;
            color: white;
          }

          .main-title {
            font-size: 1.875rem;
            font-weight: 700;
            color: white;
            margin-bottom: 0.5rem;
            line-height: 1.2;
          }

          .subtitle {
            color: rgba(219, 234, 254, 0.8);
            font-size: 1.125rem;
            margin-bottom: 0.75rem;
          }

          .description {
            font-size: 0.875rem;
            color: rgba(219, 234, 254, 0.6);
          }

          @media (max-width: 640px) {
            .signup-header {
              padding: 1.5rem;
              border-radius: 0.5rem 0.5rem 0 0;
            }
            
            .main-title {
              font-size: 1.5rem;
            }
            
            .subtitle {
              font-size: 1rem;
            }

            .sign-up-logo {
              max-height: 50px;
              max-width: 50px;
            }

            .logo-container {
              width: 4rem;
              height: 4rem;
            }
          }
        `}
            </style>
        </>
    );
};

export default SignupHeader;