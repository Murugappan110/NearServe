import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    sender: { type: String, enum: ['user', 'provider'], required: true },
    text: { type: String, required: true },
    timestamp: String,
  },
  { _id: false }
);

const conversationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    providerId: { type: String, required: true },
    unreadCount: { type: Number, default: 0 },
    messages: { type: [messageSchema], default: [] },
  },
  { timestamps: true }
);

conversationSchema.index({ user: 1, providerId: 1 }, { unique: true });
export default mongoose.model('Conversation', conversationSchema);
