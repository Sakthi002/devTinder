"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const connectDB = async () => {
    const dbUrl = process.env.DB_CONNECT_SECRET;
    if (!dbUrl) {
        throw Error("DB_CONNECT_SECRET is missing in .env");
    }
    await mongoose_1.default.connect(dbUrl);
};
exports.default = connectDB;
//# sourceMappingURL=database.js.map