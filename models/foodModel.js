import mongoose from "mongoose";

const foodSchema = new mongoose.Schema({
    name: String,
    restaurant_id: { type: mongoose.Schema.Types.ObjectId, ref: "restaurant" },
    price: Number,
    category: String,
    description: String,
    image: String,
    available: { type: Boolean, default: true },
    sizes: [{
      size: String,
      price: Number,
    }],
  }, { timestamps: true });

const foodModel = mongoose.models.food || mongoose.model("food",foodSchema);

export default foodModel;