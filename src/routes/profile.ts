import express, { type Request, Response } from "express";
const profileRouter = express.Router();

import { userAuth } from "../middlewares/auth";
import { validateEditProfileData } from "../utils/validation";

import bcrypt from "bcrypt";
import validator from "validator";
import { getErrorMessage } from "../utils/errors";

profileRouter.get(
    "/profile/view",
    userAuth,
    async (req: Request, res: Response) => {
        try {
            const user = req.user;

            if (!user) {
                throw new Error("User not found");
            }

            res.send(user);
        } catch (e) {
            res.status(400).send(`ERROR : ${getErrorMessage(e)}`);
        }
    },
);

profileRouter.patch("/profile/edit", userAuth, async (req, res) => {
    try {
        if (!validateEditProfileData(req.body)) {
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
    } catch (e) {
        res.status(400).json({ message: `ERROR : ${getErrorMessage(e)}` });
    }
});

profileRouter.patch("/profile/password", userAuth, async (req, res) => {
    try {
        const loggedInUser = req.user;
        if (!loggedInUser) {
            throw new Error("User not found");
        }
        const isValidExistingPassword = await loggedInUser.validatePassword(
            req.body.existingPassword,
        );

        if (!isValidExistingPassword) {
            throw new Error("Invalid existing password");
        }

        if (!validator.isStrongPassword(req.body.newPassword)) {
            throw new Error("Enter strong password");
        }

        const hashPassword = await bcrypt.hash(req.body.newPassword, 10);

        loggedInUser.password = hashPassword;

        await loggedInUser.save();

        res.json({ message: "Password updated successfully!" });
    } catch (e) {
        res.status(400).send(`ERROR : ${getErrorMessage(e)}`);
    }
});

export default profileRouter;
