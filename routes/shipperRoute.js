import express from 'express';
import { addShipper, assignNearestOrder, getShippers, rateShipper, updateShipperLocation } from '../controllers/shipperController.js';


const shipperRouter = express.Router();

shipperRouter.get("/list", getShippers);
shipperRouter.post("/add", addShipper);
shipperRouter.put("/update-location", updateShipperLocation);
shipperRouter.get("/assign-order/:shipperId", assignNearestOrder);
shipperRouter.post("/rate/:shipperId", rateShipper);

export default shipperRouter;
// 402 Lê Hồng Phong, Phường 1, Quận 10, Hồ Chí Minh, Việt Nam