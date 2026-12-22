"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const { Schema } = mongoose_1.default;
const messageSchema = new Schema({
    senderId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    text: {
        type: String,
        required: true,
    },
}, { timestamps: true });
const chatSchema = new Schema({
    participants: [
        { type: mongoose_1.default.Schema.Types.ObjectId, ref: "User", required: true },
    ],
    messages: [messageSchema],
});
const Chat = mongoose_1.default.model("Chat", chatSchema);
exports.default = Chat;
//# sourceMappingURL=chat.js.map