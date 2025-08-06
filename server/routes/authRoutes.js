import express from 'express';
import { registerUser ,loginUser, profile} from '../controllers/authControllers.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();
router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', authMiddleware, profile); // Protected route
export default router;