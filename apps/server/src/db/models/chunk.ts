import mongoose, { Schema } from "mongoose";

export interface IChunk extends mongoose.Document {
	sourceKey: string;
	text: string;
	embedding: number[];
}

const ChunkSchema = new Schema<IChunk>({
	sourceKey: { type: String, required: true },
	text: { type: String, required: true },
	embedding: { type: [Number], required: true },
});

ChunkSchema.index({ sourceKey: 1 });

export const ChunkModel = mongoose.model<IChunk>(
	"Chunk",
	ChunkSchema,
	"embeddings",
);
