import userModel from "../models/userModel.js";
import jwt from 'jsonwebtoken';
import bcrypt from "bcrypt";
import validator from "validator";
import { getLocation } from "../utilities/openstreetmap.js";

const getAllUser = async (req,res) => {
    try {
        const users = await userModel.find();
        res.json({success:true,data:users});
    } catch (err) {
        res.status(500).json({ error: "Lỗi server!" });
    }
}

const getUser = async (req,res) => {
    try {
        const user = await userModel.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, message: "Không tìm thấy người dùng!" });
        }

        res.json({success:true,data:user});
    } catch (error) {
        console.error("Lỗi khi lấy người dùng:", error);
        res.status(500).json({ success: false, message: "Lỗi server!" });
    }
  }

const addUser = async (req,res) => {
    
    const { name, password, email, phone, address,role } = req.body;
    try {

        const exist = await userModel.findOne({ email });
        if (exist) {
            return res.json({ success: false, message: "User already exists" });
        }

        // Kiểm tra email hợp lệ
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" });
        }

        // Kiểm tra mật khẩu mạnh
        if (password.length < 8) {
            return res.json({ success: false, message: "Please enter a strong password" });
        }

        // Băm mật khẩu
        const salt = await bcrypt.genSalt(10);
        const hashedPW = await bcrypt.hash(password, salt);

        // Lấy tọa độ từ OpenStreetMap
        const location = await getLocation(address); 

        // Kiểm tra nếu tọa độ không hợp lệ
        if (!Array.isArray(location) || location.length !== 2) {
            return res.json({ success: false, message: "Không lấy được tọa độ từ địa chỉ" });
        }

        // Tạo user mới
        const newUser = new userModel({
            name,
            email,
            password: hashedPW,
            phone,
            role: role,
            location: {
                type: 'Point',
                coordinates: location, 
            },
            address
        });

        await newUser.save();
        res.json({ success: true, message: "Thêm người dùng thành công!" });
    } catch (err) {
        res.status(500).json({ error: "Lỗi server!" });
    }
}


const editUser = async (req,res) => {
    const {name,email,phone,password,address,role} = req.body;
    try {
        // Kiểm tra mật khẩu mạnh
        if (password.length < 8) {
            return res.json({ success: false, message: "Please enter a strong password" });
        }

        // Băm mật khẩu
        const salt = await bcrypt.genSalt(10);
        const hashedPW = await bcrypt.hash(password, salt);

        // Lấy tọa độ từ OpenStreetMap
        const location = await getLocation(address); 

        // Kiểm tra nếu tọa độ không hợp lệ
        if (!Array.isArray(location) || location.length !== 2) {
            return res.json({ success: false, message: "Không lấy được tọa độ từ địa chỉ" });
        }
        const editUser = {
            name,
            email,
            password: hashedPW,
            phone,
            role: role,
            location: {
                type: 'Point',
                coordinates: location, 
            },
            address
        };
        await userModel.findByIdAndUpdate(req.params.id, editUser);
        res.json({ success: true, message: "Cập nhật thành công!" });
    } catch (err) {
        res.status(500).json({ error: "Lỗi server!" });
    }
}

const removeUser = async (req,res) => {
    try {
        await userModel.findByIdAndDelete(req.body.id);
        res.json({ success: true, message: "Xóa thành công!" });
    } catch (err) {
        res.status(500).json({ error: "Lỗi server!" });
    }
}
const loginUser = async (req,res) => {
    const {email,password} = req.body;
    try {
        const user = await userModel.findOne({email});

        if (!user) {
            return res.json({success:false,message:"User doesn't exists"})
        }

        const isMatch = await bcrypt.compare(password,user.password)
        if(!isMatch){
            return res.json({success:false,message:"Invalid credentials"})
        }

        const token = createToken(user._id);
        res.json({success:true,token})

    } catch (error) {
        console.log("Error");
        res.json({success:false,message:"Error"})
    }
}

const createToken = (id) =>{
    return jwt.sign({id},process.env.JWT_SECRET)
}
const registerUser = async (req, res) => {
    const { name, password, email, phone, address } = req.body;
    try {
        // Kiểm tra user đã tồn tại chưa
        const exist = await userModel.findOne({ email });
        if (exist) {
            return res.json({ success: false, message: "User already exists" });
        }

        // Kiểm tra email hợp lệ
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" });
        }

        // Kiểm tra mật khẩu mạnh
        if (password.length < 8) {
            return res.json({ success: false, message: "Please enter a strong password" });
        }

        // Băm mật khẩu
        const salt = await bcrypt.genSalt(10);
        const hashedPW = await bcrypt.hash(password, salt);

        // Lấy tọa độ từ OpenStreetMap
        const location = await getLocation(address); 

        // Kiểm tra nếu tọa độ không hợp lệ
        if (!Array.isArray(location) || location.length !== 2) {
            return res.json({ success: false, message: "Không lấy được tọa độ từ địa chỉ" });
        }

        // Tạo user mới
        const newUser = new userModel({
            name,
            email,
            password: hashedPW,
            phone,
            role: "customer",
            location: {
                type: 'Point',
                coordinates: location, 
            },
            address
        });

        // Lưu user vào database
        const user = await newUser.save();
        const token = createToken(user._id);

        res.json({ success: true, token });
    } catch (error) {
        console.error("Lỗi:", error);
        res.json({ success: false, message: "Error" });
    }
};

export {loginUser,registerUser,getUser,getAllUser,addUser,editUser,removeUser}