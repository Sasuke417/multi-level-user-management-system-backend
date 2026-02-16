const mongoose = require('mongoose');
const User = require('../models/user.model');
const Transaction = require('../models/transaction.model');

const getDownlineIds = async (userId) => {
  const children = await User.find({ parent: userId }).select('_id');

  let ids = children.map((child) => child._id);

  for (const child of children) {
    const subIds = await getDownlineIds(child._id);
    ids = ids.concat(subIds);
  }

  return ids;
};

const selfRecharge = async (req, res) => {
  try {
    if (req.user.role !== 'owner') {
      return res.status(403).json({ message: 'Only owner can self recharge' });
    }

    const { amount } = req.body;

    req.user.balance += amount;
    await req.user.save();

    res.json({ message: 'Balance recharged', balance: req.user.balance });
  } catch (error) {
    res.status(500).json({ message: 'Recharge failed' });
  }
};

const creditBalance = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { userId, amount } = req.body;

    const sender = await User.findById(req.user._id).session(session);
    const receiver = await User.findById(userId).session(session);

    if (!receiver) {
      throw new Error('Receiver not found');
    }

    if (
      !receiver.parent ||
      receiver.parent.toString() !== sender._id.toString()
    ) {
      throw new Error('Can only credit direct next-level users');
    }

    if (sender.balance < amount) {
      throw new Error('Insufficient balance');
    }

    sender.balance -= amount;
    receiver.balance += amount;

    await sender.save({ session });
    await receiver.save({ session });

    await Transaction.create(
      [
        {
          sender: sender._id,
          receiver: receiver._id,
          amount,
          type: 'credit',
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    res.json({ message: 'Balance credited successfully' });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    res.status(400).json({ message: error.message });
  }
};

const adminCredit = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { userId, amount } = req.body;

    const targetUser = await User.findById(userId).session(session);
    if (!targetUser) throw new Error('User not found');

    const parent = await User.findById(targetUser.parent).session(session);
    if (!parent) throw new Error('Parent not found');

    if (parent.balance < amount) {
      throw new Error('Parent has insufficient balance');
    }

    parent.balance -= amount;
    targetUser.balance += amount;

    await parent.save({ session });
    await targetUser.save({ session });

    await Transaction.create(
      [
        {
          sender: parent._id,
          receiver: targetUser._id,
          amount,
          type: 'credit',
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    res.json({ message: 'Admin credit successful' });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    res.status(400).json({ message: error.message });
  }
};

const getStatement = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }],
    })
      .populate('sender', 'name email')
      .populate('receiver', 'name email')
      .sort({ createdAt: -1 });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch statement' });
  }
};

const balanceSummary = async (req, res) => {
  try {
    let userFilter = {};

    if (req.user.role === 'admin') {
      const downlineIds = await getDownlineIds(req.user._id);
      userFilter = { _id: { $in: downlineIds } };
    }

    const totalUsers = await User.countDocuments(userFilter);

    const totalBalanceAgg = await User.aggregate([
      { $match: userFilter },
      {
        $group: {
          _id: null,
          totalBalance: { $sum: '$balance' },
        },
      },
    ]);

    const totalBalance =
      totalBalanceAgg.length > 0 ? totalBalanceAgg[0].totalBalance : 0;

    const roleBreakdown = await User.aggregate([
      { $match: userFilter },
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 },
          totalBalance: { $sum: '$balance' },
        },
      },
    ]);

    const directChildren = await User.countDocuments({
      parent: req.user._id,
    });

    res.json({
      summary: {
        totalUsers,
        totalBalance,
        directChildren,
        roleBreakdown,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch balance summary',
    });
  }
};

module.exports = {
  selfRecharge,
  creditBalance,
  adminCredit,
  getStatement,
  balanceSummary,
};
