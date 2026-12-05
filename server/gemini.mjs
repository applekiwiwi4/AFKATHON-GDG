const defaultModel = 'gemini-3.5-flash-lite';
const defaultFallback = 'gemini-3.6-flash';
const fallbackStatuses = new Set([404, 429, 503]);

export function jsonFromModel(text) {
  return JSON.parse(text.trim().replace(/^```(?:json)?\s*|\s*```$/gi, ''));
}

export function createGemini({ env = process.env, fetchImpl = fetch } = {}) {
  const key = env.GEMINI_API_KEY?.trim();
  if (!key) return undefined;
  const model = env.GEMINI_MODEL?.trim() || defaultModel;
  const models = [...new Set([model, ...(env.GEMINI_FALLBACKS ?? defaultFallback).split(',').map((name) => name.trim()).filter(Boolean)])];

  return async ({ instruction, input, schema, search = false, timeout = 9_000 }) => {
    const generationConfig = { maxOutputTokens: search ? 8_192 : 4_096 };
    if (schema) Object.assign(generationConfig, { responseMimeType: 'application/json', responseJsonSchema: schema });
    const signal = AbortSignal.timeout(timeout);
    const body = JSON.stringify({
      systemInstruction: { parts: [{ text: instruction }] },
      contents: [{ role: 'user', parts: [{ text: input }] }],
      generationConfig,
      ...(search ? { tools: [{ googleSearch: {} }] } : {}),
    });
    for (const name of models) {
      signal.throwIfAborted();
      const response = await fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(name)}:generateContent`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, signal, body,
      });
      if (!response.ok) {
        await response.body?.cancel();
        if (fallbackStatuses.has(response.status) && name !== models.at(-1)) continue;
        throw new Error(`Gemini HTTP ${response.status}`);
      }
      const candidate = (await response.json()).candidates?.[0];
      const content = candidate?.content?.parts?.filter((part) => !part.thought).map((part) => part.text ?? '').join('');
      if (!content) throw new Error('Empty Gemini response');
      return { data: jsonFromModel(content), grounding: candidate.groundingMetadata };
    }
  };
}
