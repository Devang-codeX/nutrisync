import { useState, useEffect } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';

const CACHE_KEY = 'nutrisync_ai_suggestions';
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

export function useAISuggestions() {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSuggestions();
  }, []);

  const loadSuggestions = async () => {
    // Check cache first
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      try {
        const { data, timestamp } = JSON.parse(cached);
        if (Date.now() - timestamp < CACHE_DURATION) {
          setSuggestions(data);
          return;
        }
      } catch (e) {
        console.error('Cache parse error:', e);
      }
    }

    // Fetch new suggestions
    await fetchSuggestions();
  };

  const fetchSuggestions = async () => {
    try {
      setLoading(true);
      const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY!);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const prompt = `Generate 3 short, practical wellness tips for Indian corporate employees. 
Each tip should be under 15 words. Focus on: nutrition, movement, and mental health.
Return as a JSON array of strings only, no other text.`;

      const result = await model.generateContent(prompt);
      const response = await result.response.text();
      
      // Parse JSON response
      let tips: string[] = [];
      try {
        tips = JSON.parse(response);
      } catch (e) {
        // Fallback: extract lines if JSON parse fails
        tips = response.split('\n').filter(line => line.trim()).slice(0, 3);
      }

      setSuggestions(tips);

      // Cache the results
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        data: tips,
        timestamp: Date.now(),
      }));

    } catch (error) {
      console.error('Error fetching AI suggestions:', error);
      // Fallback suggestions
      setSuggestions([
        'Take a 5-minute walk after lunch',
        'Drink water before each meal',
        'Practice deep breathing for stress',
      ]);
    } finally {
      setLoading(false);
    }
  };

  return { suggestions, loading, refresh: fetchSuggestions };
}
