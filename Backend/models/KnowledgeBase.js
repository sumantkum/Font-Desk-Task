import mongoose from 'mongoose';

const knowledgeBaseSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  normalizedQuestion: {
    type: String,
    index: true
  },
  answer: {
    type: String,
    required: true,
    trim: true
  },
  source: {
    type: String,
    enum: ['initial', 'learned'],
    default: 'learned'
  },
  confidence: {
    type: Number,
    default: 1.0,
    min: 0,
    max: 1
  },
  usageCount: {
    type: Number,
    default: 0
  },
  tags: [{
    type: String,
    trim: true
  }],
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  lastUsed: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Text search index for question and answer
knowledgeBaseSchema.index({ 
  question: 'text', 
  normalizedQuestion: 'text',
  answer: 'text' 
});

// Compound index for active knowledge items
knowledgeBaseSchema.index({ isActive: 1, confidence: -1 });

// Pre-save middleware to normalize question
knowledgeBaseSchema.pre('save', function(next) {
  if (this.isModified('question')) {
    this.normalizedQuestion = this.question
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  next();
});

// Static method to find by question (case-insensitive)
knowledgeBaseSchema.statics.findByQuestion = function(question) {
  const normalized = question
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
    
  return this.findOne({ 
    normalizedQuestion: normalized,
    isActive: true 
  });
};

// Instance method to increment usage
knowledgeBaseSchema.methods.incrementUsage = function() {
  this.usageCount += 1;
  this.lastUsed = new Date();
  return this.save();
};

const KnowledgeBase = mongoose.model('KnowledgeBase', knowledgeBaseSchema);

export default KnowledgeBase;