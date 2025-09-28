import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  // Core file details
  filename: { type: String, required: true },
  originalFile: { type: Buffer, required: true },
  originalFileHash: { type: String, required: true },
  
  // Link to the user who uploaded the document
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  },
  
  // PII detection results from the Python service
  detectedPii: { type: [Object], default: [] },
  
  // Workflow and blockchain fields
  isSaved: { type: Boolean, default: false },
  blockchainTransactionId: { type: String },

  // Auto-delete field
  expireAt: {
    type: Date,
    default: () => new Date(Date.now() + 5 * 60 * 1000), // Default to 5 minutes from creation
  },

  accessLogs: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timestamp: { type: Date, default: Date.now },
    transactionId: { type: String },
  }],

}, {
  timestamps: true,
});

// TTL index for auto-deletion
documentSchema.index({ "expireAt": 1 }, { expireAfterSeconds: 0 });

const Document = mongoose.model('Document', documentSchema);

export default Document;