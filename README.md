# Sudeep Photo Studio Website

A full-stack photography website built with Node.js/Express backend and React frontend, featuring admin panel, image gallery, contact forms, and visitor tracking.

## Features

### Frontend (React)
- **Motion Background**: Animated CSS gradient background
- **Responsive Header**: Frosted glass effect with scroll hide/show functionality
- **Mobile Menu**: Hamburger menu with full-screen overlay
- **Hero Section**: Animated landing with call-to-action
- **Gallery**: 4-column grid with cascade animations and hover effects
- **About Section**: Two-column layout with slide-in animations
- **Contact Form**: Feedback submission with success/error states
- **Visitor Counter**: Real-time visitor tracking
- **Admin Panel**: Protected login, image upload, and feedback management

### Backend (Node.js/Express)
- **MySQL Database**: Sequelize ORM with User, Image, Feedback, Counter models
- **JWT Authentication**: Secure admin authentication
- **File Upload**: Multer middleware for image handling
- **API Endpoints**: RESTful endpoints for all features
- **Static File Serving**: Serves uploaded images

## Prerequisites

- Node.js (v14 or higher)
- MySQL Server
- Git

## Setup Instructions

### 1. Database Setup
First, create a MySQL database:
```sql
CREATE DATABASE sudeep_photo_studio;
```

### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Update database credentials in .env file if needed
# Default settings:
# DB_NAME=sudeep_photo_studio
# DB_USER=root
# DB_PASSWORD=
# DB_HOST=localhost

# Start the backend server
npm run dev
```

The backend will:
- Create database tables automatically
- Create a default admin user (username: admin, password: admin123)
- Start server on http://localhost:5000

### 3. Frontend Setup
Open a new terminal window:
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the React development server
npm start
```

The frontend will start on http://localhost:3000

If the site doesn’t open automatically, browse to http://localhost:3000. Admin panel: http://localhost:3000/admin

## Usage

### Public Site (http://localhost:3000)
- **Home**: Landing page with hero section
- **Gallery**: View all uploaded photos with animations
- **About**: Learn about Sudeep and the studio
- **Contact**: Send feedback messages and view visitor count

### Admin Panel (http://localhost:3000/admin)
- **Login**: Use default credentials (admin/admin123)
- **Upload**: Add new images to the gallery
- **Feedback**: View latest 5 feedback messages with timestamps
- **Logout**: Secure session management

## API Endpoints

### Public Endpoints
- `GET /api/images` - Fetch all gallery images
- `POST /api/feedback` - Submit contact form
- `GET /api/views` - Get visitor count
- `POST /api/views/increment` - Increment visitor count

### Protected Endpoints (Require JWT)
- `POST /admin/login` - Admin authentication
- `POST /admin/upload` - Upload images (multipart/form-data)
- `GET /admin/feedback` - Get latest 5 feedback messages
- `DELETE /admin/images/:id` - Delete an image and its file

## File Structure

```
sudeep photo studio/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Image.js
│   │   ├── Feedback.js
│   │   └── Counter.js
│   ├── middleware/
│   │   └── auth.js
│   ├── uploads/              # Auto-created for image storage
│   ├── server.js
│   ├── package.json
│   └── .env
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── PublicSite.js
    │   │   └── AdminPanel.js
    │   ├── App.js
    │   ├── App.css
    │   └── index.js
    ├── public/
    │   └── index.html
    └── package.json
```

## Key Features Implemented

### Animations & Effects
- ✅ Motion gradient background
- ✅ Frosted glass header with backdrop-filter
- ✅ Scroll-triggered header hide/show
- ✅ IntersectionObserver for section animations
- ✅ Gallery cascade animations
- ✅ Hover effects with focus blur
- ✅ Mobile-responsive design

### Backend Functionality
- ✅ Sequelize models and database setup
- ✅ JWT authentication middleware
- ✅ Multer file upload handling
- ✅ CORS and security setup
- ✅ Error handling and validation

### Frontend Functionality
- ✅ React Router for navigation
- ✅ Axios for API communication
- ✅ Local storage for JWT persistence
- ✅ Form validation and error states
- ✅ Responsive mobile menu
- ✅ Dynamic visitor counting

## Customization

### Changing Admin Credentials
Update the default admin user in `backend/server.js` line 203-210, or create a new user directly in the database.

### Styling
All styles are in `frontend/src/App.css`. Modify colors, animations, and layouts as needed.

### Content
Update text, contact information, and placeholder images in the React components.

### Database Configuration
Modify `backend/.env` for different database settings or deployment.

## Deployment Notes

For production deployment:
1. Update JWT_SECRET in .env with a strong secret key
2. Set NODE_ENV=production
3. Configure proper CORS origins
4. Use a production MySQL database
5. Build the React app with `npm run build`
6. Serve static files through a web server like Nginx

## Security Features

- JWT token authentication
- File type validation for uploads
- SQL injection protection via Sequelize
- CORS configuration
- Input validation and sanitization

## Support

The website includes all requested features:
- Responsive design with mobile menu
- Admin authentication and image upload
- Gallery with animations and effects
- Contact form with feedback storage
- Visitor counter functionality
- Modern UI with frosted glass effects

Default admin credentials:
- Username: admin
- Password: admin123