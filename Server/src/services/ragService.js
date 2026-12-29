const { PDFParse } = require('pdf-parse');
const {
  GoogleGenerativeAIEmbeddings,
  ChatGoogleGenerativeAI,
} = require('@langchain/google-genai');
const Chunk = require('../models/Chunk');

const getEmbeddings = () =>
  new GoogleGenerativeAIEmbeddings({
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001',
  });

const getChatModel = () =>
  new ChatGoogleGenerativeAI({
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_CHAT_MODEL || 'gemini-2.5-flash',
    temperature: 0.2,
  });

const splitText = (text, chunkSize = 1000, overlap = 200) => {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  const chunks = [];
  let start = 0;

  while (start < cleaned.length) {
    let end = Math.min(start + chunkSize, cleaned.length);
    if (end < cleaned.length) {
      const lastSpace = cleaned.lastIndexOf(' ', end);
      if (lastSpace > start + chunkSize * 0.6) {
        end = lastSpace;
      }
    }

    const piece = cleaned.slice(start, end).trim();
    if (piece) chunks.push(piece);
    if (end >= cleaned.length) break;
    start = Math.max(0, end - overlap);
  }

  return chunks;
};

const cosineSimilarity = (a, b) => {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  const len = Math.min(a.length, b.length);

  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
};

const extractPdfPages = async (buffer) => {
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    const pages = Array.isArray(result.pages)
      ? result.pages.filter((p) => p.text && p.text.trim())
      : [];

    if (pages.length === 0 && result.text && result.text.trim()) {
      return {
        pages: [{ num: 1, text: result.text.trim() }],
        totalPages: result.total || 1,
      };
    }

    return {
      pages,
      totalPages: result.total || pages.length || 1,
    };
  } finally {
    await parser.destroy();
  }
};

const indexPdfDocument = async ({ buffer, userId, documentId, fileName }) => {
  const { pages, totalPages } = await extractPdfPages(buffer);

  if (pages.length === 0) {
    throw new Error('Could not extract readable text from this PDF');
  }

  const rawChunks = [];
  for (const page of pages) {
    const pieces = splitText(page.text);
    for (const content of pieces) {
      rawChunks.push({ page: page.num, content });
    }
  }

  if (rawChunks.length === 0) {
    throw new Error('No text chunks could be created from this PDF');
  }

  const embeddings = getEmbeddings();
  const vectors = await embeddings.embedDocuments(rawChunks.map((c) => c.content));

  const chunkDocs = rawChunks.map((chunk, i) => ({
    user: userId,
    document: documentId,
    fileName,
    page: chunk.page,
    content: chunk.content,
    embedding: vectors[i],
  }));

  await Chunk.insertMany(chunkDocs);

  const firstText = pages
    .map((p) => p.text)
    .join(' ')
    .slice(0, 220)
    .replace(/\s+/g, ' ')
    .trim();
  const summary = firstText
    ? `${firstText}${firstText.length >= 220 ? '…' : ''}`
    : `Indexed ${totalPages} pages.`;

  return {
    pages: totalPages,
    chunks: chunkDocs.length,
    summary,
  };
};

const deleteDocumentVectors = async ({ userId, documentId }) => {
  await Chunk.deleteMany({ user: userId, document: documentId });
};

const answerQuestion = async ({ userId, documentId, question, fileName }) => {
  const chunks = await Chunk.find({ user: userId, document: documentId }).lean();

  if (!chunks.length) {
    return {
      text: 'I could not find indexed content for this PDF.',
      citations: [],
    };
  }

  const embeddings = getEmbeddings();
  const queryVector = await embeddings.embedQuery(question);

  const topChunks = chunks
    .map((chunk) => ({
      chunk,
      score: cosineSimilarity(queryVector, chunk.embedding),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const contextText = topChunks
    .map(({ chunk }, i) => `[Source ${i + 1} - Page ${chunk.page}]\n${chunk.content}`)
    .join('\n\n');

  const prompt = [
    `You are TalkPdf, a helpful assistant answering questions strictly from the PDF "${fileName}".`,
    'Answer concisely and clearly using only the provided context. Mention page numbers when relevant.',
    'Do not use raw markdown asterisks for emphasis unless necessary; use clean short paragraphs or "-" bullet points. If you include any code snippet, wrap it in fenced triple backticks with the language name (e.g. ```js).',
    'If the answer is not in the context, say you could not find it in the document.',
    '',
    'Context:',
    contextText,
    '',
    `Question: ${question}`,
  ].join('\n');

  const model = getChatModel();
  const response = await model.invoke(prompt);

  const answerText =
    typeof response.content === 'string'
      ? response.content
      : Array.isArray(response.content)
        ? response.content.map((part) => part.text || '').join('')
        : String(response.content);

  const seenPages = new Set();
  const citations = [];
  for (const { chunk, score } of topChunks) {
    if (seenPages.has(chunk.page)) continue;
    seenPages.add(chunk.page);
    citations.push({
      page: chunk.page,
      score: Number(score.toFixed(2)),
      excerpt: chunk.content.slice(0, 140),
    });
    if (citations.length >= 3) break;
  }

  return {
    text: answerText.trim(),
    citations,
  };
};

module.exports = {
  indexPdfDocument,
  deleteDocumentVectors,
  answerQuestion,
};
