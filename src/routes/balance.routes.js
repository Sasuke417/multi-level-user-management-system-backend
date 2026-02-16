const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth.middleware');
const authorize = require('../middleware/role.middleware');

const {
  selfRecharge,
  creditBalance,
  adminCredit,
  getStatement,
  balanceSummary,
} = require('../controllers/balance.controller');

/**
 * @swagger
 * tags:
 *   name: Balance
 *   description: Balance and transaction management APIs
 */

/**
 * @swagger
 * /api/balance/self-recharge:
 *   post:
 *     summary: Owner self recharge balance
 *     tags: [Balance]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *             properties:
 *               amount:
 *                 type: number
 *                 example: 1000
 *     responses:
 *       200:
 *         description: Balance recharged successfully
 *       403:
 *         description: Only owner allowed
 */
router.post('/self-recharge', protect, authorize('owner'), selfRecharge);

/**
 * @swagger
 * /api/balance/credit:
 *   post:
 *     summary: Credit balance to direct next-level user
 *     tags: [Balance]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - amount
 *             properties:
 *               userId:
 *                 type: string
 *                 example: 65e12b123abc456def789012
 *               amount:
 *                 type: number
 *                 example: 500
 *     responses:
 *       200:
 *         description: Balance credited successfully
 *       400:
 *         description: Validation error or insufficient balance
 */
router.post(
  '/credit',
  protect,
  authorize('admin', 'owner', 'user'),
  creditBalance
);

/**
 * @swagger
 * /api/balance/admin-credit:
 *   post:
 *     summary: Admin credit to any user (deducted from immediate parent)
 *     tags: [Balance]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - amount
 *             properties:
 *               userId:
 *                 type: string
 *                 example: 65e12b123abc456def789012
 *               amount:
 *                 type: number
 *                 example: 1000
 *     responses:
 *       200:
 *         description: Admin credit successful
 *       403:
 *         description: Admin only
 */
router.post('/admin-credit', protect, authorize('admin'), adminCredit);

/**
 * @swagger
 * /api/balance/statement:
 *   get:
 *     summary: Get balance transaction statement
 *     tags: [Balance]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Transaction statement retrieved
 */
router.get(
  '/statement',
  protect,
  authorize('admin', 'owner', 'user'),
  getStatement
);

/**
 * @swagger
 * /api/balance/summary:
 *   get:
 *     summary: Get balance summary (Admin and Owner only)
 *     tags: [Balance]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Balance summary fetched successfully
 *       403:
 *         description: Access denied
 */
router.get('/summary', protect, authorize('admin', 'owner'), balanceSummary);

module.exports = router;
