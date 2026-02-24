import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import http from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import assetRoutes from "./routes/assetRoute.js";

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    credentials: true
  }
});

app.use(express.json());
app.use(cookieParser());

app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));

app.use("/api/auth", authRoutes);
app.use("/api/assets", assetRoutes);

/* ---------------- SOCKET AUTH MIDDLEWARE ---------------- */

io.use((socket, next) => {
  try {
    const cookies = socket.handshake.headers.cookie;

    if (!cookies) {
      console.log("No cookies found");
      return next(new Error("Authentication error"));
    }

    const token = cookies
      .split(";")
      .find((c) => c.trim().startsWith("token="))
      ?.split("=")[1];

    if (!token) {
      console.log("No token found in cookies");
      return next(new Error("Authentication error"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    socket.userId = decoded.id;

    console.log("Authenticated socket user:", socket.userId);

    next();
  } catch (err) {
    console.log("Socket authentication failed:", err.message);
    next(new Error("Authentication error"));
  }
});

/* ---------------- ONLINE USERS MAP ---------------- */

const onlineUsers = new Map();

/* ---------------- SOCKET CONNECTION ---------------- */

io.on("connection", (socket) => {

  console.log("Socket connected:");
  console.log("User ID:", socket.userId);
  console.log("Socket ID:", socket.id);

  onlineUsers.set(socket.userId, socket.id);

  console.log("Current Online Users:");
  console.log(onlineUsers);

  /* ---------- PRIVATE MESSAGE ---------- */

  socket.on("privateMessage", ({ to, message }) => {

    console.log("Message Attempt:");
    console.log("From:", socket.userId);
    console.log("To:", to);
    console.log("Message:", message);

    const receiverSocketId = onlineUsers.get(to);

    if (!receiverSocketId) {
      console.log("Receiver not online");
      return;
    }

    console.log("Receiver socket found:", receiverSocketId);

    io.to(receiverSocketId).emit("receiveMessage", {
      from: socket.userId,
      message
    });
  });

  /* ---------- DISCONNECT ---------- */

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.userId);
    onlineUsers.delete(socket.userId);
    console.log("Updated Online Users:", onlineUsers);
  });
});

/* ---------------- START SERVER ---------------- */

server.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});