"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const auth_1 = require("../middlewares/auth");
const chat_1 = __importDefault(require("../models/chat"));
const errors_1 = require("../utils/errors");
const chatRouter = express_1.default.Router();
chatRouter.get("/chat/:targetUserId", auth_1.userAuth, async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            throw new Error("Please login");
        }
        const userId = user._id;
        const { targetUserId } = req.params;
        let chat = await chat_1.default.findOne({
            participants: { $all: [userId, targetUserId] },
        })
            .populate({
            path: "messages.senderId",
            select: "firstName lastName photoURL",
        })
            .populate("participants", "firstName lastName photoURL");
        if (!chat) {
            chat = new chat_1.default({
                participants: [userId, targetUserId],
                messages: [],
            });
            await chat.populate("participants", "firstName lastName photoURL");
        }
        await chat.save();
        res.send(chat);
    }
    catch (error) {
        console.error(error);
        res.status(400).send("ERROR : " + (0, errors_1.getErrorMessage)(error));
    }
});
exports.default = chatRouter;
//# sourceMappingURL=chat.js.map