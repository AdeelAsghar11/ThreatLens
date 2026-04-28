const router = require('express').Router();
const axios = require('axios');
const jwt = require('jsonwebtoken');

const ML_URL = () => process.env.ML_ENGINE_URL;

router.post('/register', async (req, res) => {
  try {
    const { data, status } = await axios.post(`${ML_URL()}/scanner/register/`, req.body);
    return res.status(status).json(data);
  } catch (err) {
    const status = err.response?.status || 502;
    return res.status(status).json(err.response?.data || { error: 'ML engine unreachable.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { data } = await axios.post(`${ML_URL()}/scanner/login/`, req.body);
    const token = jwt.sign(
      { userId: data.user_id, username: data.username },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    return res.json({ token, username: data.username, user_id: data.user_id });
  } catch (err) {
    const status = err.response?.status || 502;
    return res.status(status).json(err.response?.data || { error: 'ML engine unreachable.' });
  }
});

module.exports = router;
