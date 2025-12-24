import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import '../styles/components/LoginForm.css'; // Make sure to import the CSS file

const LoginForm = () => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="login-container">
      <h2 className="login-title">Sign In</h2>
      
      <form className="login-form" onSubmit={(e) => e.preventDefault()}>
        {/* Email Field */}
        <div className="input-group">
          <div className="input-wrapper">
            <div className="input-icon">
              <Mail size={20} />
            </div>
            <input 
              type="email" 
              placeholder="Email"
              className="custom-input"
            />
          </div>
        </div>

        {/* Password Field */}
        <div className="input-group">
          <div className="input-wrapper">
            <div className="input-icon">
              <Lock size={20} />
            </div>
            <input 
              type={showPassword ? 'text' : 'password'} 
              placeholder="Password"
              className="custom-input"
            />
            <button 
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="password-toggle-btn"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          <div className="forgot-password-container">
            <Link to="/forgot-password" className="text-sm text-[#ff3b1d] font-semibold hover:underline">Forgot password?</Link>
          </div>
        </div>

        {/* Actions */}
        <div className="form-actions">
           <p className="signup-prompt">
            Don't have an account? <Link to="/signup" className="signup-link">Sign up</Link>
          </p>
          <button 
            type="submit"
            className="submit-btn"
          >
            Log in
          </button>
        </div>
      </form>
    </div>
  );
};

export default LoginForm;