import mongoose, { Schema, models } from 'mongoose';

export interface IUser {
  _id: string;
  userId: string;
  name: string;
  createdAt: Date;
  lastLogin: Date;
}

const UserSchema = new Schema<IUser>({
  userId: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  lastLogin: {
    type: Date,
    default: Date.now,
  },
});

const User = models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
