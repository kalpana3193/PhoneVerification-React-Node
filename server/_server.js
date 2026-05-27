import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import twilio from "twilio";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// ==================== ENVIRONMENT VARIABLES ====================
const {
  TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN,
  TWILIO_SERVICE_SID,
  MONGODB_URI,
  JWT_SECRET,
  PORT,
} = process.env;

// ==================== CONFIGURATION ====================
const SERVER_PORT = PORT || 5000;
const JWT_EXPIRY = "7d"; // JWT token expiry
const OTP_EXPIRY = 2 * 60 * 1000; // OTP expires after 2 minutes

// ==================== TWILIO CLIENT ====================
const twilioClient = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);

// Debug: Check if credentials are loaded
console.log("🔧 Service Configuration Check:");
console.log(`   Twilio SID: ${TWILIO_ACCOUNT_SID ? "✅ Loaded" : "❌ Missing"}`);
console.log(`   Twilio Token: ${TWILIO_AUTH_TOKEN ? "✅ Loaded" : "❌ Missing"}`);
console.log(`   Twilio Service: ${TWILIO_SERVICE_SID ? "✅ Loaded" : "❌ Missing"}`);
console.log(`   MongoDB URI: ${MONGODB_URI ? "✅ Loaded" : "❌ Missing"}`);
console.log(`   JWT Secret: ${JWT_SECRET ? "✅ Loaded" : "❌ Missing"}`);

// ==================== MONGODB CONNECTION ====================
/**
 * Connect to MongoDB and log connection status
 */
mongoose.connect(MONGODB_URI || "mongodb://localhost:27017/phone-verification")
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((error) => console.error("❌ MongoDB connection error:", error.message));

// ==================== USER SCHEMA & MODEL ====================
/**
 * User Schema Definition
 * - phone: Unique phone number (E.164 format)
 * - verified: Verification status
 * - verifiedAt: Timestamp when phone was verified
 * - createdAt: Timestamp when user record was created
 */
const userSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: true,
      unique: true,
      match: /^\+[1-9]\d{1,14}$/,
    },
    otp: String,
    otpCreatedAt: Date,
    otpAttempts: { type: Number, default: 0 },
    verified: { type: Boolean, default: false },
    verifiedAt: Date,
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

// ==================== JWT MIDDLEWARE ====================
/**
 * Middleware to verify JWT tokens
 * Extracts token from Authorization header
 * Validates token and adds user data to request object
 */
function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "No token provided. Authorization required.",
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
}

// ==================== UTILITY FUNCTIONS ====================

/**
 * Generate a random 6-digit OTP
 * @returns {string} Random 6-digit OTP
 */
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Validate phone number format (E.164)
 * Valid format: +<country_code><number>
 * @param {string} phone - Phone number to validate
 * @returns {boolean} True if valid E.164 format
 */
function isValidPhoneNumber(phone) {
  const e164Regex = /^\+[1-9]\d{1,14}$/;
  return e164Regex.test(phone);
}

/**
 * Check if OTP is expired (2 minute limit)
 * @param {Date} createdAt - When OTP was created
 * @returns {boolean} True if OTP has expired
 */


/**
 * Generate JWT token for a phone number
 * @param {string} phone - Phone number
 * @returns {string} JWT token
 */
function generateToken(phone) {
  return jwt.sign({ phone }, JWT_SECRET, { expiresIn: JWT_EXPIRY });
}

/**
 * Check if OTP is expired (2 minute limit)
 */
function isOTPExpired(createdAt) {
  const now = new Date();
  const otpAge = now - new Date(createdAt); // in milliseconds
  const twoMinutesInMs = 2 * 60 * 1000;
  return otpAge > twoMinutesInMs;
}

// ==================== API ENDPOINTS ====================

/**
 * POST /send-otp
 * Accept phone number, generate OTP, send via Twilio SMS
 */
app.post("/send-otp", async (req, res) => {

  try {

    const { phone } = req.body;

    const response = await twilioClient.verify.v2
      .services(process.env.TWILIO_SERVICE_SID)
      .verifications.create({
        to: phone,
        channel: "sms",
      });

    res.json({
      success: true,
      status: response.status,
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      error: error.message,
    });

  }

});

/**
 * POST /verify-otp
 * Verify OTP code and update user verification status
 */
app.post("/verify-otp", async (req, res) => {
  try {
    const { phone, code } = req.body;


    // Validate inputs
    if (!phone || !code) {
      return res.status(400).json({
        success: false,
        message: "Phone number and OTP code are required",
      });
    }

    // Validate phone format
    if (!isValidPhoneNumber(phone)) {
      return res.status(400).json({
        success: false,
        message: "Invalid phone format. Use E.164 format: +<country_code><number>",
        example: "+919629810867"
      });
    }

    // Get user from database
   
    const user = await User.findOne({ phone });
    console.log("User found for verification:", user);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Phone number not found. Please request OTP first.",
      });
    }else{
       await User.create({
  phone: "+919629810867",
  otp: "898989",
  verified: false
});
    }

    // Check if OTP is expired
    if (isOTPExpired(user.otpCreatedAt)) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP.",
      });
    }

    // Verify OTP
    if (user.otp !== code) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP code",
      });
    }

    // Mark user as verified
    user.verified = true;
    user.verifiedAt = new Date();

    res.json({
      success: true,
      message: "Phone number verified successfully",
      phone,
      verified: true,
    });
  } catch (error) {
    console.error("Verify OTP Error:", error.message);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to verify OTP",
    });
  }
});

/**
 * GET /verify-status/:phone
 * Check verification status of a phone number
 */

app.get("/verify-status/:phone", (req, res) => {
  try {
    const { phone } = req.params;

    const user = getUserByPhone(phone);
    if (!user) {
      return res.status(404).json({
        success: false,
        verified: false,
        message: "Phone number not found",
      });
    }

    res.json({
      success: true,
      phone,
      verified: user.verified,
      verifiedAt: user.verifiedAt || null,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /users
 * Get all users (for debugging)
 */
app.get("/users", (req, res) => {
  res.json({
    success: true,
    totalUsers: users.length,
    users: users.map((user) => ({
      phone: user.phone,
      verified: user.verified,
      verifiedAt: user.verifiedAt,
      createdAt: user.createdAt,
    })),
  });
});

// ==================== ERROR HANDLING & SERVER START ====================

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Start server

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`📱 Twilio SMS enabled for phone verification`);
});