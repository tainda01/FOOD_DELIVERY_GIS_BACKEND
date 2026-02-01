import restaurantModel from "../models/restaurantModel.js";
import foodModel from "../models/foodModel.js"
import express from "express";
import { getLocation } from "../utilities/openstreetmap.js";

const router = express.Router();

// Lấy ds restaurants 
const getAllRestaurant = async (req,res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = 6; // Số lượng item trên mỗi trang
      const skip = (page - 1) * limit;
    
      const totalItems = await restaurantModel.countDocuments();
      
      const totalPages = Math.ceil(totalItems / limit);
      const restaurants = await restaurantModel.find().skip(skip).limit(limit);
    
        res.json({success:true,data:restaurants,totalPages:totalPages});
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Lỗi khi lấy danh sách nhà hàng" });
      }
}
// 
const getAll = async (req,res) => {
  try {

    const restaurants = await restaurantModel.find();
  
      res.json({success:true,data:restaurants});
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Lỗi khi lấy danh sách nhà hàng" });
    }
}
// Lấy restaurant theo id
const getRestaurantById = async (req,res) => {
  try {
      const data = await restaurantModel.findById(req.params.id);
      res.json({success:true,data:data});
    } catch (error) {
      res.status(500).json({ message: "Food not found" });
    }
}

// 
const addRestaurant = async (req,res) => {
    const { name, phone, address,delivery_radius_km,delivery_fee_per_km } = req.body;
    
    console.log(address);
    
    try {
        const location = await getLocation(address);
        const newRestaurant = new restaurantModel({
          name:name,
          phone:phone,
          address:address,
          location: {
            type: 'Point',
            coordinates: location
          },
          delivery_radius_km:delivery_radius_km,
          delivery_fee_per_km:delivery_fee_per_km
        });

        await newRestaurant.save();
        res.status(201).json(newRestaurant);
      } catch (error) {
        res.status(500).json({ message: "Lỗi khi thêm nhà hàng" });
      }
}

// 
const editRestaurant = async (req,res) => {
    try {
        const updatedRestaurant = await restaurantModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedRestaurant);
      } catch (error) {
        res.status(500).json({ message: "Lỗi khi cập nhật nhà hàng" });
      }
}

// 
const removeRestaurant = async (req,res) => {
    try {
        await restaurantModel.findByIdAndDelete(req.body.id);
        res.json({ message: "Xóa thành công" });
      } catch (error) {
        res.status(500).json({ message: "Lỗi khi xóa nhà hàng" });
      }
}

// Tìm cửa hàng gần nhất dựa trên vị trí người dùng
const findNearestRestaurant = async (req, res) => {
  try {
    const { foodName, userLat, userLng } = req.query;

    if (!foodName || !userLat || !userLng) {
        return res.status(400).json({ message: "Thiếu dữ liệu đầu vào" });
    }

    // Tìm món ăn theo tên
    const foods = await foodModel.find({ name: new RegExp(foodName, "i") });

    if (!foods.length) {
        return res.status(404).json({ message: "Không tìm thấy món ăn" });
    }

    // Lấy danh sách nhà hàng có món đó
    const restaurantIds = foods.map(food => food.restaurant_id);

    // Tìm nhà hàng gần user
    const nearestRestaurants = await restaurantModel.find({
        _id: { $in: restaurantIds },
        location: {
            $near: {
                $geometry: { type: "Point", coordinates: [parseFloat(userLng), parseFloat(userLat)] },
                $maxDistance: 10000 // Bán kính 10km
            }
        }
    });

    res.json(nearestRestaurants);
} catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
}
};

// Routes

export {getAllRestaurant,getAll,getRestaurantById,addRestaurant,editRestaurant,removeRestaurant,findNearestRestaurant}
