"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const socket_io_1 = require("socket.io");
const crypto_1 = __importDefault(require("crypto"));
const chat_1 = __importDefault(require("../models/chat"));
const getSecretRoomId = (userId, targetUserId) => {
    return crypto_1.default
        .createHash("sha256")
        .update([userId, targetUserId].sort().join("_"))
        .digest("hex");
};
const intializeSocket = (server) => {
    const io = new socket_io_1.Server(server, {
        cors: {
            origin: "http://localhost:5173",
        },
    });
    io.on("connection", (socket) => {
        socket.on("joinChat", ({ firstName, userId, targetUserId }) => {
            const roomId = getSecretRoomId(userId, targetUserId);
            console.log(firstName + " joined the room - " + roomId);
            socket.join(roomId);
        });
        socket.on("sendMessage", async ({ firstName, lastName, photoURL, userId, targetUserId, text, }) => {
            const roomId = getSecretRoomId(userId, targetUserId);
            try {
                let chat = await chat_1.default.findOne({
                    participants: { $all: [userId, targetUserId] },
                });
                if (!chat) {
                    chat = new chat_1.default({
                        participants: [userId, targetUserId],
                        messages: [],
                    });
                }
                chat.messages.push({ senderId: userId, text });
                await chat.save();
                const savedMessage = chat.messages[chat.messages.length - 1];
                io.to(roomId).emit("messageReceived", {
                    senderId: userId,
                    firstName,
                    lastName,
                    photoURL,
                    text,
                    createdAt: savedMessage?.createdAt,
                });
            }
            catch (error) {
                console.error(error);
            }
        });
        socket.on("disconnect", () => { });
    });
};
exports.default = intializeSocket;
//# sourceMappingURL=socket.js.map