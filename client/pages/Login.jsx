import React, { useState } from "react";
import "../src/styles/pages/Login.css";

function Login() {
  const [isRightPanelActive, setIsRightPanelActive] = useState(false);

  return (
    <div className="login-wrapper">
      <div
        className={`login-card ${isRightPanelActive ? "right-panel-active" : ""}`}
        id="login-card"
      >
        {/* Sign Up Container */}
        <div className="login-form-container sign-up-container">
          <form className="login-form" action="#">
            <h1 className="login-title">Create Account</h1>
            <div className="login-social-container">
              <a href="#" className="login-social-icon">
                <i className="fab fa-facebook-f"></i>
              </a>
              <a href="#" className="login-social-icon">
                <i className="fab fa-google-plus-g"></i>
              </a>
              <a href="#" className="login-social-icon">
                <i className="fab fa-linkedin-in"></i>
              </a>
            </div>
            <span className="login-span">or use your email for registration</span>
            <input className="login-input" type="text" placeholder="Name" />
            <input className="login-input" type="email" placeholder="Email" />
            <input
              className="login-input"
              type="password"
              placeholder="Password"
            />
            <button className="login-btn">Sign Up</button>
          </form>
        </div>

        {/* Sign In Container */}
        <div className="login-form-container sign-in-container">
          <form className="login-form" action="#">
            <h1 className="login-title">Sign in</h1>
            <div className="login-social-container">
              <a href="#" className="login-social-icon">
                <i className="fab fa-facebook-f"></i>
              </a>
              <a href="#" className="login-social-icon">
                <i className="fab fa-google-plus-g"></i>
              </a>
              <a href="#" className="login-social-icon">
                <i className="fab fa-linkedin-in"></i>
              </a>
            </div>
            <span className="login-span">or use your account</span>
            <input className="login-input" type="email" placeholder="Email" />
            <input
              className="login-input"
              type="password"
              placeholder="Password"
            />
            <a href="#" className="login-anchor">
              Forgot your password?
            </a>
            <button className="login-btn">Sign In</button>
          </form>
        </div>

        {/* Overlay Container */}
        <div className="login-overlay-container">
          <div className="login-overlay">
            {/* Left Overlay Panel (Visible when Sign Up is active) */}
            <div className="login-overlay-panel login-overlay-left">
              <h1 className="login-title">Welcome Back!</h1>
              <p className="login-paragraph">
                To keep connected with us please login with your personal info
              </p>
              <button
                className="login-btn ghost"
                onClick={() => setIsRightPanelActive(false)}
              >
                Sign In
              </button>
            </div>

            {/* Right Overlay Panel (Visible when Sign In is active) */}
            <div className="login-overlay-panel login-overlay-right">
              <h1 className="login-title">Hello, Friend!</h1>
              <p className="login-paragraph">
                Enter your personal details and start journey with us
              </p>
              <button
                className="login-btn ghost"
                onClick={() => setIsRightPanelActive(true)}
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;