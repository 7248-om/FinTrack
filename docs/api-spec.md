# FinTrack API Specification

## Base URLs
- **Backend API**: `http://localhost:3000/api`
- **ML Service**: `http://localhost:5001`

## Authentication
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

## Backend API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Transactions
- `GET /api/transactions` - Get user transactions
- `POST /api/transactions` - Create new transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction

### Categories
- `GET /api/categories` - Get transaction categories
- `POST /api/categories` - Create new category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

### Budgets
- `GET /api/budgets` - Get user budgets
- `POST /api/budgets` - Create new budget
- `PUT /api/budgets/:id` - Update budget
- `DELETE /api/budgets/:id` - Delete budget

### Reports
- `GET /api/reports/summary` - Get financial summary
- `GET /api/reports/spending` - Get spending analysis
- `GET /api/reports/trends` - Get spending trends

## ML Service Endpoints

### Health Check
- `GET /health` - Service health check

### Predictions
- `POST /predict` - Get spending predictions
  ```json
  {
    "transactions": [...],
    "timeframe": "monthly"
  }
  ```

### Analysis
- `POST /analyze` - Analyze financial data
  ```json
  {
    "transactions": [...],
    "categories": [...]
  }
  ```

## Response Format
All API responses follow this format:
```json
{
  "success": true,
  "data": {},
  "message": "Success message",
  "error": null
}
```

## Error Responses
```json
{
  "success": false,
  "data": null,
  "message": "Error message",
  "error": {
    "code": "ERROR_CODE",
    "details": "Detailed error information"
  }
}
```
