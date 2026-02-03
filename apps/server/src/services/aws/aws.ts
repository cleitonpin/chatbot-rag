/** biome-ignore-all lint/complexity/noStaticOnlyClass: <explanation> */
import {
	DeleteObjectCommand,
	GetBucketLifecycleConfigurationCommand,
	GetObjectCommand,
	ListObjectsV2Command,
	PutBucketLifecycleConfigurationCommand,
	PutObjectCommand,
	type PutObjectCommandInput,
	S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { sanitizeFileName } from "@/utils/normalizeName";

export abstract class AWS {
	private static s3Instance: S3Client;

	static {
		const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
		const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
		const region = process.env.AWS_REGION;

		if (!accessKeyId || !secretAccessKey || !region) {
			throw new Error(
				"AWS credentials or region are not set in environment variables.",
			);
		}

		AWS.s3Instance = new S3Client({
			credentials: {
				accessKeyId,
				secretAccessKey,
			},
			region,
		});

		console.log("Initialized AWS S3 client", {
			region,
			bucketName: process.env.AWS_BUCKET_NAME,
		});
	}

	static async uploadFile(file: File, id: string): Promise<string> {
		console.log("Uploading file to S3:", file);
		const bucketName = process.env.AWS_BUCKET_NAME;
		if (!bucketName) {
			throw new Error("AWS_BUCKET_NAME is not set in environment variables.");
		}

		const fileBuffer = Buffer.from(await file.arrayBuffer());

		const key = `sessions/${id}/${new Date().toISOString()}-${sanitizeFileName(file.name)}`;

		const params: PutObjectCommandInput = {
			Bucket: bucketName,
			Key: key,
			Body: fileBuffer,
			ContentType: file.type,
		};

		try {
			await AWS.s3Instance.send(new PutObjectCommand(params));

			return key;
		} catch (error) {
			console.error("Error uploading file to S3:", error);
			throw new Error("File upload failed");
		}
	}

	static async getFileUrl(key: string): Promise<string> {
		const bucketName = process.env.AWS_BUCKET_NAME;
		if (!bucketName) {
			throw new Error("AWS_BUCKET_NAME is not set in environment variables.");
		}

		const command = new GetObjectCommand({
			Bucket: bucketName,
			Key: key,
		});

		try {
			const url = await getSignedUrl(AWS.s3Instance, command, {
				expiresIn: 3600,
			});
			return url;
		} catch (error) {
			console.error("Error generating signed URL:", error);
			throw new Error("Failed to generate signed URL");
		}
	}

	static listFiles(prefix: string) {
		const bucketName = process.env.AWS_BUCKET_NAME;
		if (!bucketName) {
			throw new Error("AWS_BUCKET_NAME is not set in environment variables.");
		}

		const command = new ListObjectsV2Command({
			Bucket: bucketName,
			Prefix: prefix,
		});

		return AWS.s3Instance.send(command);
	}

	static async getFileContent(key: string) {
		const bucketName = process.env.AWS_BUCKET_NAME;
		if (!bucketName) {
			throw new Error("AWS_BUCKET_NAME is not set in environment variables.");
		}

		const command = new GetObjectCommand({
			Bucket: bucketName,
			Key: key,
		});

		try {
			const response = await AWS.s3Instance.send(command);
			const body = response.Body;
			if (!body) {
				throw new Error("File content is empty");
			}

			return body.transformToByteArray();
		} catch (error) {
			console.error("Error getting file content:", error);
			throw new Error("Failed to get file content");
		}
	}

	static async setupLifecycleRule() {
		const bucketName = process.env.AWS_BUCKET_NAME;
		if (!bucketName) {
			throw new Error("AWS_BUCKET_NAME is not set in environment variables.");
		}

		const lifecycleRule = {
			Rules: [
				{
					ID: "expire-session-files",
					Status: "Enabled" as const,
					Filter: {
						Prefix: "sessions/",
					},
					Expiration: {
						Days: 1,
					},
				},
			],
		};

		try {
			const getCommand = new GetBucketLifecycleConfigurationCommand({
				Bucket: bucketName,
			});

			try {
				const existing = await AWS.s3Instance.send(getCommand);
				const hasRule = existing.Rules?.some(
					(r) => r.ID === "expire-session-files",
				);
				if (hasRule) {
					console.log("✅ Lifecycle rule 'expire-session-files' já existe");
					return;
				}

				lifecycleRule.Rules = [
					...((existing.Rules || []) as typeof lifecycleRule.Rules),
					...lifecycleRule.Rules,
				];
			} catch (e) {
				const isNoLifecycle =
					e instanceof Error && e.name === "NoSuchLifecycleConfiguration";
				if (!isNoLifecycle) {
					throw e;
				}
			}

			const putCommand = new PutBucketLifecycleConfigurationCommand({
				Bucket: bucketName,
				LifecycleConfiguration: lifecycleRule,
			});

			await AWS.s3Instance.send(putCommand);
		} catch (error) {
			console.error("❌ Erro ao configurar lifecycle rule:", error);
			throw error;
		}
	}

	static async deleteSessionFiles(sessionId: string) {
		const bucketName = process.env.AWS_BUCKET_NAME;
		if (!bucketName) {
			throw new Error("AWS_BUCKET_NAME is not set in environment variables.");
		}

		const prefix = `sessions/${sessionId}/`;

		try {
			const listCommand = new ListObjectsV2Command({
				Bucket: bucketName,
				Prefix: prefix,
			});

			const listResponse = await AWS.s3Instance.send(listCommand);

			if (!listResponse.Contents || listResponse.Contents.length === 0) {
				console.log(`Nenhum arquivo encontrado para a sessão ${sessionId}`);
				return 0;
			}

			let deletedCount = 0;
			for (const object of listResponse.Contents) {
				if (object.Key) {
					const deleteCommand = new DeleteObjectCommand({
						Bucket: bucketName,
						Key: object.Key,
					});

					await AWS.s3Instance.send(deleteCommand);
					deletedCount++;
					console.log(`Arquivo deletado: ${object.Key}`);
				}
			}

			return deletedCount;
		} catch (error) {
			console.error(
				`❌ Erro ao deletar arquivos S3 da sessão ${sessionId}:`,
				error,
			);
			throw new Error("Failed to delete session files from S3");
		}
	}
}
