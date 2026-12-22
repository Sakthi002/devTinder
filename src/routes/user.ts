import express, { type Request, Response } from "express";
import { userAuth } from "../middlewares/auth";
import { ConnectionRequest } from "../models/connectionRequest";
import User from "../models/user";
import { getErrorMessage } from "../utils/errors";
const userRouter = express.Router();

const USER_SAFE_DATA = "firstName lastName photoURL about skills age gender";

userRouter.get(
    "/user/requests/received",
    userAuth,
    async (req: Request, res: Response) => {
        try {
            const loggedInUser = req.user;
            if (!loggedInUser) {
                throw new Error("User not found");
            }

            const connectionRequests = await ConnectionRequest.find({
                toUserId: loggedInUser._id,
                status: "interested",
            }).populate("fromUserId", USER_SAFE_DATA);

            res.json({
                message: "Data fetched successfully",
                data: connectionRequests,
            });
        } catch (err) {
            res.status(500).json({
                message: `ERROR : ${getErrorMessage(err)}`,
            });
        }
    },
);

userRouter.get("/user/connections", userAuth, async (req, res) => {
    try {
        const loggedInUser = req.user;
        if (!loggedInUser) {
            throw new Error("User not found");
        }
        const connectionRequests = await ConnectionRequest.find({
            $or: [
                { toUserId: loggedInUser._id, status: "accepted" },
                { fromUserId: loggedInUser._id, status: "accepted" },
            ],
        })
            .populate("fromUserId", USER_SAFE_DATA)
            .populate("toUserId", USER_SAFE_DATA);

        const data = connectionRequests.map((item) => {
            if (item.fromUserId.equals(loggedInUser._id)) {
                return item.toUserId;
            }
            return item.fromUserId;
        });

        res.json({ message: "Data fetched successfully", data });
    } catch (err) {
        res.status(400).json({ message: getErrorMessage(err) });
    }
});

userRouter.get("/feed", userAuth, async (req, res) => {
    try {
        const page = Math.max(Number(req.query.page) || 1, 1);
        const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
        const skip = (page - 1) * limit;

        const loggedInUser = req.user;

        if (!loggedInUser) {
            throw new Error("User not found");
        }

        // User should see users in the feed except
        // 1. own card
        // 2. connections
        // 3. ignored connections
        // 4. interested connections

        const existingConnections = await ConnectionRequest.find({
            $or: [
                { fromUserId: loggedInUser._id },
                { toUserId: loggedInUser._id },
            ],
        }).select("fromUserId toUserId");

        const hideUsers = new Set<string>();

        existingConnections.forEach((req) => {
            hideUsers.add(req.fromUserId.toString());
            hideUsers.add(req.toUserId.toString());
        });

        const result = await User.find({
            $and: [
                { _id: { $nin: Array.from(hideUsers) } },
                { _id: { $ne: loggedInUser._id } },
            ],
        })
            .select(USER_SAFE_DATA)
            .skip(skip)
            .limit(limit);

        res.json({ message: "Data fetched successfully", data: result });
    } catch (err) {
        res.status(400).json({ message: getErrorMessage(err) });
    }
});

export default userRouter;
