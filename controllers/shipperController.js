import shipperModel from '../models/shipperModel.js';
import orderModel from '../models/orderModel.js';
import userModel from '../models/userModel.js';
import { getLocation } from '../utilities/openstreetmap.js';
import mongoose from 'mongoose';

// Lấy ds shipper
const getShippers = async (req,res) => {
    try {
        const shippers = await shipperModel.find().populate("user_id", "name email phone");
        res.json(shippers);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}

// Thêm shipper
const addShipper = async (req,res) => {
    try {
        const { userId, status, location } = req.body;

        // Kiểm tra user có tồn tại không
        const user = await userModel.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // lấy địa chỉ
        const newLocation = await getLocation(location);

        // Tạo shipper mới
        const newShipper = new shipperModel({
            user_id: userId,
            status: status || "available",
            current_location: {
                type: "Point",
                coordinates: newLocation,
            },
        }); 

        await newShipper.save();
        res.status(201).json({ message: "Shipper added successfully", shipper: newShipper });
    } catch (error) {
        console.error("Error adding shipper:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
}
// Cập nhật vị trí hiện tại của shipper
const updateShipperLocation = async (req, res) => {
    try {
        const { user_id, latitude, longitude } = req.body;
        
        if (!user_id || latitude === undefined || longitude === undefined) {
            return res.status(400).json({ message: "Thiếu thông tin cần thiết" });
        }
        
        const shipper = await shipperModel.findOne({ user_id });
        if (!shipper) {
            return res.status(404).json({ message: "Không tìm thấy shipper" });
        }
        
        shipper.current_location.coordinates = [longitude, latitude];
        await shipper.save();
        
        res.json({ message: "Cập nhật vị trí thành công", shipper });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Lỗi server" });
    }
};


// Gán đơn hàng gần nhất cho shipper
const assignNearestOrder = async (req, res) => {
    const { shipperId } = req.params;
    const session = await mongoose.startSession();
    
    try {
        session.startTransaction();

        const shipper = await shipperModel.findById(shipperId).session(session);
        if (!shipper) {
            console.error("Shipper not found:", shipperId);
            return res.status(404).json({ success: false, message: "Shipper not found" });
        }

        const nearestOrder = await orderModel.findOne({
            status: "pending",
            delivery_location: {
                $near: {
                    $geometry: shipper.current_location,
                    $maxDistance: 10000
                }
            }
        }).session(session);

        if (!nearestOrder) {
            console.warn("No suitable order found for shipper:", shipperId);
            return res.json({ success: false, message: "No suitable order found" });
        }

        nearestOrder.route.push({
            timestamp: new Date(),
            location: {
                type: "Point",
                coordinates: shipper.current_location.coordinates,
            }
        });
        nearestOrder.shipper_id = shipperId;
        nearestOrder.status = "on_the_way";
        await nearestOrder.save({ session });

        shipper.status = "busy";
        shipper.assigned_order=nearestOrder._id;
        await shipper.save({ session });

        await session.commitTransaction();
        session.endSession();

        res.json({ success: true, data: nearestOrder });
    } catch (error) {
        await session.abortTransaction();
        session.endSession();

        console.error("Error assigning order:", error);
        res.status(500).json({ success: false, message: "Server error", error: error.message });
    }
};

// Đánh giá shipper
const rateShipper = async (req, res) => {
    const { shipperId } = req.params;
    const { rating, comment, customerId } = req.body;
    try {
        const newReview = new reviewModel({ shipper_id: shipperId, rating, comment, customer_id: customerId });
        await newReview.save();
        res.json({ success: true, message: "Review submitted" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server error" });
    }
};

export {getShippers,addShipper,updateShipperLocation,assignNearestOrder,rateShipper};