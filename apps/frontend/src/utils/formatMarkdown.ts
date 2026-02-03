export const formatMarkdown = (markdown: string): string => {
	// Olá! 👋 Com base nas informações do currículo, o candidato possui a seguinte formação acadêmica:

	// *   🎓 ** Graduação em Sistemas de Informação **: Concluída em 2022 no ** Centro Universitário CESMAC **.
	// *   🚀 ** Pós - Graduação em DevOps **: Atualmente cursando na ** Universidade Pitágoras Unopar Anhanguera **.

	const formatted = markdown
		.replace(/(\*\*|__)(.*?)\1/g, "<strong>$2</strong>") // Bold
		.replace(/(\*|_)(.*?)\1/g, "<em>$2</em>") // Italic
		.replace(/~~(.*?)~~/g, "<del>$1</del>") // Strikethrough
		.replace(/`(.*?)`/g, "<code>$1</code>") // Inline code
		.replace(/```(.*?)```/gs, "<pre><code>$1</code></pre>") // Code blocks
		.replace(/!\[(.*?)\]\((.*?)\)/g, '<img alt="$1" src="$2" />') // Images
		.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2">$1</a>') // Links
		.replace(/^\s*>\s*(.*)$/gm, "<blockquote>$1</blockquote>") // Blockquotes
		.replace(/^\s*-\s\s+(.*)$/gm, "<ul><li>$1</li></ul>") // Unordered lists
		.replace(/^\s*\d+\.\s\s+(.*)$/gm, "<ol><li>$1</li></ol>") // Ordered lists
		.replace(/^\s*#{1,6}\s+(.*)$/gm, (match, p1) => {
			const level = match.trim().indexOf(" "); // Count the number of # symbols
			return `<h${level}>${p1}</h${level}>`; // Convert to HTML header
		});

	return formatted;
};
