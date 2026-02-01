import mongoose from "mongoose";

const serviceareaSchema = new mongoose.Schema({
    restaurant_id: {type:mongoose.Schema.Types.ObjectId, ref: "restaurant"},
    area: {
      type: { type: String, enum: ['Polygon'], default: 'Polygon' },
      coordinates: [[[Number]]],
    },
  });
  const serviceareaModel = mongoose.model('ServiceArea', serviceareaSchema);

serviceareaSchema.index({ area: "2dsphere" });
export default serviceareaModel