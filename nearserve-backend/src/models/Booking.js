import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    providerId: String,
    providerName: String,
    providerCategory: String,
    providerImage: String,
    providerLocation: String,
    serviceId: String,
    serviceName: String,
    date: String,
    timeSlot: String,
    customerName: String,
    phone: String,
    address: String,
    instructions: String,
    basePrice: Number,
    convenienceFee: Number,
    discount: Number,
    totalPrice: Number,
    status: { type: String, enum: ['Confirmed', 'Completed', 'Cancelled'], default: 'Confirmed' },
  },
  { timestamps: true }
);

export default mongoose.model('Booking', bookingSchema);
