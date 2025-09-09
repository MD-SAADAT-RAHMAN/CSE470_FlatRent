# FlatFinder - Modern Apartment Rental Platform

A comprehensive full-stack web application for apartment rentals, built with React.js frontend and Node.js/Express backend, featuring role-based access control, real-time messaging, and admin approval workflows.

##  Features

###  **Core Functionality**

- **Apartment Listings**: Browse, search, and filter apartments with detailed information
- **User Roles**: Three-tier system (Buyer, Seller, Admin) with role-specific dashboards
- **Advanced Search**: Filter by location, price, bedrooms, bathrooms, and amenities
- **Favorites System**: Save and manage favorite apartments
- **Review System**: Rate and review apartments with detailed feedback
- **Booking System**: Schedule apartment viewings and manage bookings

###  **Authentication & Security**

- **JWT Authentication**: Secure token-based authentication
- **Password Reset**: Email-based password recovery system
- **Role-Based Access Control**: Different permissions for buyers, sellers, and admins
- **Protected Routes**: Secure access to user-specific features

###  **Communication**

- **Real-time Messaging**: Direct communication between buyers and sellers
- **Message Threads**: Organized conversation management
- **Notification System**: Real-time updates for messages and status changes

###  **Admin Features**

- **Approval Workflow**: Admin approval required for new apartment listings
- **Dashboard Analytics**: Comprehensive statistics and user management
- **Content Moderation**: Manage apartments, users, and reviews
- **Featured Listings**: Promote apartments with trending algorithms

### **Responsive Design**

- **Mobile-First**: Optimized for all device sizes (mobile, tablet, desktop)
- **Touch-Friendly**: 44px minimum touch targets for mobile devices
- **Progressive Enhancement**: Enhanced experience on larger screens
- **Cross-Browser Compatible**: Works on all modern browsers

## Technology Stack

### **Frontend**

- **React.js 19.1.0** - Modern UI framework
- **React Router DOM 7.7.0** - Client-side routing
- **Axios 1.11.0** - HTTP client for API calls
- **React Icons 5.5.0** - Icon library
- **CSS3** - Custom responsive styling with CSS Grid and Flexbox

### **Backend**

- **Node.js** - Runtime environment
- **Express.js 4.17.1** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose 8.16.4** - MongoDB object modeling
- **JWT** - JSON Web Token authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

### **Architecture**

- **MVC Pattern** - Model-View-Controller architecture
- **Service Layer** - Business logic separation
- **RESTful API** - Standard HTTP methods and status codes
- **Middleware** - Authentication and error handling

## Quick Start

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/yourusername/flatfinder.git
   cd flatfinder
   ```

2. **Install dependencies**

   ```bash
   # Install root dependencies
   npm install

   # Install backend dependencies
   cd backend
   npm install

   # Install frontend dependencies
   cd ../frontend
   npm install
   ```

3. **Environment Setup**

   Create a `.env` file in the backend directory:

   ```env
   MONGODB_URI=mongodb://localhost:27017/flatfinder
   JWT_SECRET=your_jwt_secret_key
   CLIENT_URL=http://localhost:3000
   PORT=5001
   ```

4. **Database Setup**

   ```bash
   # Start MongoDB (if running locally)
   mongod

   # Run database migrations (optional)
   cd backend
   node insertData.js
   ```

5. **Start the application**

   ```bash
   # Terminal 1 - Start backend server
   cd backend
   npm run dev

   # Terminal 2 - Start frontend development server
   cd frontend
   npm start
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5001
   - API Health Check: http://localhost:5001/health

## Project Structure

```
flatfinder/
├── backend/                 # Backend API server
│   ├── config/             # Configuration files
│   ├── controllers/        # HTTP request handlers
│   ├── middleware/         # Custom middleware (auth, etc.)
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API route definitions
│   ├── services/           # Business logic layer
│   ├── views/              # Response formatting
│   └── server.js           # Main server file
├── frontend/               # React.js frontend
│   ├── public/            # Static assets
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── context/       # React context providers
│   │   ├── services/      # API service functions
│   │   └── styles/        # CSS stylesheets
│   └── package.json
└── README.md
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/forgot-password` - Password reset request
- `POST /api/auth/reset-password/:token` - Password reset

### Apartments

