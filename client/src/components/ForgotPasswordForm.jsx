import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ShieldCheck, CheckCircle2, ArrowLeft } from 'lucide-react';
import '../styles/components/ForgotPasswordForm.css';

const ForgotPasswordForm = () => {
  const [step, setStep] = useState('REQUEST'); // 'REQUEST' | 'VERIFY' | 'RESET' | 'SUCCESS'
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleNext = (e) => {
    e.preventDefault();
    if (step === 'REQUEST') setStep('VERIFY');
    else if (step === 'VERIFY') setStep('RESET');
    else if (step === 'RESET') setStep('SUCCESS');
  };

  const renderStep = () => {
    switch (step) {
      case 'REQUEST':
        return (
          <div className="forgot-password-step">
             <Link to="/auth/login" className="back-link">
              <ArrowLeft size={16} />
              Back to Sign In
            </Link>
            <h2 className="step-title">Forgot Password</h2>
            <p className="step-description">Enter your email address and we'll send you an OTP to reset your password.</p>
            
            <form className="step-form" onSubmit={handleNext}>
              <div className="input-group">
                <div className="input-wrapper">
                  <div className="input-icon">
                    <Mail size={20} />
                  </div>
                  <input 
                    required
                    type="email" 
                    placeholder="Email Address"
                    className="custom-input"
                  />
                </div>
              </div>
              <button type="submit" className="primary-submit-btn">
                Send OTP
              </button>
            </form>
          </div>
        );

      case 'VERIFY':
        return (
          <div className="forgot-password-step">
            <h2 className="step-title">Verify Identity</h2>
            <p className="step-description">We've sent a verification code to your email. Please enter it below.</p>
            
            <form className="step-form" onSubmit={handleNext}>
              <div className="input-group">
                <div className="input-wrapper">
                  <div className="input-icon">
                    <ShieldCheck size={20} />
                  </div>
                  <input 
                    required
                    type="text" 
                    maxLength={6}
                    placeholder="6-digit code"
                    className="custom-input otp-input"
                  />
                </div>
              </div>
              <div className="button-stack">
                <button type="submit" className="primary-submit-btn">
                  Verify OTP
                </button>
                <button 
                  type="button"
                  onClick={() => setStep('REQUEST')}
                  className="text-link-btn"
                >
                  Resend Code
                </button>
              </div>
            </form>
          </div>
        );

      case 'RESET':
        return (
          <div className="forgot-password-step">
            <h2 className="step-title">Create New Password</h2>
            <p className="step-description">Set a secure password for your account.</p>
            
            <form className="step-form-compact" onSubmit={handleNext}>
              <div className="input-group">
                <div className="input-wrapper">
                  <div className="input-icon">
                    <Lock size={20} />
                  </div>
                  <input 
                    required
                    type={showPassword ? 'text' : 'password'} 
                    placeholder="New Password"
                    className="custom-input"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="input-action-btn"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div className="input-group">
                <div className="input-wrapper">
                  <div className="input-icon">
                    <Lock size={20} />
                  </div>
                  <input 
                    required
                    type={showConfirmPassword ? 'text' : 'password'} 
                    placeholder="Confirm New Password"
                    className="custom-input"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="input-action-btn"
                  >
                    {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div className="submit-section">
                <button type="submit" className="primary-submit-btn">
                  Update Password
                </button>
              </div>
            </form>
          </div>
        );

      case 'SUCCESS':
        return (
          <div className="forgot-password-step success-step">
            <div className="success-icon-wrapper">
              <CheckCircle2 size={48} className="success-icon" />
            </div>
            <h2 className="step-title">Password Reset</h2>
            <p className="step-description">Your password has been successfully reset. You can now log in with your new credentials.</p>
            
            <Link to="/auth/login" className="primary-submit-btn block-link">
              Go to Login
            </Link>
          </div>
        );
    }
  };

  return <div className="forgot-password-container">{renderStep()}</div>;
};

export default ForgotPasswordForm;