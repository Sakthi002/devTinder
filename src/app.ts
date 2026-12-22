import "dotenv/config";
import express from "express";
import http from "http";
import cookieParser from "cookie-parser";
import cors from "cors";

import initializeSocket from "./utils/socket";
import connectDB from "./config/database";

import authRouter from "./routes/auth";
import profileRouter from "./routes/profile";
import requestRouter from "./routes/request";
import userRouter from "./routes/user";
import paymentRouter from "./routes/payment";
import chatRouter from "./routes/chat";

import "./utils/cronJobs";

const app = express();

app.use(express.json());

app.use(cookieParser());

app.use(
    cors({
        origin: ["http://localhost:5173", "https://sakthivelmunusami.in"],
        credentials: true,
    }),
);

app.use("/", authRouter);
app.use("/", profileRouter);
app.use("/", requestRouter);
app.use("/", userRouter);
app.use("/", paymentRouter);
app.use("/", chatRouter);

const server = http.createServer(app);

initializeSocket(server);

connectDB()
    .then(() => {
        console.log("Database connected successfully");

        const PORT = process.env.PORT || 3000;

        server.listen(PORT, () => {
            console.log(
                `Server running successfully at port ${PORT}!!!!!!!!!!!`,
            );
        });
    })
    .catch((e: unknown) => {
        console.error("Error::Not connected to Database", e);
    });