- `GET /api/apartments` - Get all apartments (with filters)
- `GET /api/apartments/:id` - Get apartment details
- `POST /api/apartments` - Create new apartment (Seller/Admin)
- `PUT /api/apartments/:id` - Update apartment (Owner/Admin)
- `DELETE /api/apartments/:id` - Delete apartment (Owner/Admin)
- `GET /api/apartments/pending` - Get pending apartments (Admin only)

### Reviews

- `GET /api/reviews/:apartmentId` - Get apartment reviews
- `POST /api/reviews` - Create review (Buyer)
- `PUT /api/reviews/:id` - Update review (Owner)
- `DELETE /api/reviews/:id` - Delete review (Owner/Admin)

### Favorites

- `GET /api/favorites` - Get user favorites
- `POST /api/favorites` - Add to favorites
- `DELETE /api/favorites/:apartmentId` - Remove from favorites

### Messages

- `GET /api/messages/threads` - Get message threads
- `POST /api/messages/threads` - Create new thread
- `GET /api/messages/threads/:threadId/messages` - Get thread messages
- `POST /api/messages/threads/:threadId/messages` - Send message

### Admin

- `GET /api/admin/dashboard` - Admin dashboard data
- `PATCH /api/admin/apartments/:id/status` - Approve/reject apartment
- `GET /api/admin/users` - Get all users
- `PATCH /api/admin/users/:id/role` - Update user role

## User Roles & Permissions

### **Buyer**

- Browse and search apartments
- View apartment details
- Add apartments to favorites
- Write reviews and ratings
- Send messages to sellers
- Schedule apartment viewings

### **Seller**

- Create and manage apartment listings
- View buyer messages and inquiries
- Manage apartment bookings
- View analytics and statistics
- Update apartment information

###  **Admin**

- Approve/reject apartment listings
- Manage all users and their roles
- Access comprehensive dashboard
- Moderate content and reviews
- View system-wide analytics

## Design Features

### **Responsive Breakpoints**

- **Mobile**: 0px - 480px (Mobile phones)
- **Small**: 481px - 640px (Large phones)
- **Medium**: 641px - 768px (Tablets)
- **Large**: 769px - 1024px (Small laptops)
- **Extra Large**: 1025px - 1280px (Desktops)
- **2XL**: 1281px+ (Large desktops)

### **UI/UX Highlights**

- Clean, modern interface design
- Intuitive navigation with hamburger menu on mobile
- Smooth animations and transitions
- Consistent color scheme and typography
- Accessible design with proper contrast ratios
- Loading states and error handling

## Development

### **Available Scripts**

#### Backend

```bash
npm start          # Start production server
npm run dev        # Start development server with nodemon
```

#### Frontend

```bash
npm start          # Start development server
npm run build      # Build for production
npm test           # Run tests
npm run eject      # Eject from Create React App
```

### **Code Quality**

- **MVC Architecture**: Clean separation of concerns
- **Service Layer**: Business logic abstraction
- **Error Handling**: Centralized error management
- **Input Validation**: Request validation middleware
- **Security**: JWT authentication and CORS protection

##  Deployment

### **Frontend (Vercel)**

1. Connect your GitHub repository to Vercel
2. Set build command: `npm run build`
3. Set output directory: `build`
4. Deploy automatically on push to main branch

### **Backend (Railway/Heroku)**

1. Create new project on Railway/Heroku
2. Connect GitHub repository
3. Set environment variables
4. Deploy automatically

### **Database (MongoDB Atlas)**

1. Create MongoDB Atlas cluster
2. Get connection string
3. Update `MONGODB_URI` in environment variables

##  Database Schema

### **User Model**

```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: ['buyer', 'seller', 'admin'],
  active: Boolean,
  resetPasswordToken: String,
  resetPasswordExpires: Date
}
```

### **Apartment Model**

```javascript
{
  title: String,
  location: String,
  rent: String,
  beds: Number,
  baths: Number,
  size: String,
  image: String,
  viewingSlots: Number,
  viewingHours: String,
  totalRentalUnits: Number,
  availableRentalUnits: Number,
  unitDetails: [Object],
  views: Number,
  avgRating: Number,
  ratingsCount: Number,
  isFeatured: Boolean,
  visible: Boolean,
  status: ['pending', 'approved', 'rejected'],
  owner: ObjectId (ref: User)
}
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Authors

- **Your Name** - _Initial work_ - [YourGitHub](https://github.com/yourusername)

## Acknowledgments

- React.js community for excellent documentation
- MongoDB for robust database solutions
- Express.js for the powerful web framework
- All contributors and testers

## Support

For support, email your-email@example.com or create an issue in the GitHub repository.

---

