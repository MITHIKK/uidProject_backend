const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  // Core payment info (8 fields)
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'USD'
  },
  paymentMethod: {
    type: String,
    enum: ['credit-card', 'debit-card', 'paypal', 'bank-transfer', 'cash'],
    required: true
  },
  transactionId: {
    type: String,
    unique: true,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'refunded', 'cancelled'],
    default: 'pending'
  },
  
  // Payment Details (9 fields)
  paymentDate: {
    type: Date,
    default: Date.now
  },
  dueDate: {
    type: Date,
    required: true
  },
  cardLastFour: {
    type: String
  },
  cardType: {
    type: String,
    enum: ['visa', 'mastercard', 'amex', 'discover']
  },
  billingAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: { type: String, default: 'US' }
  },
  tax: {
    type: Number,
    default: 0
  },
  discount: {
    type: Number,
    default: 0
  },
  totalAmount: {
    type: Number,
    required: true
  },
  processingFee: {
    type: Number,
    default: 0
  },
  
  // Additional Information (8 fields)
  paymentGateway: {
    type: String,
    enum: ['stripe', 'paypal', 'square', 'manual'],
    default: 'stripe'
  },
  gatewayTransactionId: {
    type: String
  },
  receiptNumber: {
    type: String,
    unique: true
  },
  refundAmount: {
    type: Number,
    default: 0
  },
  refundDate: {
    type: Date
  },
  refundReason: {
    type: String
  },
  notes: {
    type: String
  },
  invoiceUrl: {
    type: String
  },
  
  // Auto-save fields
  lastSaved: {
    type: Date,
    default: Date.now
  },
  draftData: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

// Generate receipt number before saving
paymentSchema.pre('save', function(next) {
  if (!this.receiptNumber) {
    this.receiptNumber = 'RCP-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  }
  next();
});

// Index for efficient queries
paymentSchema.index({ student: 1, paymentDate: -1 });
paymentSchema.index({ instructor: 1, paymentDate: -1 });
paymentSchema.index({ status: 1 });

module.exports = mongoose.model('Payment', paymentSchema);