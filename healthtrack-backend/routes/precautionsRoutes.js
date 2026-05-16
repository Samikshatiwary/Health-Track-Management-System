const express = require('express');
const router = express.Router();
const { getPrecautions } = require('../controllers/precautionsController');
const { protect } = require('../middleware/auth');
const resolveProfile = require('../middleware/resolveProfile');

/**
 * @openapi
 * /api/precautions:
 *   get:
 *     tags: [Precautions]
 *     summary: Personalized precautions (food/lifestyle/monitoring/symptoms) derived from active meds, auto-detected conditions, and life stage
 *     parameters:
 *       - $ref: '#/components/parameters/ProfileHeader'
 *     responses:
 *       200:
 *         description: Triggers + matched rules grouped by category
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: object
 *                   properties:
 *                     triggers: { type: array, items: { type: object } }
 *                     count: { type: integer }
 *                     byCategory:
 *                       type: object
 *                       properties:
 *                         medication: { type: array, items: { type: object } }
 *                         food: { type: array, items: { type: object } }
 *                         lifestyle: { type: array, items: { type: object } }
 *                         monitoring: { type: array, items: { type: object } }
 *                         "symptoms-to-watch": { type: array, items: { type: object } }
 */
router.get('/', protect, resolveProfile(), getPrecautions);

module.exports = router;
