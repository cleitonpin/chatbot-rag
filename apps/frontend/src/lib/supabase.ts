import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
	throw new Error("Missing Supabase environment variables");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
	public: {
		Tables: {
			documents: {
				Row: {
					id: string;
					user_id: string;
					name: string;
					size: number;
					status: "uploading" | "processing" | "ready" | "error";
					uploaded_at: string;
					file_url?: string;
				};
				Insert: {
					id?: string;
					user_id: string;
					name: string;
					size: number;
					status?: "uploading" | "processing" | "ready" | "error";
					uploaded_at?: string;
					file_url?: string;
				};
				Update: {
					id?: string;
					user_id?: string;
					name?: string;
					size?: number;
					status?: "uploading" | "processing" | "ready" | "error";
					uploaded_at?: string;
					file_url?: string;
				};
			};
			conversations: {
				Row: {
					id: string;
					user_id: string;
					title: string;
					last_message: string;
					message_count: number;
					created_at: string;
					updated_at: string;
				};
				Insert: {
					id?: string;
					user_id: string;
					title: string;
					last_message: string;
					message_count?: number;
					created_at?: string;
					updated_at?: string;
				};
				Update: {
					id?: string;
					user_id?: string;
					title?: string;
					last_message?: string;
					message_count?: number;
					created_at?: string;
					updated_at?: string;
				};
			};
			messages: {
				Row: {
					id: string;
					conversation_id: string;
					content: string;
					sender: "user" | "bot";
					document_reference?: string;
					created_at: string;
				};
				Insert: {
					id?: string;
					conversation_id: string;
					content: string;
					sender: "user" | "bot";
					document_reference?: string;
					created_at?: string;
				};
				Update: {
					id?: string;
					conversation_id?: string;
					content?: string;
					sender?: "user" | "bot";
					document_reference?: string;
					created_at?: string;
				};
			};
		};
	};
};
