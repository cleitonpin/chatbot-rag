import mongoose, { Schema } from "mongoose";

export interface IMessageDocument extends mongoose.Document {
	sessionId: Schema.Types.ObjectId;
	userId: Schema.Types.ObjectId;
	content: string;
	role: "user" | "bot";
	messageType: "text" | "image" | "file";
	tokensUsed: number;
	responseTime: number;
	createdAt: Date;
	updatedAt: Date;
}

const MessageSchema = new Schema<IMessageDocument>(
	{
		sessionId: { type: Schema.Types.ObjectId, ref: "Session", required: true },
		userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
		content: { type: String, required: true },
		role: { type: String, enum: ["user", "bot"], required: true },
		messageType: {
			type: String,
			enum: ["text", "image", "file"],
			required: true,
		},
		tokensUsed: { type: Number, default: 0 },
		responseTime: { type: Number, default: 0 },
	},
	{
		timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
	},
);

const MessageModel = mongoose.model<IMessageDocument>("Message", MessageSchema);

export default MessageModel;
