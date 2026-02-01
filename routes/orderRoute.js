import express from "express";
import authMiddleware from "../middleware/auth.js";
import { getRevenueByFood, getStats, getUserOrders, listOrders, placeOrder, trackOrder, trackStatusOrder, updateRoute, updateStatus, userOrders, verifyOrder } from "../controllers/orderController.js";

const orderRouter = express.Router();

orderRouter.post("/place",authMiddleware,placeOrder);
orderRouter.post("/verify",verifyOrder);
orderRouter.post("/userorders",authMiddleware,userOrders);
orderRouter.get('/list',listOrders)
orderRouter.get("/user/:userId/orders", getUserOrders )
orderRouter.post("/status",updateStatus)
orderRouter.post("/update-route/:orderId",updateRoute)
orderRouter.get("/track-status/:order_id", trackStatusOrder);
orderRouter.post("/track", trackOrder);
orderRouter.get("/stats", getStats);
orderRouter.get("/revenue-by-item", getRevenueByFood);


export default orderRouter;