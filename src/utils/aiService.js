const ENDPOINTS = [
  'https://router.huggingface.co/hf-inference/models/meta-llama/Meta-Llama-3-8B-Instruct',
  'https://api-inference.huggingface.co/models/meta-llama/Meta-Llama-3-8B-Instruct',
];

const parseHfResponse = async (response) => {
  const rawText = await response.text();
  let data = null;

  try {
    data = rawText ? JSON.parse(rawText) : null;
  } catch {
    throw new Error(rawText || `HTTP ${response.status}`);
  }

  if (!response.ok) {
    const errMsg = data?.error || data?.message || `HTTP ${response.status}`;
    throw new Error(errMsg);
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  if (Array.isArray(data) && data[0]?.generated_text) {
    return data[0].generated_text.trim();
  }

  if (data?.generated_text) {
    return data.generated_text.trim();
  }

  return 'Model is loading or returned an empty response. Please try again.';
};

export const askOmniStoreAI = async (userQuery) => {
  const apiKey = import.meta.env.VITE_HF_API_KEY;

  if (!apiKey) {
    throw new Error('VITE_HF_API_KEY is missing in your .env file.');
  }

  let lastError = null;

  for (const url of ENDPOINTS) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey.trim()}`,
        },
        body: JSON.stringify({
          inputs: userQuery,
          parameters: { max_new_tokens: 250, return_full_text: false },
        }),
      });

      return await parseHfResponse(response);
    } catch (error) {
      lastError = error;
    }
  }

  throw new Error(lastError?.message || 'Failed to fetch from Hugging Face.');
};