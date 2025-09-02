// server/server.js
import express from 'express';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
//import passport from 'passport';
//import session from 'express-session';
import cors from 'cors';

import authRouter from './routes/authRoutes.js';
import userRouter from './routes/userRoutes.js';
//import './config/passport.js'; // load strategies

dotenv.config();
const app = express();
const port = process.env.PORT || 4000;

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

// Passport session middleware (even if session: false in strategies, this is needed for OAuth flow)
// app.use(session({
//   secret: process.env.SESSION_SECRET || 'secret123',
//   resave: false,
//   saveUninitialized: false
// }));
// app.use(passport.initialize());
// app.use(passport.session());

// ✅ Your existing routes (don’t remove)
app.get('/', (req, res) => res.send("API Working"));
app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);

// Start server
app.listen(port, () => console.log(`Server started on PORT:${port}`));
