import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, ChevronDown } from 'lucide-react';
import { COUNTRIES } from './constants/constants'; // Ensure this path is correct
import '../styles/components/SignupForm.css';

const SignupForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]);
  const [agreed, setAgreed] = useState(false);

  return (
    <div className="signup-container">
      <h2 className="signup-title">Sign up</h2>
      
      <form className="signup-form" onSubmit={(e) => e.preventDefault()}>
        
        {/* Country Selector */}
        <div className="form-group">
          <div className="input-wrapper">
            <select 
              className="country-select"
              onChange={(e) => {
                const c = COUNTRIES.find(x => x.code === e.target.value);
                if (c) setSelectedCountry(c);
              }}
              value={selectedCountry.code}
            >
              {COUNTRIES.map(c => (
                <option key={c.code} value={c.code}>{c.name}</option>
              ))}
            </select>
            <div className="select-arrow-wrapper">
              <ChevronDown size={20} />
            </div>
          </div>
        </div>

        {/* Email */}
        <div className="form-group">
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

        {/* Password */}
        <div className="form-group">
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
              className="toggle-password-btn"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {/* Name */}
        <div className="form-group">
          <div className="input-wrapper">
            <div className="input-icon">
              <User size={20} />
            </div>
            <input 
              type="text" 
              placeholder="Name"
              className="custom-input"
            />
          </div>
        </div>

        {/* Phone */}
        <div className="form-group">
          <div className="input-wrapper">
            <div className="dial-code-display">
              <ChevronDown size={16} />
              <span>{selectedCountry.dialCode}</span>
            </div>
            <input 
              type="tel" 
              placeholder="Phone number"
              className="custom-input"
            />
          </div>
        </div>

        {/* Terms & Conditions (Checkbox) */}
        <div className="terms-container">
          <label className="terms-label">
            <div className="checkbox-wrapper">
              <input 
                type="checkbox" 
                className="hidden-checkbox" 
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
              />
              <div className="custom-checkbox-box" />
              <svg className="checkmark-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <span className="terms-text">
              I confirm that I have read and agree with <a href="#" className="terms-link">Terms and Conditions</a> and <a href="#" className="terms-link">Privacy Policy</a>
            </span>
          </label>
        </div>

        {/* Submit Section */}
        <div className="signup-actions">
          <button 
            type="submit"
            disabled={!agreed}
            className={`signup-submit-btn ${agreed ? "btn-active" : "btn-disabled"}`}
          >
            Sign up
          </button>
          
          <p className="login-prompt">
            You have an account? <Link to="/login" className="login-link">Log in</Link>
          </p>
        </div>
      </form>
    </div>
  );
};

export default SignupForm;