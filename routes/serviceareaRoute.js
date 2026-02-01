import express from 'express';
import { addDeliveryAreaRestaurant, checkDeliveryArea, getDeliveryArea, listDeliveryArea } from '../controllers/serviceareaController.js';

const servicereaRouter = express.Router();

servicereaRouter.post("/check-delivery-area",checkDeliveryArea);
servicereaRouter.post("/get-service-area/:restaurantId",getDeliveryArea);
servicereaRouter.post("/add",addDeliveryAreaRestaurant);
servicereaRouter.get("/list",listDeliveryArea);

export default servicereaRouter;