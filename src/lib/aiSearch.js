/**
 * Normalizes user medicine queries using Gemini AI.
 * Handles Urdu words (e.g. "sir dard", "bukhar"), brand names, typos, and symptoms.
 * Translates them into a standardized English generic medicine name.
 */
export async function normalizeSearchQuery(userQuery) {
  if (!userQuery || !userQuery.trim()) return userQuery;

  const geminiKey = import.meta.env.VITE_GEMINI_KEY;
  if (!geminiKey) {
    console.warn('VITE_GEMINI_KEY is missing. AI search normalization bypassed.');
    return userQuery;
  }

  const prompt = `You are a medical assistant for a Pakistani pharmacy app called Pharmora. The user typed a medicine search query which may contain Urdu words, brand names like Panadol or Brufen, typos, or symptom descriptions like sir dard meaning headache or bukhar meaning fever. Return ONLY the correct English generic medicine name in lowercase, nothing else, no explanation. User query: "${userQuery}"`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (candidateText) {
      const normalized = candidateText.trim().toLowerCase();
      // Ensure we only returned a generic name and did not get an empty result
      if (normalized && normalized.length > 0) {
        return normalized;
      }
    }

    return userQuery;
  } catch (error) {
    console.error('Failed to normalize search query via Gemini AI:', error);
    return userQuery;
  }
}

/**
 * Requests Gemini AI to suggest stock reorders based on inventory constraints.
 */
export async function suggestStockReorder(lowStockItems) {
  if (!lowStockItems || lowStockItems.length === 0) {
    return "No low stock items found to recommend.";
  }

  const geminiKey = import.meta.env.VITE_GEMINI_KEY;
  if (!geminiKey) {
    return "AI suggestion unavailable (VITE_GEMINI_KEY is missing).";
  }

  // Format list: name and quantity
  const listDescription = lowStockItems
    .map(item => `- ${item.medicine?.name || 'Unknown Medicine'} (Generic: ${item.medicine?.generic_name || 'N/A'}): ${item.quantity} left`)
    .join('\n');

  const prompt = `Based on these low-stock medicines at a Pakistani pharmacy:\n${listDescription}\n\nsuggest which to reorder first and why, in 2-3 sentences.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "Could not generate suggestions.";
  } catch (error) {
    console.error('Failed to generate stock suggestions via Gemini AI:', error);
    return "Error contacting AI reordering advisor. Please try again.";
  }
}
