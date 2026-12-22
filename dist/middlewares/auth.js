"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userAuth = void 0;
const user_1 = __importDefault(require("../models/user"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const userAuth = async (req, res, next) => {
    try {
        const { token } = req.cookies;
        if (!token) {
            return res.status(401).send("Please login to continue");
        }
        const secret = process.env.JWT_SECRET;
        if (!secret) {
            throw new Error("JWT_SECRET is missing in .env");
        }
        const { _id } = (await jsonwebtoken_1.default.verify(token, secret));
        const user = await user_1.default.findById(_id);
        if (!user) {
            throw new Error("User not found");
        }
        req.user = user;
        next();
    }
    catch (e) {
        const message = e instanceof Error ? e.message : "Something went wrong";
        res.status(400).send("ERROR : " + message);
    }
};
exports.userAuth = userAuth;
//# sourceMappingURL=auth.js.map