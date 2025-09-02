// server/routes/authRoutes.js
import express from 'express';
//import passport from 'passport';
import jwt from 'jsonwebtoken';
//import './../config/passport.js'; // ensures strategies are registered
import {
  register,
  logout,
  login,
  sendVerifyOtp,
  verifyEmail,
  isAuthenticated,
  sendResetOtp,
  resetPassword
} from '../controllers/authController.js';
import userAuth from '../middlewares/userAuth.js';

const authRouter = express.Router();
const FRONTEND = process.env.FRONTEND_URL || 'http://localhost:5173';
const COOKIE_NAME = 'token';

// ✅ existing local routes
authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.post('/logout', logout);
authRouter.post('/send-verify-otp', userAuth, sendVerifyOtp);
authRouter.post('/verify-account', userAuth, verifyEmail);
authRouter.post('/is-auth', userAuth, isAuthenticated);
authRouter.post('/send-reset-otp', sendResetOtp);
authRouter.post('/reset-password', resetPassword);

/* ------------------ OAuth Endpoints ------------------ */
// function issueCookieAndRedirect(req, res) {
//   // req.user comes from passport verify callback
//   const token = jwt.sign({ id: req.user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
//   res.cookie(COOKIE_NAME, token, {
//     httpOnly: true,
//     secure: process.env.NODE_ENV === 'production',
//     sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
//     maxAge: 7 * 24 * 3600 * 1000
//   });
//   return res.redirect(`${FRONTEND}/oauth/signed-in`);
// }

// /* Google */
// authRouter.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
// authRouter.get(
//   '/google/callback',
//   passport.authenticate('google', { session: false, failureRedirect: `${FRONTEND}/login?e=google_failed` }),
//   issueCookieAndRedirect
// );

// /* GitHub */
// authRouter.get('/github', passport.authenticate('github', { scope: ['user:email'] }));
// authRouter.get(
//   '/github/callback',
//   passport.authenticate('github', { session: false, failureRedirect: `${FRONTEND}/login?e=github_failed` }),
//   issueCookieAndRedirect
// );

// /* Apple (GET to start; POST callback required by Apple) */
// authRouter.get('/apple', passport.authenticate('apple'));
// authRouter.post(
//   '/apple/callback',
//   passport.authenticate('apple', { session: false, failureRedirect: `${FRONTEND}/login?e=apple_failed` }),
//   issueCookieAndRedirect
// );

export default authRouter;
