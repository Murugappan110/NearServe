import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    applicationId: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    fullName: String,
    email: String,
    phone: String,
    category: String,
    experienceYears: Number,
    location: String,
    skills: [String],
    description: String,
    startingPrice: Number,
    photoDataUrl: String,
    status: { type: String, enum: ['Under Review', 'Approved'], default: 'Under Review' },
  },
  { timestamps: true }
);

export default mongoose.model('ProviderApplication', applicationSchema);
