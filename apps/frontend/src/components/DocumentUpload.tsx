import React, { useState, useCallback } from "react";
import { Upload, File, X, CheckCircle, Loader } from "lucide-react";

interface Document {
	id: string;
	name: string;
	size: number;
	status: "uploading" | "processing" | "ready" | "error";
	uploadedAt: Date;
}

interface DocumentUploadProps {
	documents: Document[];
	onUpload: (files: FileList) => void;
	onRemove: (id: string) => void;
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({
	documents,
	onUpload,
	onRemove,
}) => {
	const [isDragOver, setIsDragOver] = useState(false);

	const handleDragOver = useCallback((e: React.DragEvent) => {
		e.preventDefault();
		setIsDragOver(true);
	}, []);

	const handleDragLeave = useCallback((e: React.DragEvent) => {
		e.preventDefault();
		setIsDragOver(false);
	}, []);

	const handleDrop = useCallback(
		(e: React.DragEvent) => {
			e.preventDefault();
			setIsDragOver(false);
			const files = e.dataTransfer.files;
			if (files.length > 0) {
				onUpload(files);
			}
		},
		[onUpload],
	);

	const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files && e.target.files.length > 0) {
			onUpload(e.target.files);
		}
	};

	const formatFileSize = (bytes: number) => {
		if (bytes === 0) return "0 Bytes";
		const k = 1024;
		const sizes = ["Bytes", "KB", "MB", "GB"];
		const i = Math.floor(Math.log(bytes) / Math.log(k));
		return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
	};

	const getStatusIcon = (status: Document["status"]) => {
		switch (status) {
			case "uploading":
				return <Loader className="w-4 h-4 animate-spin text-blue-500" />;
			case "processing":
				return <Loader className="w-4 h-4 animate-spin text-orange-500" />;
			case "ready":
				return <CheckCircle className="w-4 h-4 text-green-500" />;
			case "error":
				return <X className="w-4 h-4 text-red-500" />;
			default:
				return null;
		}
	};

	const getStatusText = (status: Document["status"]) => {
		switch (status) {
			case "uploading":
				return "Uploading...";
			case "processing":
				return "Processing embeddings...";
			case "ready":
				return "Ready to chat";
			case "error":
				return "Error processing";
			default:
				return "";
		}
	};

	return (
		<div className="space-y-6">
			<div
				className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
					isDragOver
						? "border-blue-400 bg-blue-50 dark:bg-blue-900/20"
						: "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
				}`}
				onDragOver={handleDragOver}
				onDragLeave={handleDragLeave}
				onDrop={handleDrop}
			>
				<div className="flex flex-col items-center space-y-4">
					<div className="p-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full">
						<Upload className="w-8 h-8 text-white" />
					</div>
					<div>
						<h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
							Upload PDF Documents
						</h3>
						<p className="text-gray-600 dark:text-gray-300 mb-4">
							Drag and drop your PDF files here, or click to browse
						</p>
						<input
							type="file"
							accept=".pdf"
							multiple
							onChange={handleFileInput}
							className="hidden"
							id="file-upload"
						/>
						<label
							htmlFor="file-upload"
							className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 cursor-pointer"
						>
							Choose Files
						</label>
					</div>
				</div>
			</div>

			{documents.length > 0 && (
				<div className="space-y-3">
					<h4 className="font-semibold text-gray-900 dark:text-white">
						Uploaded Documents
					</h4>
					{documents.map((doc) => (
						<div
							key={doc.id}
							className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200"
						>
							<div className="flex items-center space-x-3">
								<div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
									<File className="w-5 h-5 text-red-600 dark:text-red-400" />
								</div>
								<div>
									<h5 className="font-medium text-gray-900 dark:text-white">
										{doc.name}
									</h5>
									<p className="text-sm text-gray-500 dark:text-gray-400">
										{formatFileSize(doc.size)} • {getStatusText(doc.status)}
									</p>
								</div>
							</div>
							<div className="flex items-center space-x-2">
								{getStatusIcon(doc.status)}
								<button
									onClick={() => onRemove(doc.id)}
									className="p-1 text-gray-400 dark:text-gray-500 hover:text-red-500 transition-colors duration-200"
								>
									<X className="w-4 h-4" />
								</button>
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	);
};
