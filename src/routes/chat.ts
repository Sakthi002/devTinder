import express, { type Request, type Response } from "express";

import { userAuth } from "../middlewares/auth";

import Chat from "../models/chat";

import { getErrorMessage } from "../utils/errors";

const chatRouter = express.Router();

chatRouter.get(
    "/chat/:targetUserId",
    userAuth,
    async (req: Request, res: Response) => {
        try {
            const user = req.user;
            if (!user) {
                throw new Error("Please login");
            }
            const userId = user._id;

            const { targetUserId } = req.params;

            let chat = await Chat.findOne({
                participants: { $all: [userId, targetUserId] },
            })
                .populate({
                    path: "messages.senderId",
                    select: "firstName lastName photoURL",
                })
                .populate("participants", "firstName lastName photoURL");

            if (!chat) {
                chat = new Chat({
                    participants: [userId, targetUserId],
                    messages: [],
                });
                await chat.populate(
                    "participants",
                    "firstName lastName photoURL",
                );
            }

            await chat.save();

            res.send(chat);
        } catch (error) {
            console.error(error);
            res.status(400).send("ERROR : " + getErrorMessage(error));
        }
    },
);
export default chatRouter;
