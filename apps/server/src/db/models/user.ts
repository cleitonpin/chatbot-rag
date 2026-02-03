import mongoose, { Schema } from "mongoose";

export interface IUser extends mongoose.Document {
	email: string;
	name: string;
	picture?: string;
	emailVerified?: boolean;
	createdAt: Date;
	updatedAt: Date;
	lastLogin?: Date;
}

const UserSchema = new Schema<IUser>(
	{
		email: { type: String, required: true, unique: true },
		name: { type: String, required: true },
		picture: { type: String, default: "" },
		emailVerified: { type: Boolean, default: false },
		createdAt: { type: Date, default: Date.now },
		updatedAt: { type: Date, default: Date.now },
		lastLogin: { type: Date },
	},
	{
		timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
	},
);

UserSchema.index({ email: 1 });

export const UserModel = mongoose.model<IUser>("User", UserSchema, "users");
