const CHAT_COMPLETIONS_PATH = "/v1/chat/completions";

export function getAIProviderEndpoint(baseUrl) {
  if (typeof baseUrl !== "string" || !baseUrl.trim()) return null;

  try {
    const base = new URL(baseUrl);
    const isLoopbackHttp =
      base.protocol === "http:" &&
      (base.hostname === "localhost" || base.hostname === "127.0.0.1");

    if (base.protocol !== "https:" && !isLoopbackHttp) return null;
    if (base.username || base.password || base.search || base.hash) return null;

    return new URL(CHAT_COMPLETIONS_PATH, base);
  } catch {
    return null;
  }
}
