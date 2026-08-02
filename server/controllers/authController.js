const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

const serializeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  avatar: user.avatar || '',
  address: user.address || {},
  addresses: user.addresses || [],
});

const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();

    if (!name || !normalizedEmail || !password || !phone) {
      res.status(400);
      return next(new Error('All fields are required'));
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      res.status(400);
      return next(new Error('User already exists'));
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: hashedPassword,
    });

    const token = generateToken(user._id);
    res.status(201).json({
      ...serializeUser(user),
      token,
    });
  } catch (error) {
    next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      res.status(401);
      return next(new Error('Invalid email or password'));
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      res.status(401);
      return next(new Error('Invalid email or password'));
    }

    const token = generateToken(user._id);
    res.json({
      ...serializeUser(user),
      token,
    });
  } catch (error) {
    next(error);
  }
};

const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      res.status(404);
      return next(new Error('User not found'));
    }
    res.json(serializeUser(user));
  } catch (error) {
    next(error);
  }
};

const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      return next(new Error('User not found'));
    }

    const newEmail = req.body.email ? req.body.email.trim().toLowerCase() : user.email;
    if (newEmail !== user.email) {
      const emailExists = await User.findOne({ email: newEmail, _id: { $ne: user._id } });
      if (emailExists) {
        res.status(400);
        return next(new Error('Email already in use'));
      }
    }

    user.name = req.body.name ? req.body.name.trim() : user.name;
    user.email = newEmail;
    user.phone = req.body.phone || user.phone;
    user.avatar = req.body.avatar ?? user.avatar;

    if (req.body.password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(req.body.password, salt);
    }

    if (req.body.address) {
      const normalizedAddress = {
        street: req.body.address.street || '',
        city: req.body.address.city || '',
        state: req.body.address.state || '',
        pincode: req.body.address.pincode || req.body.address.zip || '',
        country: req.body.address.country || '',
        zip: req.body.address.zip || req.body.address.pincode || '',
      };
      user.address = normalizedAddress;
    }

    if (Array.isArray(req.body.addresses)) {
      user.addresses = req.body.addresses.map((address, index) => ({
        label: address.label || `Address ${index + 1}`,
        street: address.street || '',
        city: address.city || '',
        state: address.state || '',
        pincode: address.pincode || address.zip || '',
        country: address.country || '',
        isDefault: Boolean(address.isDefault),
      }));

      const defaultAddress = user.addresses.find((address) => address.isDefault);
      if (defaultAddress) {
        user.address = {
          street: defaultAddress.street,
          city: defaultAddress.city,
          state: defaultAddress.state,
          pincode: defaultAddress.pincode,
          country: defaultAddress.country,
          zip: defaultAddress.pincode,
        };
      }
    }

    const updatedUser = await user.save();
    res.json({
      ...serializeUser(updatedUser),
      token: generateToken(updatedUser._id),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { registerUser, loginUser, getUserProfile, updateUserProfile };
