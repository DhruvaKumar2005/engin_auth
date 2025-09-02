// server/models/userModel.js
import mongoose from "mongoose";

const providerSchema = new mongoose.Schema({
  provider: { type: String, required: true }, // e.g. 'google', 'github', 'apple'
  providerId: { type: String, required: true }, // provider unique id
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, default: "" },                       // oauth sometimes misses name
  email: { type: String, required: true, unique: true },
  password: { type: String, default: "" },                   // keep for local auth; optional for oauth
  avatar: { type: String, default: "" },

  // store linked providers
  providers: { type: [providerSchema], default: [] },

  verifyOtp: { type: String, default: '' },
  verifyOtpExpireAt: { type: Number, default: 0 },
  isAccountVerified: { type: Boolean, default: false },
  resetOtp: { type: String, default: '' },
  resetOtpExpireAt: { type: Number, default: 0 },
}, { timestamps: true });

const userModel = mongoose.models.user || mongoose.model('user', userSchema);

export default userModel;
