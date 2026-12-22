import mongoose from "mongoose";
const { Schema } = mongoose;
import validator from "validator";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const userSchema = new Schema(
    {
        firstName: {
            type: String,
            required: true,
            minLength: 4,
            maxLength: 50,
        },
        lastName: {
            type: String,
        },
        emailId: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
            validate: {
                validator: (value: string) => validator.isEmail(value),
                message: (props: { value: string }) =>
                    `${props.value} is not a valid email`,
            },
        },
        password: {
            type: String,
            required: true,
            validate: {
                validator: (value: string) => validator.isStrongPassword(value),
                message: "Not a strong password",
            },
        },
        age: {
            type: Number,
            min: 18,
        },
        gender: {
            type: String,
            validate: {
                validator: (value: string) => {
                    return ["male", "female", "others"].includes(value);
                },
                message: (props: { value: string }) =>
                    `${props.value} is not a valid gender`,
            },
        },
        about: {
            type: String,
            default: "Default description for a user",
        },
        photoURL: {
            type: String,
            default:
                "https://www.pngfind.com/pngs/m/292-2924933_image-result-for-png-file-user-icon-black.png",
            validate: {
                validator: (value: string) => validator.isURL(value),
                message: (props: { value: string }) =>
                    `${props.value} not a valid URL`,
            },
        },
        isPremium: {
            type: Boolean,
            default: false,
        },
        membershipType: { type: String },
        skills: {
            type: [String],
        },
    },
    {
        timestamps: true,
        methods: {
            getJWT() {
                const secret = process.env.JWT_SECRET;
                if (!secret) {
                    throw new Error("JWT_SECRET is missing in .env");
                }
                return jwt.sign({ _id: this.id }, secret);
            },
            validatePassword(password: string) {
                return bcrypt.compare(password, this.password);
            },
        },
    },
);

const User = mongoose.model("User", userSchema);

export type UserDoc = InstanceType<typeof User>;

export default User;
