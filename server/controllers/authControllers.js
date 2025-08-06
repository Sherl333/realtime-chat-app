import db from '../config/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export const registerUser = async(req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' }); 
  }
  try {
    const query = 'SELECT * FROM users WHERE username = ?';
    db.query(query, [username], async (err, results) => {
      if (err) {
        console.error('Database query error:', err);
        return res.status(500).json({ message: 'Internal Server Error' });
      }
      if (results.length > 0) {
        return res.status(400).json({ message: 'Username already exists' });
      } 
      const hashedPassword = await bcrypt.hash(password, 10);
      const insertQuery = 'INSERT INTO users (username, password_hash) VALUES (?, ?)';
      db.query(insertQuery, [username, hashedPassword], (error, result)=> {
        if (error) {
          console.error('Error inserting user:', error);
          return res.status(500).json({ message: 'Internal Server Error' });
        }
        res.status(201).json({ message: 'User registered successfully' });
      })
    });
  } catch (error) {
    console.error('Error registering user:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}

export const loginUser = async(req, res) => {
  const {username, password} = req. body
  if(!username || !password){
    return res.status(400).json({ message: 'Username and password are required' });
  }
  try {
    const findUserQuery = 'SELECT * FROM users WHERE username = ?';
    db.query(findUserQuery, [username], async (err, results) => {
      if (err) {
        console.error('Database query error:', err);
        return res.status(500).json({ message: 'Internal Server Error' });
      }
      if (results.length === 0) {
        return res.status(400).json({ message: 'Invalid username or password' });
      }
      const user = results[0];
      const isPasswordValid = await bcrypt.compare(password, user.password_hash);
      if (!isPasswordValid) {
        return res.status(400).json({ message: 'Invalid username or password' });
      }
      const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '1h'
      });
      res.status(200).json({ message: 'Login successful', token });
    });

  } catch (error) {
    console.error('Error logging in user:', error);
    return res.status(500).json({ message: 'Internal Server Error' });  
    
  }
}

export const profile = async(req, res) => {
  res.json({
    user: req.user,
    message: 'Profile retrieved successfully'
  }); 
}