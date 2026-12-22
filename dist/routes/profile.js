"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const profileRouter = express_1.default.Router();
const auth_1 = require("../middlewares/auth");
const validation_1 = require("../utils/validation");
const bcrypt_1 = __importDefault(require("bcrypt"));
const validator_1 = __importDefault(require("validator"));
const errors_1 = require("../utils/errors");
profileRouter.get("/profile/view", auth_1.userAuth, async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            throw new Error("User not found");
        }
        res.send(user);
    }
    catch (e) {
        res.status(400).send(`ERROR : ${(0, errors_1.getErrorMessage)(e)}`);
    }
});
profileRouter.patch("/profile/edit", auth_1.userAuth, async (req, res) => {
    try {
        if (!(0, validation_1.validateEditProfileData)(req.body)) {
            throw new Error("Invalid Edit Request");
        }
        const loggedInUser = req.user;
        if (!loggedInUser) {
            throw new Error("User not found");
        }
        loggedInUser.set(req.body);
        await loggedInUser.save();
        res.json({
            message: `${loggedInUser.firstName} - your profile is updated.`,
            data: loggedInUser,
        });
    }
    catch (e) {
        res.status(400).json({ message: `ERROR : ${(0, errors_1.getErrorMessage)(e)}` });
    }
});
profileRouter.patch("/profile/password", auth_1.userAuth, async (req, res) => {
    try {
        const loggedInUser = req.user;
        if (!loggedInUser) {
            throw new Error("User not found");
        }
        const isValidExistingPassword = await loggedInUser.validatePassword(req.body.existingPassword);
        if (!isValidExistingPassword) {
            throw new Error("Invalid existing password");
        }
        if (!validator_1.default.isStrongPassword(req.body.newPassword)) {
            throw new Error("Enter strong password");
        }
        const hashPassword = await bcrypt_1.default.hash(req.body.newPassword, 10);
        loggedInUser.password = hashPassword;
        await loggedInUser.save();
        res.json({ message: "Password updated successfully!" });
    }
    catch (e) {
        res.status(400).send(`ERROR : ${(0, errors_1.getErrorMessage)(e)}`);
    }
});
exports.default = profileRouter;
//# sourceMappingURL=profile.js.map