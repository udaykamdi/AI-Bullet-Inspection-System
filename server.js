const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '100mb', type: 'application/json' }));
app.use(express.urlencoded({ limit: '100mb', extended: true, type: 'application/x-www-form-urlencoded' }));
app.use(express.static('public'));

// Serve uploads directory as static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/AI-INSPECTION-SYS')
.then(() => console.log('MongoDB Connected'))
.catch(err => console.log('MongoDB Connection Error:', err));

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// User Schema
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'employee'],
    default: 'employee'
  },
  employeeId: {
    type: String,
    required: function() {
      return this.role === 'employee';
    }
  },
  contactNo: {
    type: String,
    default: ''
  },
  profileImage: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const User = mongoose.model('User', userSchema);

// Inspection Schema
const inspectionSchema = new mongoose.Schema({
  itemId: {
    type: String,
    required: true
  },
  item: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Passed', 'Failed'],
    required: true
  },
  defects: {
    type: Number,
    default: 0
  },
  defectDetails: {
    type: Array,
    default: []
  },
  confidence: {
    type: Number,
    required: true
  },
  employeeId: {
    type: String,
    required: true
  },
  employeeName: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  image: {
    type: String,
    default: ''
  }
});

const Inspection = mongoose.model('Inspection', inspectionSchema);

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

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
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp|mp4|avi|mov/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image and video files are allowed!'));
        }
    },
    limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Authentication Routes

// Register new user (only employees can register)
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password, employeeId } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Check if employeeId already exists
    const existingEmployeeId = await User.findOne({ employeeId });
    if (existingEmployeeId) {
      return res.status(400).json({ message: 'Employee ID already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user (always employee)
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role: 'employee',
      employeeId
    });

    await user.save();

    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Return user data (excluding password)
    const userData = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      employeeId: user.employeeId
    };

    res.json({ token, user: userData });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Get all inspections (admin sees all, employee sees theirs)
app.get('/api/inspections', async (req, res) => {
  try {
    const { role, employeeId } = req.query;

    if (role === 'admin') {
      // Admin sees all inspections
      const inspections = await Inspection.find().sort({ timestamp: -1 });
      return res.json(inspections);
    } else if (role === 'employee' && employeeId) {
      // Employee sees only their inspections
      const inspections = await Inspection.find({ employeeId }).sort({ timestamp: -1 });
      return res.json(inspections);
    }

    res.status(401).json({ message: 'Unauthorized' });
  } catch (error) {
    console.error('Get inspections error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new inspection record
app.post('/api/inspections', async (req, res) => {
  try {
    console.log('Received inspection data:', req.body);
    const inspection = new Inspection(req.body);
    await inspection.save();
    res.status(201).json(inspection);
  } catch (error) {
    console.error('Create inspection error:', error);
    console.error('Error details:', error.message);
    if (error.errors) {
      console.error('Validation errors:', error.errors);
    }
    res.status(500).json({ message: 'Server error', details: error.message });
  }
});

// Delete inspection record
app.delete('/api/inspections/:itemId', async (req, res) => {
  try {
    const { itemId } = req.params;
    const result = await Inspection.findOneAndDelete({ itemId });
    
    if (!result) {
      return res.status(404).json({ message: 'Inspection record not found' });
    }
    
    res.json({ message: 'Inspection record deleted successfully' });
  } catch (error) {
    console.error('Delete inspection error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all users (admin only)
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find({}, '-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user profile by email
app.get('/api/users/profile/:email', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email }, '-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile
app.put('/api/users/profile/:email', async (req, res) => {
  try {
    const { name, email, employeeId, contactNo, profileImage } = req.body;
    
    const user = await User.findOne({ email: req.params.email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Update fields
    if (name) user.name = name;
    if (email) user.email = email;
    if (employeeId) user.employeeId = employeeId;
    if (contactNo !== undefined) user.contactNo = contactNo;
    if (profileImage !== undefined) user.profileImage = profileImage;
    
    await user.save();
    
    // Return updated user without password
    const updatedUser = user.toObject();
    delete updatedUser.password;
    
    res.json(updatedUser);
  } catch (error) {
    console.error('Update user profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Existing Routes
app.post('/api/upload', upload.single('file'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        // Here you would typically process the file with your AI model
        // For now, we'll just return the file info
        res.json({
            success: true,
            file: {
                filename: req.file.filename,
                originalname: req.file.originalname,
                mimetype: req.file.mimetype,
                size: req.file.size,
                path: req.file.path
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Bullet Inspection API endpoint
app.post('/api/inspect-bullet', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }

    const { employeeId, employeeName } = req.body;
    
    // Import the Teachable Machine inspector
    const TeachableMachineInspector = require('./src/utils/teachableMachineInspector');

    // Initialize the inspector with your Teachable Machine model
    const teachableMachineInspector = new TeachableMachineInspector(
      'https://teachablemachine.withgoogle.com/models/FqqcXDkc-/'
    );
    

    


    // Analyze the image using Teachable Machine
    const inspectionResult = await teachableMachineInspector.inspectImage(req.file.path);
    

    
    // Transform the result to match the expected structure
    // Only send GOOD class probability as confidence
    let goodProbability = 0;
    if (inspectionResult.classPredictions && Array.isArray(inspectionResult.classPredictions)) {
      const goodPred = inspectionResult.classPredictions.find(p => p.className === 'GOOD');
      goodProbability = goodPred ? goodPred.probability : 0;
    }

    const transformedResult = {
      status: inspectionResult.passed ? 'Passed' : 'Failed',
      defects: inspectionResult.defectDetails.length,
      defectDetails: inspectionResult.defectDetails,
      confidence: parseFloat(goodProbability.toFixed(4)),
      details: {
        predictedClass: inspectionResult.predictedClass,
        classPredictions: inspectionResult.classPredictions
      }
    };

    // Save the inspection result to the database
    const inspection = new Inspection({
      itemId: req.file.filename,
      item: 'Bullet Inspection',
      status: transformedResult.status,
      defects: transformedResult.defects,
      defectDetails: transformedResult.defectDetails,
      confidence: transformedResult.confidence,
      employeeId: employeeId || 'unknown',
      employeeName: employeeName || 'Unknown',
      timestamp: new Date(),
      image: `/uploads/${req.file.filename}`,
      details: transformedResult.details
    });
    
    await inspection.save();
    
    // Return the inspection result
    res.json({
      success: true,
      result: transformedResult,
      inspectionId: inspection._id
    });
  } catch (error) {
    console.error('Multi-angle bullet inspection error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/files', (req, res) => {
    try {
        const files = fs.readdirSync(uploadsDir).map(filename => {
            const filePath = path.join(uploadsDir, filename);
            const stats = fs.statSync(filePath);
            return {
                filename,
                size: stats.size,
                created: stats.birthtime
            };
        });
        res.json({ files });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/files/:filename', (req, res) => {
    try {
        const filePath = path.join(uploadsDir, req.params.filename);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            res.json({ success: true });
        } else {
            res.status(404).json({ error: 'File not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Function to find an available port
function findAvailablePort(startPort) {
    return new Promise((resolve, reject) => {
        const server = require('net').createServer();
        server.listen(startPort, () => {
            const port = server.address().port;
            server.close(() => resolve(port));
        });
        server.on('error', () => {
            // Port is in use, try next port
            findAvailablePort(startPort + 1).then(resolve).catch(reject);
        });
    });
}

// Start server with automatic port selection
async function startServer() {
    try {
        const port = await findAvailablePort(PORT);
        app.listen(port, () => {
            console.log(`Server is running on port ${port}`);
            console.log(`MongoDB connected successfully`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

startServer();
