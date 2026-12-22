"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const authRouter = express_1.default.Router();
const errors_1 = require("../utils/errors");
const user_1 = __importDefault(require("../models/user"));
const validation_1 = require("../utils/validation");
const bcrypt_1 = __importDefault(require("bcrypt"));
// Create user
authRouter.post("/signup", async (req, res) => {
    try {
        // 1. validate
        (0, validation_1.validateSignUpData)(req.body);
        // 2. hash the password
        const { firstName, lastName, emailId, password } = req.body;
        const hashPassword = await bcrypt_1.default.hash(password, 10);
        if (req.body?.skills?.length > 10) {
            throw new Error("Skills more than 10 not allowed");
        }
        const user = new user_1.default({
            firstName,
            lastName,
            emailId,
            password: hashPassword,
        });
        const savedUser = await user.save();
        const token = await savedUser.getJWT();
        res.cookie("token", token, {
            expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        });
        res.json({ message: "User added successfully!", data: savedUser });
    }
    catch (err) {
        res.status(400).send("Error occured::" + (0, errors_1.getErrorMessage)(err));
    }
});
authRouter.post("/login", async (req, res) => {
    try {
        const { emailId, password } = req.body;
        const user = await user_1.default.findOne({ emailId: emailId });
        if (!user) {
            throw new Error("Invalid credentials!");
        }
        const isValidPassword = await user.validatePassword(password);
        if (isValidPassword) {
            const token = await user.getJWT();
            res.cookie("token", token, {
                expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            });
            res.json({ message: "Login successful!", data: user });
        }
        else {
            throw new Error("Invalid credentials!");
        }
    }
    catch (e) {
        res.status(400).send(`ERROR : ${(0, errors_1.getErrorMessage)(e)}`);
    }
});
authRouter.post("/logout", (req, res) => {
    // res.cookie('token', null, { expires : new Date(Date.now() )});
    res.clearCookie("token");
    res.send("Logged out successfully");
});
exports.default = authRouter;
//# sourceMappingURL=auth.js.map