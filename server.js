const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Basic Route
app.get('/', (req, res) => {
    res.send('WhatsApp AI Platform Backend is running...');
});

// Import Routes
const authRoutes = require('./routes/auth');
const businessRoutes = require('./routes/business');
const trainingRoutes = require('./routes/training');
const messageRoutes = require('./routes/message');
const webhookRoutes = require('./routes/webhook');

app.use('/api/auth', authRoutes);
app.use('/api/businesses', businessRoutes);
app.use('/api/training', trainingRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/webhook', webhookRoutes);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
