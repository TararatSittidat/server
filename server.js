
import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import prisma from "./config/prisma.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import mealRoutes from "./routes/mealRoutes.js";
import selfcareRoutes from "./routes/selfcareRoutes.js";
import aiAnalysisRoutes from "./routes/aiAnalysisRoutes.js";
import sellerRoutes from "./routes/sellerRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import cartDetailRoutes from "./routes/cartDetailRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import orderDetailRoutes from "./routes/orderDetailRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// ทดสอบ Server
app.get("/", (req, res) => {
    res.json({
        message: "Server is running"
    });
});

// เชื่อมต่อ Auth Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/health", healthRoutes);
app.use("/api/meals", mealRoutes);
app.use("/api/selfcares", selfcareRoutes);
app.use("/api/ai-analyses", aiAnalysisRoutes);
app.use("/api/sellers", sellerRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/cart-details", cartDetailRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/order-details", orderDetailRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/admins", adminRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reviews", reviewRoutes);





const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
