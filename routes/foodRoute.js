import express from "express";
import { addFood, getFood, listFood, listFoodCategory, listFoodRestaurant, removeFood, updateFood } from "../controllers/foodController.js";

import multer from "multer";

const foodRouter = express.Router();

// Image Storage Engine

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // Thư mục lưu trữ file
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only images are allowed'), false);
    }
};

const upload = multer({ storage, fileFilter });

foodRouter.post("/add",upload.single("image"),addFood)
foodRouter.get("/list",listFood)
foodRouter.get("/get/:id",getFood)
foodRouter.get("/get-by-category/:category",listFoodCategory)
foodRouter.get("/get-by-restaurant",listFoodRestaurant)
foodRouter.put("/edit/:id",updateFood)
foodRouter.delete("/remove",removeFood)


export default foodRouter