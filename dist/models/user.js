"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const { Schema } = mongoose_1.default;
const validator_1 = __importDefault(require("validator"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const userSchema = new Schema({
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
            validator: (value) => validator_1.default.isEmail(value),
            message: (props) => `${props.value} is not a valid email`,
        },
    },
    password: {
        type: String,
        required: true,
        validate: {
            validator: (value) => validator_1.default.isStrongPassword(value),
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
            validator: (value) => {
                return ["male", "female", "others"].includes(value);
            },
            message: (props) => `${props.value} is not a valid gender`,
        },
    },
    about: {
        type: String,
        default: "Default description for a user",
    },
    photoURL: {
        type: String,
        default: "https://www.pngfind.com/pngs/m/292-2924933_image-result-for-png-file-user-icon-black.png",
        validate: {
            validator: (value) => validator_1.default.isURL(value),
            message: (props) => `${props.value} not a valid URL`,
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
}, {
    timestamps: true,
    methods: {
        getJWT() {
            const secret = process.env.JWT_SECRET;
            if (!secret) {
                throw new Error("JWT_SECRET is missing in .env");
            }
            return jsonwebtoken_1.default.sign({ _id: this.id }, secret);
        },
        validatePassword(password) {
            return bcrypt_1.default.compare(password, this.password);
        },
    },
});
const User = mongoose_1.default.model("User", userSchema);
exports.default = User;
//# sourceMappingURL=user.js.map