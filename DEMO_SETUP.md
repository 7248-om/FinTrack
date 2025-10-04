# FinTrack Demo Mode Setup Guide

## 🎭 Overview

This guide will help you set up and test the comprehensive demo mode feature in FinTrack. The demo mode allows users to explore the application with realistic financial data without creating a permanent account.

## 📋 Prerequisites

Before setting up demo mode, ensure you have:

- Node.js (v18+)
- MongoDB running
- FinTrack backend server setup
- All required npm packages installed

## 🚀 Installation Steps

### 1. Install New Dependencies

The demo mode requires the `node-cron` package for background tasks:

```bash
cd server
npm install node-cron@^3.0.3
```

### 2. Database Setup

Demo mode works with your existing MongoDB setup. No additional database configuration is needed.

### 3. Environment Variables (Optional)

Add these optional environment variables to your `.env` file:

```bash
# Optional: Set timezone for background tasks (default: UTC)
TIMEZONE=America/New_York

# Optional: Demo session duration in milliseconds (default: 2 hours)
DEMO_SESSION_DURATION=7200000
```

### 4. Start the Server

Start your backend server as usual:

```bash
cd server
npm run dev
```

You should see these new log messages indicating demo mode is ready:

```
🚀 Starting task scheduler...
📅 Scheduled task: cleanup-demo-users (*/30 * * * *)
📅 Scheduled task: cleanup-audit-logs (0 2 * * *)
✅ Task scheduler started successfully
```

## 🧪 Testing Demo Mode

### 1. Test Demo Information Endpoint

```bash
curl http://localhost:3000/api/auth/demo-info
```

Expected response: Detailed demo information including features, limitations, and sample data.

### 2. Test Demo Login

```bash
curl -X POST http://localhost:3000/api/auth/demo-login \
  -H "Content-Type: application/json"
```

Expected response: Demo user creation with JWT token and seeded data information.

### 3. Test Demo Reset (requires demo user token)

```bash
curl -X POST http://localhost:3000/api/auth/demo-reset \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_DEMO_TOKEN"
```

Expected response: Confirmation of data reset with fresh demo data.

## 🎨 Frontend Integration

### 1. Add Demo Components

Copy the demo components to your React frontend:

- `client/src/components/DemoLogin.jsx` - Demo login interface
- `client/src/components/DemoBanner.jsx` - Demo mode indicator

### 2. Integrate with Login Page

Add the DemoLogin component to your login/signup page:

```jsx
import DemoLogin from '../components/DemoLogin';

function LoginPage() {
  const handleDemoLogin = (user, demoData) => {
    // Handle demo login success
    // Redirect to dashboard or update app state
  };

  return (
    <div>
      {/* Your existing login form */}
      
      <div className="demo-section">
        <DemoLogin 
          onDemoLogin={handleDemoLogin}
          onClose={() => {/* handle close */}}
        />
      </div>
    </div>
  );
}
```

### 3. Add Demo Banner to App

Add the DemoBanner component to your main App layout:

```jsx
import DemoBanner from '../components/DemoBanner';

function App() {
  const [demoData, setDemoData] = useState(null);
  
  // Check if user is in demo mode
  useEffect(() => {
    const isDemoMode = localStorage.getItem('demoMode') === 'true';
    if (isDemoMode) {
      const demoExpiresAt = localStorage.getItem('demoExpiresAt');
      setDemoData({
        active: true,
        expiresAt: demoExpiresAt
      });
    }
  }, []);

  const handleResetDemo = (newDemoData) => {
    setDemoData(newDemoData);
  };

  const handleUpgrade = () => {
    // Redirect to registration page
    // or show upgrade modal
  };

  return (
    <div className="app">
      <DemoBanner 
        demoData={demoData}
        onResetDemo={handleResetDemo}
        onUpgrade={handleUpgrade}
      />
      
      {/* Your existing app content */}
    </div>
  );
}
```

## 📊 Demo Data Details

### Realistic Sample Data Includes:

- **User**: Demo user with 2-hour session
- **Wallet**: Starting balance of $3,000-$9,000
- **Categories**: 15 pre-defined categories (income & expense)
- **Transactions**: 50+ realistic transactions over 3 months
- **Budgets**: 4 sample budgets with different scenarios
- **AI Insights**: Sample predictions and recommendations

### Transaction Examples:

```javascript
// Sample income transactions
- Monthly Salary: $5,500 (3 months)
- Freelance Work: $1,200, $800, $600
- Investment Returns: $350, $280
- Side Hustle: $150, $200

// Sample expense transactions  
- Food & Dining: Various amounts ($12-$65)
- Transportation: Gas, Uber, Parking ($15-$50)
- Shopping: Electronics, Clothing ($67-$234)
- Bills & Utilities: Monthly recurring ($89-$145)
- Entertainment: Movies, Concerts ($16-$45)
- Subscriptions: Netflix, Spotify, Adobe ($5-$16)
```

## 🔧 Configuration Options

### Demo Session Duration

Default: 2 hours. Modify in `User.createDemoUser()`:

```javascript
demoExpiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000) // 2 hours
```

### Cleanup Schedule

Default: Every 30 minutes. Modify in `taskScheduler.js`:

```javascript
// Change the cron expression
this.scheduleTask('cleanup-demo-users', '*/15 * * * *', ...); // Every 15 minutes
```

### Demo Data Customization

Modify demo data in `server/utils/demoSeeder.js`:

- `DEMO_CATEGORIES` - Add/modify categories
- `generateDemoTransactions()` - Customize transactions
- `generateDemoBudgets()` - Modify budget scenarios
- `generateDemoInsights()` - Update AI insights

## 🚨 Troubleshooting

### Common Issues:

1. **Demo login fails**: Check MongoDB connection and ensure all models are properly imported
2. **Background tasks not running**: Verify node-cron is installed and server started properly
3. **Demo data not seeding**: Check console logs for seeding errors and database permissions
4. **Frontend components not working**: Ensure axios is configured with correct API base URL

### Debug Commands:

```bash
# Check active demo users
curl http://localhost:3000/api/auth/demo-info

# Manually run cleanup task (add admin endpoint)
curl -X POST http://localhost:3000/api/admin/tasks/cleanup-demo-users

# Check server logs for background task status
tail -f server.log | grep "Task"
```

## 🔒 Security Considerations

1. **Demo users are automatically cleaned up** after expiration
2. **Demo data is isolated** and cannot access real user data
3. **Sensitive actions are restricted** for demo users
4. **Sessions are time-limited** to prevent abuse
5. **Background cleanup** prevents database bloat

## 📈 Monitoring Demo Usage

Track demo mode usage by monitoring:

- Number of demo sessions created
- Average session duration
- Most popular demo features
- Conversion rate from demo to real accounts

Add analytics in your demo endpoints to gather this data.

## 🚀 Next Steps

1. Test the complete demo flow
2. Customize demo data for your specific use case
3. Add analytics tracking for demo usage
4. Consider A/B testing different demo experiences
5. Set up monitoring for background tasks

The demo mode is now ready to provide users with a comprehensive preview of FinTrack's capabilities! 🎉