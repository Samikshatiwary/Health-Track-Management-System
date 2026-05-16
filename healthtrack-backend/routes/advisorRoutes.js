const express = require('express');
const router = express.Router();
const { getReport } = require('../controllers/advisorController');
const { protect } = require('../middleware/auth');
const resolveProfile = require('../middleware/resolveProfile');

/**
 * @openapi
 * /api/advisor/report:
 *   get:
 *     tags: [Advisor]
 *     summary: Composite health report — score 0-100, advisor findings bucketed, plus the input snapshot used
 *     parameters:
 *       - $ref: '#/components/parameters/ProfileHeader'
 *     responses:
 *       200:
 *         description: Health report payload
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: object
 *                   properties:
 *                     score:
 *                       type: object
 *                       properties:
 *                         composite: { type: integer, nullable: true }
 *                         components: { type: object }
 *                         confidence: { type: number }
 *                     findings: { type: array, items: { type: object } }
 *                     buckets:
 *                       type: object
 *                       properties:
 *                         act: { type: array, items: { type: object } }
 *                         watch: { type: array, items: { type: object } }
 *                         ok: { type: array, items: { type: object } }
 */
router.get('/report', protect, resolveProfile(), getReport);

module.exports = router;
