"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConnectionRequest = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const { Schema } = mongoose_1.default;
const connectRequestSchema = new Schema({
    fromUserId: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: "User",
    },
    toUserId: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: "User",
    },
    status: {
        type: String,
        required: true,
        enum: {
            values: ["interested", "ignored", "accepted", "rejected"],
            message: "{VALUE} is not a valid status",
        },
    },
}, { timestamps: true });
connectRequestSchema.pre("save", function () {
    const connectRequest = this;
    if (connectRequest.fromUserId.equals(connectRequest.toUserId)) {
        throw new Error("You cant send request to you");
    }
});
connectRequestSchema.index({ fromUserId: 1, toUserId: 1 });
exports.ConnectionRequest = mongoose_1.default.model("ConnectionRequest", connectRequestSchema);
//# sourceMappingURL=connectionRequest.js.map