import { useEffect, useRef, useState } from "react";

interface UseSessionCleanupOptions {
	sessionId: string | null;
	isAuthenticated?: boolean;
	apiBaseUrl?: string;
}

interface SessionInfo {
	id: string;
	lastActivity: number;
	isAuthenticated: boolean;
}

export const useSessionCleanup = ({
	sessionId,
	isAuthenticated = false,
	apiBaseUrl = "http://localhost:3000",
}: UseSessionCleanupOptions) => {
	const cleanupAttempted = useRef(false);
	const isCleaningUp = useRef(false);
	const [sessionActivity, setSessionActivity] = useState<Date | null>(null);

	// Salva informações da sessão para recuperação
	const saveSessionInfo = (sessionIdToSave: string) => {
		const sessionInfo: SessionInfo = {
			id: sessionIdToSave,
			lastActivity: Date.now(),
			isAuthenticated,
		};
		localStorage.setItem("sessionInfo", JSON.stringify(sessionInfo));
	};

	// Verifica se há sessões antigas para limpar
	const checkAndCleanOldSessions = async () => {
		const savedInfo = localStorage.getItem("sessionInfo");
		if (!savedInfo) return;

		try {
			const sessionInfo: SessionInfo = JSON.parse(savedInfo);
			const now = Date.now();
			const timeDiff = now - sessionInfo.lastActivity;
			const oneHour = 60 * 60 * 1000;

			// Se a sessão anterior era não-autenticada e está mais velha que 1 hora
			if (
				!sessionInfo.isAuthenticated &&
				timeDiff > oneHour &&
				sessionInfo.id !== sessionId
			) {
				console.log(`🧹 Limpando sessão antiga: ${sessionInfo.id}`);
				await cleanupSession(sessionInfo.id, true);
				localStorage.removeItem("sessionInfo");
			}
		} catch (error) {
			console.warn("Erro ao verificar sessões antigas:", error);
			localStorage.removeItem("sessionInfo");
		}
	};

	const cleanupSession = async (sessionIdToClean: string, force = false) => {
		// Evita múltiplas chamadas simultâneas
		if (isCleaningUp.current && !force) return;
		if (cleanupAttempted.current && !force) return;

		isCleaningUp.current = true;
		cleanupAttempted.current = true;

		try {
			console.log(`🧹 Limpando sessão: ${sessionIdToClean}`);

			const controller = new AbortController();
			const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout

			const response = await fetch(
				`${apiBaseUrl}/session/${sessionIdToClean}`,
				{
					method: "DELETE",
					signal: controller.signal,
					// Evita CORS em alguns browsers no beforeunload
					mode: "no-cors",
				},
			);

			clearTimeout(timeoutId);

			if (response.ok || response.type === "opaque") {
				console.log("✅ Sessão limpa com sucesso");
				// Remove do localStorage apenas se não autenticado
				if (!isAuthenticated) {
					localStorage.removeItem("sessionId");
				}
			}
		} catch (error) {
			if (error instanceof Error && error.name === "AbortError") {
				console.warn("⚠️ Limpeza de sessão cancelada por timeout");
			} else {
				console.warn(
					"⚠️ Erro na limpeza de sessão (normal em alguns casos):",
					error,
				);
			}
		} finally {
			isCleaningUp.current = false;
		}
	};

	// Limpeza manual (para botões de logout, etc.)
	const manualCleanup = (force = false) => {
		if (sessionId && !isAuthenticated) {
			cleanupSession(sessionId, force);
		}
	};

	useEffect(() => {
		if (!sessionId) return;

		// Salva informações da sessão atual
		saveSessionInfo(sessionId);

		// Verifica e limpa sessões antigas
		checkAndCleanOldSessions();

		if (isAuthenticated) return;

		// Reset flag quando sessionId muda
		cleanupAttempted.current = false;

		// Limpeza quando navegador fecha/navega
		const handleBeforeUnload = (event: BeforeUnloadEvent) => {
			// Não fazer nada se é usuário autenticado (dados ficam salvos)
			if (isAuthenticated) return;

			try {
				// Tenta limpeza síncrona usando sendBeacon (mais confiável)
				const blob = new Blob([""], { type: "application/json" });
				navigator.sendBeacon(`${apiBaseUrl}/session/${sessionId}`, blob);
				console.log("📡 Limpeza enviada via sendBeacon");
			} catch (error) {
				console.warn("⚠️ SendBeacon falhou, tentando fetch:", error);
				// Fallback para fetch (menos confiável no beforeunload)
				cleanupSession(sessionId, true);
			}
		};

		// Limpeza quando página perde visibilidade (mais confiável que beforeunload)
		const handleVisibilityChange = () => {
			if (document.visibilityState === "hidden" && !isAuthenticated) {
				try {
					const blob = new Blob([""], { type: "application/json" });
					navigator.sendBeacon(`${apiBaseUrl}/session/${sessionId}`, blob);
					console.log("📡 Limpeza enviada via sendBeacon (visibility change)");
				} catch (error) {
					console.warn("⚠️ SendBeacon falhou no visibility change");
				}
			}
		};

		// Limpeza quando aba fica inativa por muito tempo
		let inactivityTimeout: NodeJS.Timeout;
		const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutos

		const resetInactivityTimer = () => {
			clearTimeout(inactivityTimeout);
			setSessionActivity(new Date());
			if (sessionId) saveSessionInfo(sessionId);

			inactivityTimeout = setTimeout(() => {
				if (!isAuthenticated && !document.hidden) {
					console.log("⏰ Limpando sessão por inatividade");
					cleanupSession(sessionId);
				}
			}, INACTIVITY_TIMEOUT);
		};

		const events = [
			"mousedown",
			"mousemove",
			"keypress",
			"scroll",
			"touchstart",
			"click",
		];

		// Adiciona listeners
		window.addEventListener("beforeunload", handleBeforeUnload);
		document.addEventListener("visibilitychange", handleVisibilityChange);
		events.forEach((event) =>
			document.addEventListener(event, resetInactivityTimer, true),
		);

		// Inicia timer de inatividade
		resetInactivityTimer();

		// Cleanup
		return () => {
			window.removeEventListener("beforeunload", handleBeforeUnload);
			document.removeEventListener("visibilitychange", handleVisibilityChange);
			events.forEach((event) =>
				document.removeEventListener(event, resetInactivityTimer, true),
			);
			clearTimeout(inactivityTimeout);
		};
	}, [sessionId, isAuthenticated, apiBaseUrl]);

	return {
		manualCleanup,
		isCleaningUp: isCleaningUp.current,
		sessionActivity,
		checkAndCleanOldSessions,
	};
};
