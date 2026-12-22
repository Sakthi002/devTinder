"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateEditProfileData = exports.validateSignUpData = void 0;
const validator_1 = __importDefault(require("validator"));
const validateSignUpData = function (data) {
    const { firstName, lastName, emailId, password } = data;
    if (!firstName || !lastName) {
        throw new Error("Name is not valid");
    }
    else if (!validator_1.default.isEmail(emailId)) {
        throw new Error("Email is not valid");
    }
    else if (!validator_1.default.isStrongPassword(password)) {
        throw new Error("Password is not strong");
    }
};
exports.validateSignUpData = validateSignUpData;
const validateEditProfileData = function (data) {
    const ALLOWED_EDIT_FIELDS = [
        "firstName",
        "lastName",
        "emailId",
        "age",
        "gender",
        "about",
        "skills",
        "photoURL",
    ];
    return Object.keys(data).every((field) => ALLOWED_EDIT_FIELDS.includes(field));
};
exports.validateEditProfileData = validateEditProfileData;
//# sourceMappingURL=validation.js.map