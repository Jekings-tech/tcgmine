const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const productRoutes = require('./routes/productRoutes');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Simple Login for Dashboard
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  // Change these credentials before deploying to Render!
  if (username === 'admin' && password === 'admin123') {
    res.status(200).json({ message: 'Login successful', token: 'fake-jwt-token' });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

// Use the product routes
app.use('/api/products', productRoutes);

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB Connected');
    app.listen(PORT, () => console.log(`🚀 TCG mine Server on port ${PORT}`));
  })
  .catch((err) => console.error('❌ MongoDB error:', err));