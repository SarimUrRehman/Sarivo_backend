
// import dotenv from "dotenv";
// dotenv.config();
import express from 'express';
import connectDB from './connection/db.mjs';
import cors from 'cors';
import userRouter from './routes/usersRoute.mjs';
import authRouter from './routes/authRoutes.mjs';
import homepageRouter from './routes/homepageRoutes.mjs';
import brandRouter from './routes/brandRoutes.mjs';
import orderRouter from './routes/orderRoutes.mjs';
import productRouter from './routes/productRoutes.mjs';
import categoryRouter from './routes/categoryRoute.mjs';
import transactionRouter from './routes/transactionRoute.mjs';
import promotionRouter from './routes/promotionRoute.mjs';
import cartRouter from "./routes/cartRoute.mjs";
import storeRouter from './routes/storeRouter.mjs';
import chatRouter from './routes/chatRoute.mjs';
import favRouter from './routes/favRoutes.mjs';



import searchRouter from "./routes/searchRouter.mjs";






const app = express();
const port = 3000;

// CORS configuration
app.use(cors({
    origin: "http://localhost:5173",
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ["Content-Type", "Authorization"], 
    credentials: true
}));

app.use(express.json({ limit: "10mb" }));


app.use(express.json());

// Routes
// ✅ API Routes
app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/products", productRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/brands", brandRouter);
app.use("/api/orders", orderRouter);
app.use("/api/transactions", transactionRouter);
app.use("/api/homepage", homepageRouter);
app.use("/api/promotions", promotionRouter);
app.use("/api/cart", cartRouter);
app.use("/api/ai",searchRouter);
app.use("/api/store",storeRouter);
app.use("/api/chat",chatRouter);
app.use("/api/favorites", favRouter);




app.get('/', (req, res) => {
    res.send('Hello from Express in ES Modules!');
});
// console.log("GEMINI KEY:", process.env.GEMINI_API_KEY);

// ✅ Naya connection style
connectDB().then(() => {
    app.listen(port, () => {
        console.log(`🚀 Server running on http://localhost:${port}`);
        console.log(`✅ Connected to MongoDB Atlas`);
    });
}).catch((err) => {
    console.error("❌ Failed to connect to MongoDB:", err);
});