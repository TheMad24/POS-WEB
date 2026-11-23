import mongoose from "mongoose";
import { ROLE_LIST , ROLES } from "../config/roles.js";

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    username: { type: String, required: true, trim: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false },
    roles:{
        type: [{ type: String, enum: ROLE_LIST}],
        default: [ROLES.SALESMAN],
        validate: (v) => v.length > 0,
    },
    active: { type: Boolean, default: true },
    tokenVersion: { type: Number, default: 0 },
},
    {timestamps: true}
);

userSchema.set('toJSON', {
    transform: (doc, ret) => {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
    }
});

export const User = mongoose.model('User', userSchema);