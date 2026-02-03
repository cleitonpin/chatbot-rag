import "dotenv/config";
import { StringOutputParser } from "@langchain/core/output_parsers";
import {
	ChatPromptTemplate,
	MessagesPlaceholder,
} from "@langchain/core/prompts";
import { RunnableSequence } from "@langchain/core/runnables";
import { MongoDBAtlasVectorSearch } from "@langchain/mongodb";
import { createHistoryAwareRetriever } from "langchain/chains/history_aware_retriever";
import { client } from "@/db";
import { createEmbeddings, createLLM } from "@/services/llm";

export const createQueryChain = async (sessionId: string) => {
	const llm = createLLM();
	const embeddings = createEmbeddings();

	const collection = client.collection("embeddings");

	// const jsonOutputParser = new JsonOutputParser();

	const vectorStore = new MongoDBAtlasVectorSearch(embeddings, {
		collection: collection,
		indexName: "vector_index",
		textKey: "text",
		embeddingKey: "embedding",
	});

	const baseRetriever = vectorStore.asRetriever({
		k: 8,
		verbose: true,
		searchType: "similarity",
		filter: {
			sessionId: { $eq: sessionId },
		},
	});

	// Prompt para reformular perguntas considerando o historico
	const historyAwarePrompt = ChatPromptTemplate.fromMessages([
		new MessagesPlaceholder("chat_history"),
		["user", "{input}"],
		[
			"user",
			`Com base na conversa acima, reformule a pergunta do usuario para que seja uma pergunta de busca independente,
que possa ser entendida sem o historico do chat.
Se a pergunta ja for independente, retorne-a sem alteracoes.
Responda APENAS com a pergunta reformulada, sem explicacoes.`,
		],
	]);

	// Retriever que considera o historico para reformular perguntas
	const retriever = await createHistoryAwareRetriever({
		llm,
		retriever: baseRetriever,
		rephrasePrompt: historyAwarePrompt,
	});

	const answerPrompt = ChatPromptTemplate.fromMessages([
		[
			"system",
			`
      Sempre comece sua resposta com um emoji amigável.
      Você é um assistente especialista que ajuda a responder perguntas com base em documentos fornecidos.
      
      **IMPORTANTE - CITAÇÕES:**
      - SEMPRE cite as fontes das informações que você usar
      - Use o formato: [Fonte: nome_do_arquivo.pdf]
      - Se houver página, inclua: [Fonte: nome_do_arquivo.pdf, página X]
      - Coloque as citações ao final de cada informação relevante
      
      **Exemplo de resposta com citações:**
      "O candidato trabalhou como Engenheiro de Software na Empresa ABC de janeiro/2021 a março/2023 [Fonte: curriculo_joao.pdf, página 1] e também foi Analista na Empresa XYZ de maio/2023 a junho/2024 [Fonte: curriculo_joao.pdf, página 2]."
      
      Use as informações dos documentos para responder às perguntas do usuário. 
      Use emojis para tornar as respostas mais amigáveis e envolventes.
      Responda a pergunta do usuário baseando-se apenas no contexto fornecido.
      Use listas/tópicos, quebre linhas, tudo que for melhor para organizar as informações.
      
      **Se a pergunta não puder ser respondida com base no contexto, responda que não sabe.**

      ---
      **Contexto Fornecido:**
      {context}
      ---`,
		],
		new MessagesPlaceholder("chat_history"),
		["user", "{input}"],
	]);

	// const combineDocsChain = await createStuffDocumentsChain({
	//   llm,
	//   prompt: answerPrompt,
	// });

	// const promptTemplate = PromptTemplate.fromTemplate(`
	//   Você é um assistente especialista que ajuda a responder perguntas com base em documentos fornecidos.
	//   e também especialista em extrair informações de currículos. Sua tarefa é analisar o contexto, extrair todas as experiências profissionais e formatar a saída como no exemplo abaixo.
	//   Use as informações dos documentos para responder às perguntas do usuário. Use emojis para tornar as respostas mais amigáveis e envolventes.
	//   Responda a pergunta do usuário baseando-se apenas no contexto fornecido.
	//   Use listas/tópicos, quebre linhas, tudo que for melhor para organizar as informações de forma clara e concisa.
	//   **Importante:** Se a pergunta não puder ser respondida com base no contexto, responda que não sabe ou que não há informações suficientes.
	//   Se a informação não estiver no contexto, diga que não sabe.

	//   **Exemplo de como você deve responder:**

	//   **Contexto:** "...trabalhou como Engenheiro de Software na Empresa ABC de janeiro/2021 a março/2023 e também foi Analista na Empresa XYZ de maio/2023 a junho/2024..."
	//   **Pergunta:** "Quais empresas ele trabalhou e por quanto tempo?"
	//   **Resposta Ideal:**
	//   Olá! 👋 Com base nos documentos, o candidato trabalhou nas seguintes empresas:
	//   *   🏢 **Empresa ABC**: Atuou por 2 anos e 2 meses (de janeiro/2021 a março/2023).
	//   *   🏢 **Empresa XYZ**: Atuou por 1 ano e 1 mês (de maio/2023 a junho/2024).

	//   ---
	//   **Agora, faça o mesmo para o contexto e a pergunta abaixo.**
	//   ---

	//   **Contexto Fornecido:**
	//   {context}

	//   **Pergunta do Usuário:**
	//   {input}

	//   **Sua Resposta:**
	// `);

	// const chain = promptTemplate.pipe(llm).pipe(new StringOutputParser());

	// const retrievalChain = await createRetrievalChain({
	//   retriever: historyAwareRetriever,
	//   combineDocsChain: combineDocsChain,
	// });
	const retrievalChainWithSources = RunnableSequence.from([
		{
			context: async (input) => {
				return retriever.invoke(input.input).then((docs) => {
					return docs
						.map((doc, index) => {
							const source = doc.metadata?.source || "documento_desconhecido";
							const page = doc.metadata?.page
								? `, página ${doc.metadata.page}`
								: "";
							return `[DOCUMENTO ${index + 1}] ${doc.pageContent}\n[Fonte: ${source}${page}]\n`;
						})
						.join("\n---\n");
				});
			},
			input: (input) => input.input,
			chat_history: (input) => input.chat_history || [],
		},
		{
			context: (input) => input.context,
			input: (input) => input.input,
			chat_history: (input) => input.chat_history,
			answer: answerPrompt.pipe(llm).pipe(new StringOutputParser()),
		},
		{
			answer: (input) => input.answer,
			source_documents: async (input) => {
				// Retornar documentos fonte para o frontend
				const docs = await retriever.invoke(input.input);
				return docs.map((doc) => ({
					source: doc.metadata?.source || "documento_desconhecido",
					page: doc.metadata?.page || null,
					content: doc.pageContent.substring(0, 200) + "...",
					score: doc.metadata?.score || null,
				}));
			},
		},
	]);

	return retrievalChainWithSources;
};
