// server/middleware/demo.js
import User from '../models/User.js';

// Middleware to check if user is a demo user
export const isDemoUser = (req, res, next) => {
  if (req.user && req.user.isDemo) {
    req.isDemo = true;
  } else {
    req.isDemo = false;
  }
  next();
};

// Middleware to prevent certain actions for demo users
export const restrictDemoActions = (actions = []) => {
  return (req, res, next) => {
    if (req.user && req.user.isDemo) {
      const method = req.method.toLowerCase();
      const restrictedActions = Array.isArray(actions) ? actions : [actions];
      
      if (restrictedActions.includes(method) || restrictedActions.includes('all')) {
        return res.status(403).json({
          success: false,
          message: 'This action is not allowed in demo mode. Please create a real account to access this feature.',
          error: {
            code: 'DEMO_RESTRICTION',
            demoMode: true
          }
        });
      }
    }
    next();
  };
};

// Middleware to add demo warnings to responses
export const addDemoWarning = (req, res, next) => {
  if (req.user && req.user.isDemo) {
    const originalJson = res.json;
    res.json = function(data) {
      if (data && typeof data === 'object' && data.success !== false) {
        data.demo = {
          active: true,
          expiresAt: req.user.demoExpiresAt,
          message: 'You are using demo mode. Data will be reset periodically.',
          limitations: [
            'Email notifications disabled',
            'Data export limited',
            'Account settings restricted',
            'Session expires in 2 hours'
          ]
        };
      }
      return originalJson.call(this, data);
    };
  }
  next();
};

// Middleware to check demo user expiration
export const checkDemoExpiration = async (req, res, next) => {
  if (req.user && req.user.isDemo) {
    const now = new Date();
    if (req.user.demoExpiresAt && req.user.demoExpiresAt < now) {
      // Demo session has expired
      return res.status(401).json({
        success: false,
        message: 'Demo session has expired. Please start a new demo session or create a real account.',
        error: {
          code: 'DEMO_EXPIRED',
          demoMode: true
        }
      });
    }
  }
  next();
};

// Middleware to limit demo user data queries (prevent overwhelming DB)
export const limitDemoQueries = (req, res, next) => {
  if (req.user && req.user.isDemo) {
    // Limit pagination for demo users
    if (req.query.limit) {
      const limit = parseInt(req.query.limit);
      if (limit > 100) {
        req.query.limit = '100';
      }
    }
    
    // Limit date ranges for demo users
    if (req.query.startDate) {
      const startDate = new Date(req.query.startDate);
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
      
      if (startDate < threeMonthsAgo) {
        req.query.startDate = threeMonthsAgo.toISOString();
      }
    }
  }
  next();
};

// Demo-specific validation middleware
export const validateDemoUser = async (req, res, next) => {
  try {
    if (req.user && req.user.isDemo) {
      // Refresh user data to check expiration
      const currentUser = await User.findById(req.user._id);
      if (!currentUser) {
        return res.status(401).json({
          success: false,
          message: 'Demo user not found. Please start a new demo session.',
          error: {
            code: 'DEMO_USER_NOT_FOUND',
            demoMode: true
          }
        });
      }
      
      // Update req.user with fresh data
      req.user = currentUser;
    }
    next();
  } catch (error) {
    console.error('Error validating demo user:', error);
    next(error);
  }
};

// Middleware to prevent demo users from accessing admin features
export const blockDemoAdmin = (req, res, next) => {
  if (req.user && req.user.isDemo && req.user.role !== 'user') {
    return res.status(403).json({
      success: false,
      message: 'Admin features are not available in demo mode.',
      error: {
        code: 'DEMO_ADMIN_BLOCKED',
        demoMode: true
      }
    });
  }
  next();
};

// Utility function to get demo user limitations for a specific action
export const getDemoLimitations = (action) => {
  const limitations = {
    'delete_account': 'Account deletion is not available in demo mode',
    'change_password': 'Password changes are not available in demo mode',
    'email_settings': 'Email settings cannot be modified in demo mode',
    'export_data': 'Data export is limited in demo mode',
    'two_factor': '2FA setup is not available in demo mode',
    'api_access': 'API access is not available in demo mode',
    'bulk_import': 'Bulk import is not available in demo mode',
    'webhook_setup': 'Webhook setup is not available in demo mode'
  };
  
  return limitations[action] || 'This feature is limited in demo mode';
};

export default {
  isDemoUser,
  restrictDemoActions,
  addDemoWarning,
  checkDemoExpiration,
  limitDemoQueries,
  validateDemoUser,
  blockDemoAdmin,
  getDemoLimitations
};