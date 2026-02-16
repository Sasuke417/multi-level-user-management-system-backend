const bcrypt = require('bcrypt');
const User = require('../models/user.model');

const getDownlineRecursive = async (userId) => {
  const children = await User.find({ parent: userId }).select('-password');

  let allUsers = [...children];

  for (const child of children) {
    const subUsers = await getDownlineRecursive(child._id);
    allUsers = allUsers.concat(subUsers);
  }

  return allUsers;
};

const getDownline = async (req, res) => {
  try {
    const users = await getDownlineRecursive(req.user._id);
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch downline' });
  }
};

const changePassword = async (req, res) => {
  try {
    const { userId, newPassword } = req.body;

    const targetUser = await User.findById(userId);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (
      !targetUser.parent ||
      targetUser.parent.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: 'You can only change password of your direct child users',
      });
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    targetUser.password = hashed;
    await targetUser.save();

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Password change failed' });
  }
};

const getNextLevelUsers = async (req, res) => {
  try {
    const users = await User.find({ parent: req.user._id }).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users' });
  }
};

module.exports = {
  getDownline,
  changePassword,
  getNextLevelUsers,
};
