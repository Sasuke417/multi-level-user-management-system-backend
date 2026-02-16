const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { getDownline } = require('../controllers/user.controller');

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User hierarchy management
 */

/**
 * @swagger
 * /api/users/downline:
 *   get:
 *     summary: Get complete downline hierarchy
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Downline fetched
 */
router.get('/downline', protect, getDownline);

module.exports = router;
