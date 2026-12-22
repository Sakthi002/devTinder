import { Server } from "socket.io";
import crypto from "crypto";
import Chat from "../models/chat";
import type { Server as HttpServer } from "http";

interface JoinChatData {
    firstName: string;
    userId: string;
    targetUserId: string;
}

interface SendMessageData extends JoinChatData {
    lastName: string;
    photoURL: string;
    text: string;
}

const getSecretRoomId = (userId: string, targetUserId: string) => {
    return crypto
        .createHash("sha256")
        .update([userId, targetUserId].sort().join("_"))
        .digest("hex");
};
const intializeSocket = (server: HttpServer) => {
    const io = new Server(server, {
        cors: {
            origin: "http://localhost:5173",
        },
    });

    io.on("connection", (socket) => {
        socket.on(
            "joinChat",
            ({ firstName, userId, targetUserId }: JoinChatData) => {
                const roomId = getSecretRoomId(userId, targetUserId);
                console.log(firstName + " joined the room - " + roomId);
                socket.join(roomId);
            },
        );

        socket.on(
            "sendMessage",
            async ({
                firstName,
                lastName,
                photoURL,
                userId,
                targetUserId,
                text,
            }: SendMessageData) => {
                const roomId = getSecretRoomId(userId, targetUserId);

                try {
                    let chat = await Chat.findOne({
                        participants: { $all: [userId, targetUserId] },
                    });

                    if (!chat) {
                        chat = new Chat({
                            participants: [userId, targetUserId],
                            messages: [],
                        });
                    }
                    chat.messages.push({ senderId: userId, text });

                    await chat.save();

                    const savedMessage =
                        chat.messages[chat.messages.length - 1];

                    io.to(roomId).emit("messageReceived", {
                        senderId: userId,
                        firstName,
                        lastName,
                        photoURL,
                        text,
                        createdAt: savedMessage?.createdAt,
                    });
                } catch (error) {
                    console.error(error);
                }
            },
        );

        socket.on("disconnect", () => {});
    });
};

export default intializeSocket;
