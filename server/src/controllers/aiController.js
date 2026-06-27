import { GoogleGenerativeAI } from '@google/generative-ai';

// Rule-based heuristic fallback when LLM API is unavailable or unconfigured
const runHeuristicEstimate = (title = '', description = '') => {
  const content = (title + ' ' + description).toLowerCase();
  
  let estimatedEffort = 'M';
  let suggestedDays = 3;
  let reasoning = 'Standard task estimate based on medium complexity.';

  if (content.includes('fix') || content.includes('bug') || content.includes('debug') || content.includes('setup') || content.includes('config')) {
    estimatedEffort = 'S';
    suggestedDays = 2;
    reasoning = 'Short technical check or repair, typically completed in a couple of days.';
  } else if (content.includes('auth') || content.includes('login') || content.includes('database') || content.includes('schema') || content.includes('postgres') || content.includes('sqlite') || content.includes('backend') || content.includes('api')) {
    estimatedEffort = 'M';
    suggestedDays = 4;
    reasoning = 'Database/backend tasks require schema adjustments and verification, taking around 4 days.';
  } else if (content.includes('ui') || content.includes('style') || content.includes('page') || content.includes('screen') || content.includes('component') || content.includes('frontend')) {
    estimatedEffort = 'M';
    suggestedDays = 3;
    reasoning = 'User interface development, client routing, and testing typically require 3 days.';
  } else if (content.includes('research') || content.includes('migration') || content.includes('deployment') || content.includes('refactor') || content.includes('optimize')) {
    estimatedEffort = 'L';
    suggestedDays = 5;
    reasoning = 'High complexity or research effort requiring thorough regression testing, taking 5 days.';
  }

  return { estimatedEffort, suggestedDays, reasoning };
};

export const suggestEstimate = async (req, res) => {
  const { title, description } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Task title is required for AI suggestion.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  // If Gemini API Key is missing, run fallback immediately
  if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey.trim() === '') {
    console.warn('GEMINI_API_KEY is not set. Falling back to local heuristic estimate.');
    const suggestion = runHeuristicEstimate(title, description);
    return res.status(200).json({ ...suggestion, isFallback: true });
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `You are a project manager assistant. Suggest a task effort estimate and a due date (expressed as number of days from today) for the following task.

Task Title: "${title}"
Task Description: "${description || 'No description provided.'}"

Return ONLY a JSON object with this exact structure:
{
  "estimatedEffort": "S" | "M" | "L" | "XL" | "XS" (or a duration in hours/days like "2h", "1d"),
  "suggestedDays": number (an integer representing the suggested number of calendar days from now, e.g., 0 for today, 1 for tomorrow, 2, 5, etc.),
  "reasoning": "A short, concise, single-sentence explanation of why this estimate and timeline were recommended."
}

Do not include any Markdown tags, backticks, or other text outside the JSON object. Print the raw JSON text directly.`;

    const result = await model.generateContent(prompt);
    let text = result.response.text().trim();

    // Clean up potential markdown formatting in response
    if (text.startsWith('```')) {
      // Strip starting ```json or ``` and ending ```
      text = text.replace(/^```json\s*/i, '').replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    try {
      const parsedSuggestion = JSON.parse(text);
      
      // Ensure basic structure exists
      if (!parsedSuggestion.estimatedEffort || parsedSuggestion.suggestedDays === undefined || !parsedSuggestion.reasoning) {
        throw new Error('Incomplete response structure');
      }

      return res.status(200).json({
        estimatedEffort: parsedSuggestion.estimatedEffort,
        suggestedDays: Number(parsedSuggestion.suggestedDays),
        reasoning: parsedSuggestion.reasoning,
        isFallback: false,
      });
    } catch (parseError) {
      console.error('Failed to parse Gemini output:', text, parseError);
      // Fallback if parsing fails
      const suggestion = runHeuristicEstimate(title, description);
      return res.status(200).json({ ...suggestion, isFallback: true });
    }
  } catch (error) {
    console.error('Gemini API call failed:', error);
    // Fallback if API call fails
    const suggestion = runHeuristicEstimate(title, description);
    return res.status(200).json({ ...suggestion, isFallback: true });
  }
};
