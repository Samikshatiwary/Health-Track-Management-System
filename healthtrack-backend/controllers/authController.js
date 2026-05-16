const User = require('../models/User');
const Profile = require('../models/Profile');
const generateToken = require('../utils/generateToken');
const sendEmail = require('../services/emailService');


exports.register = async (req, res) => {
  try {
    const { name, email, password, phone, dateOfBirth, gender } = req.body;

    // check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists',
      });
    }

    // create user
    const user = await User.create({
      name,
      email,
      password,
      phone,
      dateOfBirth,
      gender,
    });

    // every user gets a primary self-profile so existing endpoints can scope to it
    const primaryProfile = await Profile.create({
      account: user._id,
      name: user.name,
      relationship: 'self',
      isPrimary: true,
      dateOfBirth,
      gender,
    });

    // send welcome email
    try {
      await sendEmail({
        email: user.email,
        subject: 'Welcome to HealthTrack',
        html: `<h1>Welcome ${user.name}!</h1><p>Thank you for registering with HealthTrack. Start tracking your health journey today!</p>`,
      });
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
    }

    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        primaryProfileId: primaryProfile._id,
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // check for user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.phone = req.body.phone || user.phone;
      user.dateOfBirth = req.body.dateOfBirth || user.dateOfBirth;
      user.gender = req.body.gender || user.gender;
      user.bloodGroup = req.body.bloodGroup || user.bloodGroup;
      user.height = req.body.height || user.height;
      
      if (req.body.emergencyContact) {
        user.emergencyContact = req.body.emergencyContact;
      }

      const updatedUser = await user.save();

      res.json({
        success: true,
        data: updatedUser,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};