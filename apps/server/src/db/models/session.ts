import mongoose, { Schema } from "mongoose";

export interface ISessionDocument extends mongoose.Document {
	userId: Schema.Types.ObjectId;
	sessionId: string;
	title: string;
	isGuest: boolean;
	createdAt: Date;
	updatedAt: Date;
	lastActivity: Date;
	expiresAt: Date;
	messageCount: number;
	documentCount: number;
}

const SessionSchema = new Schema<ISessionDocument>(
	{
		userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
		sessionId: { type: String, required: true, unique: true },
		title: { type: String, required: true },
		isGuest: { type: Boolean, default: false },
		createdAt: { type: Date, default: Date.now },
		updatedAt: { type: Date, default: Date.now },
		lastActivity: { type: Date, default: Date.now },
		expiresAt: { type: Date, required: true },
		messageCount: { type: Number, default: 0 },
		documentCount: { type: Number, default: 0 },
	},
	{
		timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
	},
);

SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
SessionSchema.index({ sessionId: 1 });

export const SessionModel = mongoose.model<ISessionDocument>(
	"Session",
	SessionSchema,
	"sessions",
);
