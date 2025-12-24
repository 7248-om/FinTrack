import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginForm from '../src/components/LoginForm';
import AuthLayout from '../src/components/AuthLayout';
import SignupForm from '../src/components/SignupForm';
import ForgotPasswordForm from '../src/components/ForgotPasswordForm';  

const Auth = () => {
  return (
    /* No Router tags here! */
    <Routes>
      <Route element={<AuthLayout />}>
        {/* These become relative to /auth */}
        <Route index element={<Navigate to="login" replace />} />
        <Route path="login" element={<LoginForm />} />
        <Route path="signup" element={<SignupForm />} />
        <Route path="forgot-password" element={<ForgotPasswordForm />} />
      </Route>
    </Routes>
  );
};

export default Auth;