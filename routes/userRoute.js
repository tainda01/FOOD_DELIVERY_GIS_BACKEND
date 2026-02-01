import express from 'express';
import { addUser, editUser, getAllUser, getUser, loginUser,registerUser, removeUser } from '../controllers/userController.js';


const userRouter = express.Router();

userRouter.post("/register",registerUser);
userRouter.post("/login",loginUser);
userRouter.post("/add",addUser);
userRouter.post("/edit/:id",editUser);
userRouter.delete("/remove",removeUser);
userRouter.get("/view/:id",getUser);
userRouter.get("/list",getAllUser);

export default userRouter;