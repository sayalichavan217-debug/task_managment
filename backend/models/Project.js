import mongoose from 'mongoose';

export const VALID_PROJECT_STATUSES = ['active', 'on_hold', 'completed', 'archived'];

const projectSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true
    },
    key: {
      type: String,
      required: [true, 'Project key is required'],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: [10, 'Project key cannot exceed 10 characters']
    },
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      maxlength: [120, 'Project name cannot exceed 120 characters']
    },
    description: {
      type: String,
      default: '',
      trim: true
    },
    status: {
      type: String,
      enum: {
        values: VALID_PROJECT_STATUSES,
        message: 'Status must be one of: active, on_hold, completed, archived'
      },
      default: 'active'
    },
    ownerId: {
      type: String,
      default: ''
    },
    ownerName: {
      type: String,
      default: ''
    },
    members: {
      type: [String],
      default: []
    },
    color: {
      type: String,
      default: '#0052cc'
    },
    dueDate: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

const Project = mongoose.model('Project', projectSchema);

export default Project;
