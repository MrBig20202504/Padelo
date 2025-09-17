import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { API_BASE_URL } from "../Data/API";
import { useForm } from 'react-hook-form';

const ForgetPassword = () => {
    const [isPasswordReset, setIsPasswordReset] = useState(false);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const forgetForm = useForm();
    const resetForm = useForm();

    const onForgetSubmit = async (data) => {
        try {
            const res = await fetch(`${API_BASE_URL}/forgot-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
                credentials: 'include'
            });
            if (res.ok) navigate("/emailSentConfirmation");
            else alert("Error sending reset email");
        } catch (err) {
            alert("Error: " + err.message);
        }
    };

    const onResetSubmit = async (data) => {
        try {
            const res = await fetch(`${API_BASE_URL}/reset-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token, newPassword: data.newPassword }),
                credentials: 'include'
            });
            if (res.ok) setIsPasswordReset(true);
            else alert("Error resetting password");
        } catch (err) {
            alert("Error: " + err.message);
        }
    };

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
                                {token ? (
                                    isPasswordReset ? (
                                        <div className="confirmation-message">
                                            <h4>Password Reset Successful</h4>
                                            <p>Your password has been updated.</p>
                                            <button className="main-btn" onClick={goToSignIn}>
                                                Go to Sign In
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <h4>Reset Password</h4>
                                            <form onSubmit={resetForm.handleSubmit(onResetSubmit)}>
                                                <label>
                                                    <i className="icofont-lock"></i>
                                                </label>
                                                <input
                                                    type="password"
                                                    placeholder="New Password"
                                                    {...resetForm.register("newPassword", {
                                                        required: "New password is required",
                                                        minLength: { value: 8, message: "Password must be at least 8 characters" },
                                                        validate: {
                                                            hasLetter: (value) => /[a-zA-Z]/.test(value) || "Password must include letters",
                                                            hasNumber: (value) => /\d/.test(value) || "Password must include numbers",
                                                            hasSpecial: (value) => /[!@#$%^&*(),.?":{}|<>]/.test(value) || "Password must include special characters"
                                                        }
                                                    })}
                                                />
                                                <p style={{ 
                                                    color: 'red', 
                                                    height: '1.5em', 
                                                    visibility: resetForm.formState.errors.newPassword ? 'visible' : 'hidden' 
                                                }}>
                                                    {resetForm.formState.errors.newPassword?.message || ' '}
                                                </p>
                                                <label>
                                                    <i className="icofont-lock"></i>
                                                </label>
                                                <input
                                                    type="password"
                                                    placeholder="Confirm New Password"
                                                    {...resetForm.register("confirmPassword", {
                                                        required: "Confirm password is required",
                                                        validate: (value) => value === resetForm.watch("newPassword") || "Passwords do not match"
                                                    })}
                                                />
                                                <p style={{ 
                                                    color: 'red', 
                                                    height: '1.5em', 
                                                    visibility: resetForm.formState.errors.confirmPassword ? 'visible' : 'hidden' 
                                                }}>
                                                    {resetForm.formState.errors.confirmPassword?.message || ' '}
                                                </p>
                                                <button className="main-btn" type="submit">
                                                    Set New Password
                                                </button>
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
                                        </>
                                    )
                                ) : (
                                    <>
                                        <h4>Request a Password Reset</h4>
                                        <form onSubmit={forgetForm.handleSubmit(onForgetSubmit)}>
                                            <label>
                                                <i className="icofont-envelope"></i>
                                            </label>
                                            <input
                                                type="email"
                                                placeholder="Email Address"
                                                {...forgetForm.register("email", { required: "Email is required" })}
                                            />
                                            <p style={{ 
                                                color: 'red', 
                                                height: '1.5em', 
                                                visibility: forgetForm.formState.errors.email ? 'visible' : 'hidden' 
                                            }}>
                                                {forgetForm.formState.errors.email?.message || ' '}
                                            </p>
                                            <button className="main-btn" type="submit">
                                                Reset Password
                                            </button>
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
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForgetPassword;