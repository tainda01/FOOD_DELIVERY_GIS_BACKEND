import mongoose from "mongoose";
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import shipperModel from "../models/shipperModel.js";
import Stripe from 'stripe';
import { getLocation } from "../utilities/openstreetmap.js";


const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const placeOrder = async (req, res) => {
    const frontend_url = "http://localhost:5173";
    try {
        const { userId, items, amount, address } = req.body;

        if (!userId || !items || !amount || !address) {
            return res.status(400).json({ success: false, message: "Missing order information" });
        }

        // console.log(`${address.street}, ${address.city}`);
        const editAddress = `${address.street}, ${address.ward}, ${address.district}, ${address.city}`;
        const location= await getLocation(editAddress);

        const newOrder = new orderModel({
            customer_id: userId,
            items:items,
            amount: amount,
            status: "pending",
            address:editAddress,
            delivery_location:{
                type:'Point',
                coordinates: location,
            },
            order_date:Date.now(),
            route: [{
                timestamp: Date.now(),
                location: {
                  type: 'Point',
                  coordinates: location,
                },
            }],
            payment:false,

        });

        await newOrder.save();
        await userModel.findByIdAndUpdate(userId, { cartData: {} });


        const line_items = items.map((item) => ({
            price_data: {
                currency: "vnd",  
                product_data: { name: item.name },
                unit_amount: item.price * 25525
            },
            quantity: item.quantity
        }));

        line_items.push({
            price_data: {
                currency: "vnd",
                product_data: { name: "Shipping fee" },
                unit_amount: 20000 
            },
            quantity: 1
        });

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items,
            mode: "payment",
            success_url: `${frontend_url}/verify?success=true&orderId=${newOrder._id}`,
            cancel_url: `${frontend_url}/verify?success=false&orderId=${newOrder._id}`
        });

        res.json({ success: true, session_url: session.url });

    } catch (error) {
        console.error("Error when creating order:", error);
        res.status(500).json({ success: false, message: "Server error", error: error.message });
    }
};

const verifyOrder = async (req,res) => {
    const {orderId, success} = req.body;
    try {
        if(success=="true"){
            await orderModel.findByIdAndUpdate(orderId,{payment:true});
            res.json({success:true,message:"Paid"})
        }
        else{
            await orderModel.findByIdAndDelete(orderId);
            res.json({success:false,message:"No Paid"})
        }
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error"})
    }
}

const updateRouteOrder = async (req,res) => {
    if (req.method !== "POST") {
        return res.status(405).json({ message: "Method not allowed" });
    }

    try {
        const { orderId, location } = req.body;

        if (!orderId || !location || !Array.isArray(location.coordinates) || location.coordinates.length !== 2) {
            return res.status(400).json({ message: "Invalid location data" });
        }

        // Cập nhật tuyến đường của đơn hàng
        const updatedOrder = await orderModel.findByIdAndUpdate(
            orderId,
            { $push: { route: { location } } },
            { new: true }
        );

        if (!updatedOrder) {
            return res.status(404).json({ message: "Order not found" });
        }

        res.status(200).json({ message: "Route updated successfully", order: updatedOrder });
    } catch (error) {
        console.error("Error updating order route:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

const userOrders = async (req,res) => {
    try {
        const orders = await orderModel.find({customer_id:req.body.userId});
        res.json({ success: true, data:orders });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server error", error: error.message });
    }
}

const listOrders = async (req,res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 5; // Số lượng item trên mỗi trang
        const skip = (page - 1) * limit;
      
        const totalItems = await orderModel.countDocuments();
        
        const totalPages = Math.ceil(totalItems / limit);
        const orders = await orderModel.find({}).skip(skip).limit(limit);
      
        res.status(200).json({success:true,data:orders,totalPages:totalPages})
    } catch (error) {
        res.status(500).json({success:false,message:"Errors"})
    }
}

// api get list orders user 
const getUserOrders = async (req, res) => {
    try {
        const { userId } = req.params;
        const orders = await orderModel.find({ userId });
        res.json({ success: true, data: orders });
    } catch (error) {
        res.status(500).json({ success: false, message: "Lỗi server!" });
    }
};

// api update order status
const updateStatus = async (req,res) => {
    const status = req.body.status;
    try {
        await orderModel.findByIdAndUpdate(req.body.orderId,{status:status})
        if(status==="delivered"){
            const shipper = await shipperModel.findOne({assigned_order:req.body.orderId})
            
            await shipperModel.findByIdAndUpdate(shipper._id,{
                status:"available",
                assigned_order: null
            })
        }
        res.status(201).json({success:true,message:"Status Updated"})
    } catch (error) {
        console.log(error);
        res.status(500).json({success:false,message:"Error"})
    }
}
const updateRoute = async (req,res) => {
    try {
        const { location } = req.body; // Lấy vị trí mới từ frontend

        const order = await orderModel.findById(req.params.orderId);
        if (!order) return res.status(404).json({ message: "Order not found" });

        order.route.push({ timestamp: new Date(), location });
        await order.save();

        res.json({ message: "Route updated successfully", route: order.route });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}
// API theo dõi trạng thái đơn hàng
const trackStatusOrder = async (req, res) => {
    try {
        const { order_id } = req.params;
        if (!order_id) {
            return res.status(400).json({ success: false, message: "Thiếu mã đơn hàng." });
        }

        const order = await orderModel.findById(order_id);
        if (!order) {
            return res.status(404).json({ success: false, message: "Không tìm thấy đơn hàng." });
        }

        res.json({
            success: true,
            order_status: order.status,
            delivery_location: order.delivery_location,
            route: order.route, // Lộ trình của shipper (nếu có)
        });
    } catch (error) {
        console.error("Lỗi khi theo dõi đơn hàng:", error);
        res.status(500).json({ success: false, message: "Lỗi server." });
    }
};

const trackOrder = async (req,res) => {
    try {
        const order = await orderModel.findById(req.body.orderId);
        if (!order) return res.status(404).json({ message: "Order not found" });

        const shipper = await shipperModel.findById(order.shipper_id);
        if (!shipper) return res.status(404).json({ message: "Shipper not found" });

        res.json({
            status: order.status,
            shipperLocation: shipper.current_location,
            deliveryLocation: order.delivery_location,
            route: order.route 
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

const getStats = async (req,res) => {
    try {
        const totalOrders = await orderModel.countDocuments();
        const totalDelivered = await orderModel.countDocuments({ status: "delivered" });
        const totalCanceled = await orderModel.countDocuments({ status: "canceled" });
        const totalRevenue = await orderModel.aggregate([
          { $match: { status: "delivered" } },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ]);
        
        res.status(200).json({
          totalOrders,
          totalDelivered,
          totalCanceled,
          totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0,
        });
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
}

const getRevenueByFood = async (req,res) => {
    try {
        const revenueByItem = await orderModel.aggregate([
          { $match: { status: "delivered" } },
          { $unwind: "$items" }, 
          { 
            $group: { 
              _id: "$items.name",
              totalRevenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } }
            } 
          },
          { $sort: { totalRevenue: -1 } }
        ]);
    
        res.json(revenueByItem);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
}

export {placeOrder,verifyOrder,userOrders,listOrders,getUserOrders,updateStatus,updateRoute,trackStatusOrder,trackOrder,getStats,getRevenueByFood}