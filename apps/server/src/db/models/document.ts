import mongoose, { Schema } from "mongoose";

export interface IDocumentDocument extends mongoose.Document {
	sessionId: Schema.Types.ObjectId;
	userId: Schema.Types.ObjectId;
	name: string;
	originalName: string;
	type: string;
	size: number;
	key: string;
	url: string;
	status: "processing" | "completed" | "failed";
	errorMessage?: string;
	chunksCount: number;
	uploadCompletedAt: Date;
	processingCompletedAt?: Date;
	createdAt: Date;
	updatedAt: Date;
}

const DocumentSchema = new Schema<IDocumentDocument>(
	{
		sessionId: { type: Schema.Types.ObjectId, ref: "Session", required: true },
		userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
		name: { type: String, required: true },
		originalName: { type: String, required: true },
		type: { type: String, required: true },
		size: { type: Number, required: true },
		key: { type: String, required: true, unique: true },
		url: { type: String, required: true },
		status: {
			type: String,
			enum: ["processing", "completed", "failed"],
			default: "processing",
			required: true,
		},
		errorMessage: { type: String, default: "" },
		chunksCount: { type: Number, default: 0 },
		uploadCompletedAt: { type: Date, default: Date.now },
		processingCompletedAt: { type: Date },
	},
	{
		timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
	},
);

const DocumentModel = mongoose.model<IDocumentDocument>(
	"Document",
	DocumentSchema,
);

export default DocumentModel;
