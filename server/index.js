import express from 'express';
import dotenv from 'dotenv';
import db from './config/db.js';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import { Server } from 'socket.io'; 
import http from 'http';
import {verifyTokenSocket} from './middleware/authMiddleware.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // frontend URL
    methods: ["GET", "POST"]
  }
});

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use("/api/auth", authRoutes);


const PORT = process.env.PORT || 3000;  



//socket.io connection
io.on('connection', (socket) => {
  const userId = socket.id;
  console.log('✅ A user connected:', userId);

  socket.on('join_room', (room)=>{
    socket.join(room)
    console.log(`🎉 User ${userId} joined room: ${room}`);
  }) 

  socket.on("send_message", (data) => {
    socket.to(data.room).emit("receive_message", data);
  });

  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);
  });
});


app.get("/", (req, res) => {
  try {
    const connection = db.getConnection();
    console.log("Database connected successfully");
    connection.release();
  } catch (error) {
    console.error("Error occurred:", error);
    return res.status(500).send("Internal Server Error");
  }
  res.send("Server is running");
});

server.listen(PORT, () => {
  console.log(`🚀 Server (with Socket.io) running on port ${PORT}`);
});

