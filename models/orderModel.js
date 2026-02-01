import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    customer_id: mongoose.Schema.Types.ObjectId,
    shipper_id: mongoose.Schema.Types.ObjectId,
    items: {
        type:Array,required:true
    },
    amount: Number,
    status: { type: String, enum: ['pending', 'preparing', 'on_the_way', 'delivered', 'canceled'] },
    address:String,
    delivery_location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true },
    },
    order_date:{
      type:Date,default:Date.now()
    },
    payment:{
      type:Boolean,default:false
    },
    route: [{
      timestamp: Date,
      location: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], required: true },
      },
    }],
  }, { timestamps: true });
orderSchema.index({ delivery_location: '2dsphere' });

const orderModel = mongoose.models.order || mongoose.model("order",orderSchema);

export default orderModel;