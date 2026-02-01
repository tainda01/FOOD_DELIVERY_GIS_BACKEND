import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {type:String,required: true},
    email: {type:String,required: true},
    password:{type:String,required: true},
    phone: {type:String,required: true},
    role: { type: String, enum: ['customer', 'shipper', 'admin'] },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true },
    },
    address: {type:String,required: true},
    cartData:{
        type:Object,default:{}
    }
  }, { timestamps: true });

userSchema.index({ location: '2dsphere' });

const userModel = mongoose.models.user || mongoose.model("user",userSchema);

export default userModel;