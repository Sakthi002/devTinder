import express, { type Request, type Response } from "express";

const authRouter = express.Router();

import { getErrorMessage } from "../utils/errors";
import User from "../models/user";

import { validateSignUpData } from "../utils/validation";
import bcrypt from "bcrypt";

// Create user
authRouter.post("/signup", async (req: Request, res: Response) => {
    try {
        // 1. validate
        validateSignUpData(req.body);

        // 2. hash the password
        const { firstName, lastName, emailId, password } = req.body;

        const hashPassword = await bcrypt.hash(password, 10);

        if (req.body?.skills?.length > 10) {
            throw new Error("Skills more than 10 not allowed");
        }

        const user = new User({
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
    } catch (err) {
        res.status(400).send("Error occured::" + getErrorMessage(err));
    }
});

authRouter.post("/login", async (req: Request, res: Response) => {
    try {
        const { emailId, password } = req.body;

        const user = await User.findOne({ emailId: emailId });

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
        } else {
            throw new Error("Invalid credentials!");
        }
    } catch (e) {
        res.status(400).send(`ERROR : ${getErrorMessage(e)}`);
    }
});

authRouter.post("/logout", (req: Request, res: Response) => {
    // res.cookie('token', null, { expires : new Date(Date.now() )});
    res.clearCookie("token");

    res.send("Logged out successfully");
});

export default authRouter;
