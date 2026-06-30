const API_BASE_URL = "http://localhost:8000";

export interface Document {
  id: string;
  filename: string;
  content_type: string;
  size: number;
  upload_date: string;
  preview: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface AIProvider {
  models: string[];
  available: boolean;
}

// Health check
export async function checkHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return await response.json();
  } catch (error) {
    console.error("Health check failed:", error);
    return null;
  }
}

// Settings
export async function getSettings() {
  const response = await fetch(`${API_BASE_URL}/api/settings`);
  if (!response.ok) throw new Error("Failed to get settings");
  return await response.json();
}

export async function updateAPIKeys(keys: {
  openai_key?: string;
  anthropic_key?: string;
  groq_key?: string;
  google_key?: string;
}) {
  const params = new URLSearchParams();
  if (keys.openai_key) params.append("openai_key", keys.openai_key);
  if (keys.anthropic_key) params.append("anthropic_key", keys.anthropic_key);
  if (keys.groq_key) params.append("groq_key", keys.groq_key);
  if (keys.google_key) params.append("google_key", keys.google_key);

  const response = await fetch(`${API_BASE_URL}/api/settings/update-keys?${params}`, {
    method: "POST",
  });
  if (!response.ok) throw new Error("Failed to update keys");
  return await response.json();
}

// Documents
export async function listDocuments() {
  const response = await fetch(`${API_BASE_URL}/api/documents`);
  if (!response.ok) throw new Error("Failed to list documents");
  return await response.json();
}

export async function uploadDocument(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/api/documents/upload`, {
    method: "POST",
    body: formData,
  });
  if (!response.ok) throw new Error("Failed to upload document");
  return await response.json();
}

export async function deleteDocument(docId: string) {
  const response = await fetch(`${API_BASE_URL}/api/documents/${docId}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Failed to delete document");
  return await response.json();
}

// Chat
export async function chat(message: string, documents: string[], provider: string, model: string) {
  const response = await fetch(`${API_BASE_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      documents,
      provider,
      model,
    }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to chat");
  }
  return await response.json();
}

// Summarization
export async function summarize(documents: string[], style: string = "concise") {
  const response = await fetch(`${API_BASE_URL}/api/summarize`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      documents,
      style,
    }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to summarize");
  }
  return await response.json();
}

// Analysis
export async function analyze(
  documents: string[],
  question: string,
  analysisType: string = "comparison"
) {
  const response = await fetch(`${API_BASE_URL}/api/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      documents,
      question,
      analysis_type: analysisType,
    }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to analyze");
  }
  return await response.json();
}
