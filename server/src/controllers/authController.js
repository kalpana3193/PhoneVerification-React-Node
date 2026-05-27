import User from "../models/User.js";
import { sendOTP, verifyOTP } from "../services/twilioService.js";
import { generateToken } from "../utils/jwt.js";

/**
 * SEND OTP
 */
export const sendOtp = async (req, res) => {
  try {
    let { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ message: "Phone required" });
    }

    // normalize phone
    if (!phone.startsWith("+")) {
      phone = "+91" + phone;
    }

    // check user
    let user = await User.findOne({ phone });

    if (!user) {
      user = await User.create({
        phone,
        verified: false,
      });
    }

    const response = await sendOTP(phone);

    return res.json({
      success: true,
      message: "OTP sent",
      status: response.status,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
};

/**
 * VERIFY OTP
 */
export const verifyOtp = async (req, res) => {
  try {
    let { phone, code } = req.body;

    if (!phone || !code) {
      return res.status(400).json({ message: "Phone & code required" });
    }

    if (!phone.startsWith("+")) {
      phone = "+91" + phone;
    }

    const result = await verifyOTP(phone, code);

    if (result.status !== "approved") {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    const user = await User.findOneAndUpdate(
      { phone },
      {
        verified: true,
        verifiedAt: new Date(),
        lastLogin: new Date(),
      },
      { new: true, upsert: true }
    );
console.log("➡️ USER UPDATED:", user);
    const token = generateToken(user);

    return res.json({
      success: true,
      token,
      user,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
};