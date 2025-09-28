import Document from '../models/Document.js';
import asyncHandler from 'express-async-handler';
import crypto from 'crypto';

/**
 * @desc    Upload a new document, with duplicate checking.
 * @route   POST /api/documents/upload
 * @access  Private
 */
const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('Please select a file');
  }

  // 1. Calculate the hash of the uploaded file to create a unique fingerprint
  const originalFileHash = crypto.createHash('sha256').update(req.file.buffer).digest('hex');

  // 2. Check if a document with this exact hash already exists for the current user
  const existingDocument = await Document.findOne({ 
    originalFileHash: originalFileHash,
    user: req.user._id 
  });

  // 3. If the document already exists, return its details instead of creating a duplicate
  if (existingDocument) {
    res.status(200).json({ // Use 200 OK to indicate an existing resource was found
      _id: existingDocument._id,
      filename: existingDocument.filename,
      createdAt: existingDocument.createdAt,
      message: 'This document has already been uploaded.'
    });
    return; // Stop execution
  }

  // 4. If it's a new document, create a new record in the database
  const document = await Document.create({
    filename: req.file.originalname,
    originalFile: req.file.buffer,
    originalFileHash,
    user: req.user._id,
  });

  res.status(201).json({
    _id: document._id,
    filename: document.filename,
    createdAt: document.createdAt,
  });
});

/**
 * @desc    Get all documents for the logged-in user.
 * @route   GET /api/documents
 * @access  Private
 */
const getUserDocuments = asyncHandler(async (req, res) => {
  const documents = await Document.find({ user: req.user._id })
    .select('-originalFile -redactedFile') // Exclude large file buffers for efficiency
    .sort({ createdAt: -1 }); // Show the most recent documents first

  res.json(documents);
});

/**
 * @desc    Download the original version of a file.
 * @route   GET /api/documents/:id/original
 * @access  Private
 */
const downloadOriginalFile = asyncHandler(async (req, res) => {
    const document = await Document.findOne({ _id: req.params.id, user: req.user._id });

    if (!document) {
        res.status(404);
        throw new Error("Document not found");
    }

    res.setHeader('Content-Disposition', `attachment; filename=${document.filename}`);
    res.send(document.originalFile);
});

/**
 * @desc    Delete a document from the database.
 * @route   DELETE /api/documents/:id
 * @access  Private
 */
const deleteDocument = asyncHandler(async (req, res) => {
  const document = await Document.findOne({ _id: req.params.id, user: req.user._id });

  if (document) {
    await Document.findByIdAndDelete(req.params.id);
    res.json({ message: 'Document removed successfully' });
  } else {
    res.status(404);
    throw new Error('Document not found or user not authorized');
  }
});

export { uploadDocument, getUserDocuments, downloadOriginalFile, deleteDocument };