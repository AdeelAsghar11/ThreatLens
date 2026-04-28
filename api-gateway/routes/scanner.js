const router = require('express').Router();
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');
const auth = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', 'uploads'),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    const allowed = ['.exe', '.dll', '.bin', '.dat', '.pdf'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error(`File type not allowed. Accepted: ${allowed.join(', ')}`));
  },
});

const ML_URL = () => process.env.ML_ENGINE_URL;

router.post('/', auth, upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' });
  }

  const form = new FormData();
  form.append('file', fs.createReadStream(req.file.path), req.file.originalname);
  form.append('user_id', String(req.user.userId));

  try {
    const { data } = await axios.post(`${ML_URL()}/scanner/scan/`, form, {
      headers: form.getHeaders(),
    });
    return res.status(201).json(data);
  } catch (err) {
    const status = err.response?.status || 502;
    return res.status(status).json(err.response?.data || { error: 'ML engine unreachable.' });
  } finally {
    fs.unlink(req.file.path, () => {});
  }
});

async function getScanHistory(req, res) {
  try {
    const { data } = await axios.get(`${ML_URL()}/scanner/scans/`, {
      params: { user_id: req.user.userId },
    });
    return res.json(data);
  } catch (err) {
    const status = err.response?.status || 502;
    return res.status(status).json(err.response?.data || { error: 'ML engine unreachable.' });
  }
}

router.get('/dashboard', auth, async (req, res) => {
  try {
    const { data } = await axios.get(`${ML_URL()}/scanner/dashboard/`, {
      params: { user_id: req.user.userId },
    });
    return res.json(data);
  } catch (err) {
    const status = err.response?.status || 502;
    return res.status(status).json(err.response?.data || { error: 'ML engine unreachable.' });
  }
});

router.get('/scans', auth, getScanHistory);
router.get('/', auth, getScanHistory);

module.exports = router;
