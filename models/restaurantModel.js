import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema({
    name: String,
    phone: String,
    address: String,
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true },
    },
    delivery_radius_km: Number,
    delivery_fee_per_km: Number,
  }, { timestamps: true });
restaurantSchema.index({ location: '2dsphere' });

const restaurantModel = mongoose.models.restaurant || mongoose.model("restaurant",restaurantSchema);

export default restaurantModel;

