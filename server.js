import express from "express"
import cors from "cors"
import { connectDB } from "./config/db.js"
import foodRouter from "./routes/foodRoute.js"
import userRouter from "./routes/userRoute.js"
import cartRouter from "./routes/cartRoute.js"
import orderRouter from "./routes/orderRoute.js"
import restaurantRouter from "./routes/restaurantRoute.js"

import 'dotenv/config'
import shipperRouter from "./routes/shipperRoute.js"
import serviceareaRouter from "./routes/serviceareaRoute.js"  

const app = express()
const port = process.env.PORT || 4000;

// middleware
app.use(express.json())
app.use(cors())

// api endpoints
app.use("/api/food", foodRouter)
app.use("/images", express.static('uploads'))
app.use("/api/user", userRouter)
app.use("/api/cart", cartRouter)
app.use("/api/order", orderRouter)
app.use("/api/restaurant", restaurantRouter)
app.use("/api/shipper", shipperRouter)
app.use("/api/servicearea", serviceareaRouter)

app.get("/", (req, res) => {
    res.send("API Working")
})

// Middleware xử lý lỗi
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: "Internal Server Error" });
});

// connection database & start server
const startServer = async () => {
    try {
        await connectDB();
        console.log("Database connected successfully!");

        app.listen(port, () => {
            console.log(`Server started on http://localhost:${port}`);
        });
    } catch (error) {
        console.error("Database connection failed!", error);
        process.exit(1);
    }
};

startServer();


