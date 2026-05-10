import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  // COMMON FIELDS (For both Main and Sub)
  name: {
    type: String,
    required: [true, 'Category name is required'],
    trim: true,
    maxlength: [50, 'Category name cannot exceed 50 characters']
  },
  description: {
    type: String,
    maxlength: [250, 'Description cannot exceed 250 characters']
  },
  imageUrl: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum:['active' , 'inactive'],
    default: 'active'
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true
  },
  
  // 🔥 DIFFERENTIATOR FIELD
  categoryType: {
    type: String,
    enum: ['main', 'sub'], // ✅ Only these two values allowed
    required: true
  },
  
  // 🔥 ONLY FOR SUB-CATEGORIES
  parentCategory: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    // ✅ Required only for sub-categories
    required: function() {
      return this.categoryType === 'sub';
    }
  }
  
}, {
  timestamps: true
});

// Auto-generate slug
categorySchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');
  }
  next();
});

export default mongoose.model('Category', categorySchema);