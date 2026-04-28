const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const scannerRoutes = require('./routes/scanner');

const app = express();
const PORT = process.env.PORT || 4000;

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'MalVis API Gateway' });
});

app.use('/api/auth', authRoutes);
app.use('/api/scan', scannerRoutes);
app.use('/api/scans', scannerRoutes);
app.use('/api/dashboard', scannerRoutes);

app.listen(PORT, () => {
  console.log(`MalVis API Gateway running on port ${PORT}`);
});
