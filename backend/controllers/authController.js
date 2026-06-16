const User = require('../models/User');
const jwt = require('jsonwebtoken');
const generateOTP = require('../utils/otp');
const sendEmail = require('../utils/mailer');

// Helper to generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, username, email, mobile, dob, gender, password, confirmPassword } = req.body;
    console.log('Registration data received:', req.body);

    // Frontend validation done, do backend validation
    if (!name || !username || !email || !mobile || !dob || !gender || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }

    // Check if user exists (email, username, mobile)
    const userExists = await User.findOne({
      $or: [{ email }, { username }, { mobile }],
    });
    console.log(userExists);
    

    if (userExists) {
      let duplicateField = 'User';
      if (userExists.email === email) duplicateField = 'Email';
      else if (userExists.username === username) duplicateField = 'Username';
      else if (userExists.mobile === mobile) duplicateField = 'Mobile number';

      return res.status(400).json({
        success: false,
        message: `${duplicateField} is already registered.`,
      });
    }

    // Create user
    const user = await User.create({
      name,
      username,
      email,
      mobile,
      dob,
      gender,
      password,
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful! Please login.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

    console.log(res);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { loginId, password, captchaVerified } = req.body; // loginId can be email or mobile

    if (!loginId || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email/mobile and password' });
    }

    if (captchaVerified !== true) {
      return res.status(400).json({ success: false, message: 'Captcha verification failed' });
    }

    // Find user by email or mobile
    const user = await User.findOne({
      $or: [{ email: loginId }, { mobile: loginId }],
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    res.status(200).json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        mobile: user.mobile,
        dob: user.dob,
        gender: user.gender,
        role: user.role,
        addresses: user.addresses,
        wishlist: user.wishlist,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Forgot password - Send OTP
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Please provide an email' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found with this email' });
    }

    // Generate OTP & Expiry (10 mins)
    const otp = generateOTP();
    user.otp = {
      code: otp,
      expiresAt: Date.now() + 10 * 60 * 1000,
    };
    await user.save();

    // Send email
    const subject = 'Password Reset OTP - MarketPlace';
    const message = `Your password reset OTP is ${otp}. It is valid for 10 minutes.`;
    const html = `
      <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eceef1; max-width: 600px;">
        <h2 style="color: #0e1a28;">Password Reset Request</h2>
        <p>You requested to reset your password. Use the verification code below:</p>
        <div style="background: #f2f4f7; padding: 15px; font-size: 24px; font-weight: bold; letter-spacing: 2px; text-align: center; color: #002b68;">
          ${otp}
        </div>
        <p style="margin-top: 15px; font-size: 12px; color: #75777c;">This code will expire in 10 minutes. If you did not request this, please ignore this email.</p>
      </div>
    `;

    await sendEmail({ email: user.email, subject, message, html });

    res.status(200).json({ success: true, message: 'OTP sent to your email.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify OTP
// @route   POST /api/auth/verify-otp
// @access  Public
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Please provide email and OTP code' });
    }

    const user = await User.findOne({ email });
    if (!user || !user.otp || user.otp.code !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid or incorrect OTP code' });
    }

    if (user.otp.expiresAt < Date.now()) {
      return res.status(400).json({ success: false, message: 'OTP code has expired' });
    }

    res.status(200).json({ success: true, message: 'OTP verified successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Reset Password
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, password, confirmPassword } = req.body;

    if (!email || !otp || !password || !confirmPassword) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }

    const user = await User.findOne({ email });
    if (!user || !user.otp || user.otp.code !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid or incorrect OTP code' });
    }

    if (user.otp.expiresAt < Date.now()) {
      return res.status(400).json({ success: false, message: 'OTP code has expired' });
    }

    // Set new password (will be hashed automatically by userSchema pre-save hook)
    user.password = password;
    user.otp = undefined; // clear otp
    await user.save();

    res.status(200).json({ success: true, message: 'Password has been reset successfully. Please login.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
