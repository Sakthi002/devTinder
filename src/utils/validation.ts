import validator from "validator";

interface SignupData {
    firstName: string;
    lastName: string;
    emailId: string;
    password: string;
}
export const validateSignUpData = function (data: SignupData) {
    const { firstName, lastName, emailId, password } = data;

    if (!firstName || !lastName) {
        throw new Error("Name is not valid");
    } else if (!validator.isEmail(emailId)) {
        throw new Error("Email is not valid");
    } else if (!validator.isStrongPassword(password)) {
        throw new Error("Password is not strong");
    }
};

export const validateEditProfileData = function (
    data: Record<string, unknown>,
) {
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

    return Object.keys(data).every((field) =>
        ALLOWED_EDIT_FIELDS.includes(field),
    );
};
