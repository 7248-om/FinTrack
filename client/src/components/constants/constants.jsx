import React from 'react';

export const BRAND_COLOR = '#ff3b1d';

export const COUNTRIES = [
  // India is first, making it the default in your SignupForm (useState(COUNTRIES[0]))
  { name: 'India', code: 'IN', flag: '🇮🇳', dialCode: '+91' },
  { name: 'United Kingdom', code: 'GB', flag: '🇬🇧', dialCode: '+44' },
  { name: 'United States', code: 'US', flag: '🇺🇸', dialCode: '+1' },
  { name: 'Canada', code: 'CA', flag: '🇨🇦', dialCode: '+1' },
  { name: 'Germany', code: 'DE', flag: '🇩🇪', dialCode: '+49' },
  { name: 'France', code: 'FR', flag: '🇫🇷', dialCode: '+33' },
  { name: 'Australia', code: 'AU', flag: '🇦🇺', dialCode: '+61' },
  { name: 'Turkey', code: 'TR', flag: '🇹🇷', dialCode: '+90' },
  { name: 'Poland', code: 'PL', flag: '🇵🇱', dialCode: '+48' },
  { name: 'Brazil', code: 'BR', flag: '🇧🇷', dialCode: '+55' },
  { name: 'Japan', code: 'JP', flag: '🇯🇵', dialCode: '+81' },
  { name: 'China', code: 'CN', flag: '🇨🇳', dialCode: '+86' },
];
export const CATEGORIES = [
  { name: 'Food', icon: '🍔' },
  { name: 'Transport', icon: '🚗' },
  { name: 'Shopping', icon: '🛍️' },
  { name: 'Housing', icon: '🏠' },
  { name: 'Entertainment', icon: '🎬' },
  { name: 'Health', icon: '🏥' },
  { name: 'Utilities', icon: '⚡' },
  { name: 'Education', icon: '📚' },
  { name: 'Others', icon: '📦' },
];

export const INITIAL_BUDGETS = [
  {
    id: '1',
    category: 'Food',
    icon: '🍔',
    limit: 5000,
    spent: 3400,
    period: 'MONTHLY',
    alertThreshold: 80
  },
  {
    id: '2',
    category: 'Transport',
    icon: '🚗',
    limit: 2000,
    spent: 1850,
    period: 'WEEKLY',
    alertThreshold: 90
  },
  {
    id: '3',
    category: 'Entertainment',
    icon: '🎬',
    limit: 1500,
    spent: 400,
    period: 'MONTHLY',
    alertThreshold: 75
  }
];
export const JetonLogo = () => (
  <svg width="120" height="40" viewBox="0 0 400 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <text 
      x="0" 
      y="90" 
      fontFamily="Arial, sans-serif" 
      fontWeight="bold" 
      fontSize="90" 
      fill="#000000"
    >
      quantora
    </text>
  </svg>
);