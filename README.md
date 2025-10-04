# FinTrack-MERN

A comprehensive financial tracking application built with the MERN stack plus Python ML services for AI-powered financial insights.

## 🏗️ Architecture

```
fintrack-mern/
├── client/                # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── utils/
│   │   └── App.jsx
│   └── package.json
│
├── server/                # Node.js backend
│   ├── config/            # DB connection, JWT, etc.
│   ├── controllers/       # Business logic
│   ├── middleware/        # Auth, error handling
│   ├── models/            # MongoDB schemas
│   ├── routes/            # Express routes
│   ├── services/          # Email, PDF, etc.
│   ├── utils/             # Helpers
│   └── server.js
│
├── ml-service/            # Python AI/ML microservice
│   ├── models/            # Trained ML models
│   ├── notebooks/         # Jupyter notebooks
│   ├── app.py             # Flask/FastAPI service
│   └── requirements.txt
│
├── docs/                  # Documentation
│   ├── architecture.md
│   ├── api-spec.md
│   └── user-flow.md
│
├── .env.example           # Sample env vars
├── .gitignore
├── README.md
└── LICENSE
```

## 🚀 Features
- 🔐 **User Authentication** – Secure login & signup (JWT)
- 🎭 **Demo Mode** – Try FinTrack with realistic sample data
- 💳 **Expense & Income Tracking** – Add, edit, delete, categorize transactions
- 📊 **Analytics Dashboard** – Charts & insights for better financial decisions
- 🧠 **AI/ML Features**
  - Expense categorization using ML
  - Monthly expense prediction
  - Fraud/Anomaly detection
- 📅 **Recurring Transactions** – Auto-track subscriptions, bills, EMIs
- ☁️ **Cloud Sync** – Data stored in MongoDB Atlas
- 📱 **Responsive UI** – Works on desktop & mobile

## 🚀 Quick Start

### Prerequisites
- Node.js (v18+)
- MongoDB
- Python (v3.8+)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fintrack-mern
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Install dependencies**
   ```bash
   # Install server dependencies
   cd server
   npm install
   
   # Install client dependencies
   cd ../client
   npm install
   
   # Install ML service dependencies
   cd ../ml-service
   pip install -r requirements.txt
   ```

4. **Start the services**
   ```bash
   # Terminal 1: Start MongoDB
   mongod
   
   # Terminal 2: Start the backend server
   cd server
   npm run dev
   
   # Terminal 3: Start the frontend
   cd client
   npm run dev
   
   # Terminal 4: Start the ML service
   cd ml-service
   python app.py
   ```

5. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3000
   - ML Service: http://localhost:5001

## 🎭 Demo Mode

FinTrack includes a comprehensive demo mode that allows users to explore the application with realistic financial data without creating a permanent account.

### How Demo Mode Works

📱 **Easy Access**: Click "Try Demo" on the login page
📊 **Realistic Data**: Pre-loaded with 3 months of sample financial transactions
👤 **Temporary Account**: Demo sessions last 2 hours
🔄 **Reset Option**: Reset demo data anytime to start fresh

### Sample Data Includes

- **50+ Realistic Transactions**: Income, expenses, and transfers
- **15 Categories**: Food, Transportation, Shopping, Bills, etc.
- **4 Sample Budgets**: Different scenarios including over-budget alerts
- **AI Insights**: Spending predictions and recommendations
- **Starting Balance**: $3,000 - $9,000 (calculated from transactions)

### Demo API Endpoints

```bash
# Start demo session
POST /api/auth/demo-login

# Get demo information
GET /api/auth/demo-info

# Reset demo data (authenticated demo users only)
POST /api/auth/demo-reset
```

### Demo Limitations

- ⏱️ Sessions expire after 2 hours
- 📧 Email notifications disabled
- 🔒 Account settings restricted
- 📤 Data export limited
- 🔐 Password changes not allowed

### Converting Demo to Real Account

Users can seamlessly upgrade from demo mode to a real account while preserving their experience with the interface.

## 🔧 Technologies Used

### Frontend
- React.js with Vite
- React Router for navigation
- Context API for state management
- Axios for API calls
- Chart.js for data visualization

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT for authentication
- bcrypt for password hashing
- Express middleware for validation

### ML Service
- Python Flask
- scikit-learn for ML models
- pandas for data manipulation
- NumPy for numerical computing

## 📚 Documentation

- [Architecture Overview](docs/architecture.md)
- [API Specification](docs/api-spec.md)
- [User Flow](docs/user-flow.md)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support, email support@fintrack.com or open an issue in this repository.
