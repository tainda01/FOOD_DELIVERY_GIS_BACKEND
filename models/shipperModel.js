import mongoose from "mongoose";

const shipperSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "user" },
    status: { type: String, enum: ['available', 'busy', 'offline'],default: 'offline'},
    current_location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true },
    },
    assigned_order: mongoose.Schema.Types.ObjectId,
  }, { timestamps: true });
shipperSchema.index({ current_location: '2dsphere' });

const shipperModel = mongoose.models.shipper || mongoose.model("shipper",shipperSchema);

export default shipperModel;