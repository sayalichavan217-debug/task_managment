import mongoose from 'mongoose';

const subtaskSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    completed: {
      type: Boolean,
      default: false
    }
  },
  { _id: false }
);

const commentSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true
    },
    author: {
      type: String,
      required: true,
      trim: true
    },
    avatar: {
      type: String,
      default: '?'
    },
    text: {
      type: String,
      required: true,
      trim: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

export const VALID_STATUSES = ['todo', 'in_progress', 'in_review', 'done'];
export const VALID_PRIORITIES = ['urgent', 'high', 'medium', 'low'];
export const VALID_ISSUE_TYPES = ['story', 'task', 'bug'];

const taskSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [200, 'Task title cannot exceed 200 characters']
    },
    description: {
      type: String,
      default: '',
      trim: true
    },
    columnId: {
      type: String,
      enum: {
        values: VALID_STATUSES,
        message: 'Status/columnId must be one of: todo, in_progress, in_review, done'
      },
      default: 'todo'
    },
    status: {
      type: String,
      enum: {
        values: VALID_STATUSES,
        message: 'Status must be one of: todo, in_progress, in_review, done'
      },
      default: 'todo'
    },
    issueType: {
      type: String,
      enum: {
        values: VALID_ISSUE_TYPES,
        message: 'Issue type must be one of: story, task, bug'
      },
      default: 'task'
    },
    priority: {
      type: String,
      enum: {
        values: VALID_PRIORITIES,
        message: 'Priority must be one of: urgent, high, medium, low'
      },
      default: 'medium'
    },
    assigneeId: {
      type: String,
      default: ''
    },
    assignee: {
      type: String,
      default: 'Unassigned'
    },
    tags: {
      type: [String],
      default: []
    },
    storyPoints: {
      type: Number,
      default: 1,
      min: 0
    },
    dueDate: {
      type: String,
      default: ''
    },
    projectId: {
      type: String,
      default: 'PRJ-101',
      trim: true,
      index: true
    },
    reporterId: {
      type: String,
      default: ''
    },
    reporter: {
      type: String,
      default: ''
    },
    order: {
      type: Number,
      default: 0
    },
    subtasks: {
      type: [subtaskSchema],
      default: []
    },
    comments: {
      type: [commentSchema],
      default: []
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

// Keep columnId and status synchronized before saving
taskSchema.pre('validate', function syncStatusAndColumn(next) {
  if (this.isModified('columnId') && !this.isModified('status')) {
    this.status = this.columnId;
  } else if (this.isModified('status') && !this.isModified('columnId')) {
    this.columnId = this.status;
  } else if (!this.columnId && this.status) {
    this.columnId = this.status;
  } else if (this.columnId && !this.status) {
    this.status = this.columnId;
  }
  next();
});

const Task = mongoose.model('Task', taskSchema);

export default Task;
