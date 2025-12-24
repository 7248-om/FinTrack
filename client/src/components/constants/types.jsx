export const AuthMode = {
  LOGIN: 'login',
  SIGNUP: 'signup'
};
// Reference for UserProfile structure
export const INITIAL_USER_STATE = {
  id: '',
  name: '',
  email: '',
  phone: '',
  role: 'User', // 'User' | 'Admin' | 'Auditor'
  isEmailVerified: false,
  currency: 'USD', // 'USD' | 'EUR' | 'INR' | 'GBP'
  isTwoFactorEnabled: false,
  avatarUrl: null
};

// Reference for SecurityScore structure
export const DEFAULT_SECURITY_SCORE = {
  score: 0,
  label: '',
  recommendations: []
};