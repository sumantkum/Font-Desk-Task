
import mongoose from 'mongoose';

const helpRequestSchema = new mongoose.Schema({
  requestId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  question: {
    type: String,
    required: true,
    trim: true
  },
  callerId: {
    type: String,
    required: true,
    index: true
  },
  status: {
    type: String,
    enum: ['pending', 'resolved', 'unresolved', 'timed_out'],
    default: 'pending',
    index: true
  },
  aiResponse: {
    type: String,
    default: "Let me check with my supervisor and get back to you."
  },
  supervisorResponse: {
    type: String,
    trim: true
  },
  knowledgeBaseEntry: {
    question: String,
    answer: String,
    learnedAt: Date
  },
  metadata: {
    callSid: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    escalationReason: {
      type: String,
      default: 'unknown_question'
    }
  },
  timeoutAt: {
    type: Date,
    default: () => new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    index: true
  },
  resolvedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Compound indexes for common query patterns
helpRequestSchema.index({ status: 1, createdAt: -1 });
helpRequestSchema.index({ callerId: 1, createdAt: -1 });

// TTL index for automatic cleanup of resolved requests after 30 days
helpRequestSchema.index({ resolvedAt: 1 }, { 
  expireAfterSeconds: 30 * 24 * 60 * 60 
});

// Static method to find pending requests
helpRequestSchema.statics.findPending = function() {
  return this.find({ status: 'pending' })
    .sort({ createdAt: -1 })
    .limit(100);
};

// Instance method to mark as resolved
helpRequestSchema.methods.markAsResolved = function(response) {
  this.status = 'resolved';
  this.supervisorResponse = response;
  this.resolvedAt = new Date();
  return this.save();
};

// Virtual for request age in minutes
helpRequestSchema.virtual('ageInMinutes').get(function() {
  return Math.floor((Date.now() - this.createdAt) / (1000 * 60));
});

const HelpRequest = mongoose.model('HelpRequest', helpRequestSchema);

export default HelpRequest;