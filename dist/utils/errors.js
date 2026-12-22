"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getErrorMessage = void 0;
const getErrorMessage = (e) => e instanceof Error ? e.message : "Something went wrong";
exports.getErrorMessage = getErrorMessage;
//# sourceMappingURL=errors.js.map