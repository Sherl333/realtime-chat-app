import express from 'express';

const router = express.Router();
router.get('/ping', async (req, res) => {
  try {
    // Simulate a ping response
    res.json({ message: 'Pong' });
  } catch (error) {
    console.error('Error in ping route:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});
export default router;