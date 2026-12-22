import User, { type UserDoc } from "../models/user";
import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";

declare global {
    namespace Express {
        interface Request {
            user?: UserDoc;
        }
    }
}

export const userAuth = async (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    try {
        const { token } = req.cookies;

        if (!token) {
            return res.status(401).send("Please login to continue");
        }

        const secret = process.env.JWT_SECRET;

        if (!secret) {
            throw new Error("JWT_SECRET is missing in .env");
        }

        const { _id } = (await jwt.verify(token, secret)) as { _id: string };

        const user = await User.findById(_id);

        if (!user) {
            throw new Error("User not found");
        }

        req.user = user;

        next();
    } catch (e) {
        const message = e instanceof Error ? e.message : "Something went wrong";
        res.status(400).send("ERROR : " + message);
    }
};
