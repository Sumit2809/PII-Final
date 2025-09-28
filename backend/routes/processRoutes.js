import express from 'express';
import {
  detectPii,
  redactDocument,
  saveAndLogDocument,
  verifyDocument,
  getRedactionLogs,
} from '../controllers/processController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @route   POST /api/process/detect/:id
 * @desc    Triggers PII detection for a specific document.
 * @access  Private
 */
router.post('/detect/:id', protect, detectPii);

/**
 * @route   POST /api/process/redact/:id
 * @desc    Creates a temporary, redacted version of a document for download.
 * @access  Private
 */
router.post('/redact/:id', protect, redactDocument);

/**
 * @route   POST /api/process/save/:id
 * @desc    Saves the original document's hash to the blockchain.
 * @access  Private
 */
router.post('/save/:id', protect, saveAndLogDocument);

/**
 * @route   GET /api/process/verify/:id
 * @desc    Verifies the integrity of a saved document against the blockchain.
 * @access  Private
 */
router.get('/verify/:id', protect, verifyDocument);

/**
 * @route   GET /api/process/logs/:id
 * @desc    Retrieves the immutable redaction history from the blockchain.
 * @access  Private
 */
router.get('/logs/:id', protect, getRedactionLogs);

export default router;