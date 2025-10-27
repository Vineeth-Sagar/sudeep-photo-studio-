const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Import models and database
const sequelize = require('./config/database');
const User = require('./models/User');
const Image = require('./models/Image');
const Feedback = require('./models/Feedback');
const Counter = require('./models/Counter');
const authenticateToken = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve static files from uploads directory
app.use('/uploads', express.static(uploadsDir));

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// API Routes

// Admin login
app.post('/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const user = await User.findOne({ where: { username } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, user.hashedPassword);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.json({ token, message: 'Login successful' });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin upload (protected)
app.post('/admin/upload', authenticateToken, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const filePath = `/uploads/${req.file.filename}`;
    
    const image = await Image.create({ filePath });

    res.json({ 
      message: 'Image uploaded successfully',
      image: {
        id: image.id,
        filePath: image.filePath,
        createdAt: image.createdAt
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all images (public)
app.get('/api/images', async (req, res) => {
  try {
    const images = await Image.findAll({
      order: [['createdAt', 'DESC']]
    });

    res.json(images);
  } catch (error) {
    console.error('Get images error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete image (protected)
app.delete('/admin/images/:id', authenticateToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ error: 'Invalid id' });

    const image = await Image.findByPk(id);
    if (!image) return res.status(404).json({ error: 'Image not found' });

    // Remove file from disk (ignore if missing)
    try {
      const filename = path.basename(image.filePath || '');
      if (filename) {
        const fileOnDisk = path.join(uploadsDir, filename);
        if (fs.existsSync(fileOnDisk)) fs.unlinkSync(fileOnDisk);
      }
    } catch (e) {
      console.warn('File delete warning:', e.message);
    }

    await image.destroy();
    res.json({ success: true });
  } catch (error) {
    console.error('Delete image error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Submit feedback (public)
app.post('/api/feedback', async (req, res) => {
  try {
    const { email, message } = req.body;

    if (!email || !message) {
      return res.status(400).json({ error: 'Email and message are required' });
    }

    const feedback = await Feedback.create({ email, message });

    res.json({ 
      message: 'Feedback submitted successfully',
      id: feedback.id
    });
  } catch (error) {
    console.error('Feedback error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get visitor count (public)
app.get('/api/views', async (req, res) => {
  try {
    let counter = await Counter.findOne({ where: { name: 'page_views' } });
    
    if (!counter) {
      counter = await Counter.create({ name: 'page_views', countValue: 0 });
    }

    res.json({ count: counter.countValue });
  } catch (error) {
    console.error('Get views error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Increment visitor count (public)
app.post('/api/views/increment', async (req, res) => {
  try {
    let counter = await Counter.findOne({ where: { name: 'page_views' } });
    
    if (!counter) {
      counter = await Counter.create({ name: 'page_views', countValue: 1 });
    } else {
      counter.countValue += 1;
      await counter.save();
    }

    res.json({ count: counter.countValue });
  } catch (error) {
    console.error('Increment views error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get latest feedback (protected)
app.get('/admin/feedback', authenticateToken, async (req, res) => {
  try {
    const feedback = await Feedback.findAll({
      order: [['createdAt', 'DESC']],
      limit: 5
    });

    res.json(feedback);
  } catch (error) {
    console.error('Get feedback error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Initialize database and start server
async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');

    await sequelize.sync();
    console.log('Database synchronized successfully.');

    // Create or validate default admin user
    const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
    const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

    let adminUser = await User.findOne({ where: { username: ADMIN_USERNAME } });

    if (!adminUser) {
      const hashedPassword = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 10);
      adminUser = await User.create({
        username: ADMIN_USERNAME,
        hashedPassword,
      });
      console.log(`Default admin user created (username: ${ADMIN_USERNAME}, password: ${DEFAULT_ADMIN_PASSWORD})`);
    } else {
      // If the existing admin has an invalid/placeholder password, reset it
      const hp = adminUser.hashedPassword || '';
      const looksValidBcrypt = typeof hp === 'string' && hp.startsWith('$2') && hp.length >= 50;
      const containsPlaceholder = hp.includes('placeholder');
      if (!looksValidBcrypt || containsPlaceholder) {
        const newHash = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 10);
        adminUser.hashedPassword = newHash;
        await adminUser.save();
        console.log(`Admin password reset to default (username: ${ADMIN_USERNAME}, password: ${DEFAULT_ADMIN_PASSWORD})`);
      }
    }

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start server:', error);
  }
}

startServer();