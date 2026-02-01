
import express from 'express';
import { addRestaurant, editRestaurant, findNearestRestaurant, getAll, getAllRestaurant, getRestaurantById, removeRestaurant } from '../controllers/restaurantController.js';

const restaurantRouter = express.Router();

restaurantRouter.get("/find-nearest", findNearestRestaurant);
restaurantRouter.post("/edit/:id", editRestaurant);
restaurantRouter.post("/add", addRestaurant);
restaurantRouter.post("/remove", removeRestaurant);
restaurantRouter.get("/list", getAllRestaurant);
restaurantRouter.get("/get-all", getAll);
restaurantRouter.get("/get/:id", getRestaurantById);

export default restaurantRouter;