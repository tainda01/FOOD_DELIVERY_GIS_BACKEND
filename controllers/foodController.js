import foodModel from "../models/foodModel.js";
import fs from 'fs';
import { getLocation } from "../utilities/openstreetmap.js";

// get food item
const getFood = async (req,res) => {

    try {
        const food = await foodModel.findById(req.params.id);
        res.json({success:true,food:food});
      } catch (error) {
        res.status(500).json({ message: "Food not found" });
      }
}


// add food item
const addFood = async (req,res) => {
    
    if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
    }

    let image_filename = `${req.file.filename}`;

    const food = new foodModel({
        name:req.body.name,
        description:req.body.description,
        price:req.body.price,
        category:req.body.category,
        image:image_filename
    })

    try {
        await food.save();
        res.json({success:true,message:"Food Added"})
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error"})
    }
}

const updateFood = async (req,res) => {
    
    // if (!req.file) {
    //     return res.status(400).json({ message: "No file uploaded" });
    // }

    // // let image_filename = `${req.file.filename}`;

    const food = {
        name:req.body.name,
        description:req.body.description,
        price:req.body.price,
        category:req.body.category,
        image: req.body.image,
        available: req.body.available,
        restaurant_id: req.body.restaurant_id,
        sizes: [],
    }

    try {
        await foodModel.findByIdAndUpdate(req.params.id, food, { new: true });
        res.json({success:true,message:"Food Added"})
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error"})
    }
}


// all food list

const listFood = async (req,res) =>{
    try {
        const searchQuery = String(req.query.searchText || "").trim();
        const page = parseInt(req.query.page) || 1;
        const limit = 8; // Số lượng item trên mỗi trang
        const skip = (page - 1) * limit;
    
        const totalItems = await foodModel.countDocuments();
        
        const totalPages = Math.ceil(totalItems / limit);
        if(req.query.searchText){
            const foods = await foodModel.find({name: { $regex: searchQuery, $options: "i" }}).populate("restaurant_id", "name").skip(skip).limit(limit);
            res.json({success:true,data:foods,totalPages:totalPages});
        }
        else{
            const foods = await foodModel.find().populate("restaurant_id", "name").skip(skip).limit(limit);
            res.json({success:true,data:foods,totalPages:totalPages});
        }

    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error"})
    }
}

const listFoodCategory = async (req,res) =>{
    try {
        const category = req.params;
        const foods = await foodModel.find({category:category});
        res.json({success:true,data:foods})
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error"})
    }
}

const listFoodRestaurant = async (req,res) => {
    try {
        const { restaurant_id } = req.query;
        if (!restaurant_id) return res.status(400).json({ success: false, message: "Missing restaurant_id" });
    
        const foods = await foodModel.find({ restaurant_id }).lean();
        res.json({ success: true, data: foods });
      } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server error" });
      }
}
// remove food

const removeFood = async (req,res) => {
    try {
        const food = await foodModel.findById(req.body.id);
        fs.unlink(`uploads/${food.image}`,()=>{});
        await foodModel.findByIdAndDelete(req.body.id)

        res.json({success:true,message:"Food Removed"})

    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error"})
    }
}
export {addFood,getFood,listFood,listFoodRestaurant,listFoodCategory,updateFood,removeFood};