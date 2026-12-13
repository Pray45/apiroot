// User model - defines the user schema for MongoDB
import mongoose, { type Document, type Model } from 'mongoose';

export interface IUser {
  email: string;
  name: string;
  password: string;
  accessToken: string | null;
  refreshToken: string | null;
  isActive: boolean;
  isUpdated: boolean;
  isDeleted: boolean;
  deletedAt: Date | null;
  lastUpdatedAt: Date | null;
  lastLogin: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserDocument extends IUser, Document {}

const userSchema = new mongoose.Schema<IUserDocument>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false, // Don't return password by default
    },
    accessToken: {
      type: String,
      default: null,
    },
    refreshToken: {
      type: String,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isUpdated: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    lastUpdatedAt: {
      type: Date,
      default: null,
    },
    lastLogin: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: Record<string, unknown>) => {
        delete ret.password;
        delete ret.accessToken;
        delete ret.refreshToken;
        // Don't show deleted users in normal queries
        if (ret.isDeleted) {
          return null;
        }
        return ret;
      },
    },
  }
);

userSchema.index({ createdAt: -1 });
userSchema.index({ isDeleted: 1 });
userSchema.index({ isUpdated: 1 });

const User: Model<IUserDocument> = mongoose.model<IUserDocument>('User', userSchema);

export default User;
