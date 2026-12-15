import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    city: { type: String, enum: ['Chennai', 'Bengaluru', 'Hyderabad', 'Coimbatore'], default: 'Chennai' },
    address: { type: String, default: '' },
    avatarInitials: { type: String, default: '' },
    joinedDate: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
