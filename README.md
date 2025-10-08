# Music Lesson System - Backend API

A comprehensive Node.js/Express backend API for the Music Lesson Management System with MongoDB integration, JWT authentication, and Stripe payment processing.

## Features

- 🔐 JWT-based authentication with role management
- 👥 User management (Students, Instructors, Admins)
- 📅 Lesson booking and scheduling system
- 💳 Stripe payment integration
- ⭐ Feedback and rating system
- 📊 Analytics and reporting endpoints
- 🗄️ MongoDB with Mongoose ODM

## Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- Stripe account (for payments)

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   Create a `.env` file:
   ```env
   # Database
   MONGODB_URI=mongodb://localhost:27017/musicacademy
   
   # JWT Secret
   JWT_SECRET=your-secure-jwt-secret-key
   
   # Stripe Keys
   STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key
   STRIPE_SECRET_KEY=sk_test_your_secret_key
   
   # Server Configuration
   PORT=5001
   NODE_ENV=development
   ```

3. **Database Setup**
   ```bash
   # Create sample data
   npm run create-sample-data
   ```

4. **Start Server**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users` - Get all users (admin only)
- `PUT /api/users/:id` - Update user profile
- `DELETE /api/users/:id` - Delete user (admin only)

### Lessons
- `POST /api/lessons/book` - Book a lesson
- `GET /api/lessons/my-lessons` - Get user's lessons
- `PUT /api/lessons/:id` - Update lesson
- `DELETE /api/lessons/:id` - Cancel lesson

### Payments
- `POST /api/payments/create-payment-intent` - Create Stripe payment
- `POST /api/payments/webhook` - Stripe webhook handler
- `GET /api/payments/history` - Payment history

### Feedback
- `POST /api/feedback` - Submit feedback
- `GET /api/feedback/:instructorId` - Get instructor feedback
- `PUT /api/feedback/:id` - Update feedback

## Database Models

### User
```javascript
{
  firstName: String,
  lastName: String,
  email: String,
  password: String (hashed),
  role: ['student', 'mentor', 'admin'],
  assignedMentor: ObjectId,
  instrument: String,
  createdAt: Date
}
```

### Lesson
```javascript
{
  student: ObjectId,
  mentor: ObjectId,
  instrument: String,
  scheduledDate: Date,
  duration: Number,
  lessonType: ['online', 'offline'],
  status: ['scheduled', 'completed', 'cancelled'],
  meetingLink: String,
  venue: String
}
```

### Payment
```javascript
{
  user: ObjectId,
  lesson: ObjectId,
  amount: Number,
  currency: String,
  stripePaymentId: String,
  status: ['pending', 'completed', 'failed'],
  createdAt: Date
}
```

## Deployment

### Railway
1. Connect GitHub repository to Railway
2. Set environment variables in Railway dashboard
3. Deploy automatically on git push

### Render
1. Connect repository to Render
2. Set build command: `npm install`
3. Set start command: `npm start`
4. Add environment variables

### Heroku
1. Install Heroku CLI
2. Create Heroku app: `heroku create your-app-name`
3. Set config vars: `heroku config:set KEY=value`
4. Deploy: `git push heroku main`

## Technologies Used

- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Stripe** - Payment processing
- **CORS** - Cross-origin requests