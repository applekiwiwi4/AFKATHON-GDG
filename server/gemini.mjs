const defaultModel = 'gemini-2.5-flash';

export function jsonFromModel(text) {
  return JSON.parse(text.trim().replace(/^```(?:json)?\s*|\s*```$/gi, ''));
}

export function createGemini({ env = process.env, fetchImpl = fetch } = {}) {
  const key = env.GEMINI_API_KEY?.trim();
  if (!key) return undefined;
  const model = env.GEMINI_MODEL?.trim() || defaultModel;

  return async ({ instruction, input, schema, search = false, timeout = 9_000 }) => {
    const generationConfig = { maxOutputTokens: search ? 8_192 : 4_096 };
    if (schema) Object.assign(generationConfig, { responseMimeType: 'application/json', responseJsonSchema: schema });
    const response = await fetchImpl(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        signal: AbortSignal.timeout(timeout),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: instruction }] },
          contents: [{ role: 'user', parts: [{ text: input }] }],
          generationConfig,
          ...(search ? { tools: [{ googleSearch: {} }] } : {}),
        }),
      },
    );
    if (!response.ok) throw new Error(`Gemini HTTP ${response.status}`);
    const candidate = (await response.json()).candidates?.[0];
    const content = candidate?.content?.parts?.filter((part) => !part.thought).map((part) => part.text ?? '').join('');
    if (!content) throw new Error('Empty Gemini response');
    return { data: jsonFromModel(content), grounding: candidate.groundingMetadata };
  };
}
