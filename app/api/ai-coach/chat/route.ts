import { createClient } from '@/lib/supabase/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const body = await request.json();
    const { sessionId, message, userId } = body;

    if (!message || !userId) {
      return new Response('Missing required fields', { status: 400 });
    }

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user || user.id !== userId) {
      return new Response('Unauthorized', { status: 401 });
    }

    // Fetch employee profile
    const { data: profile } = await supabase
      .from('employee_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    // Fetch last 10 habit logs
    const { data: habitLogs } = await supabase
      .from('habit_logs')
      .select('steps, sleep_hours, stress_level, log_date')
      .eq('user_id', userId)
      .order('log_date', { ascending: false })
      .limit(10);

    // Fetch last 5 messages from this session
    const { data: lastMessages } = await supabase
      .from('ai_chat_messages')
      .select('role, content')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })
      .limit(5);

    // Calculate averages
    const avgSteps = habitLogs && habitLogs.length > 0
      ? Math.round(habitLogs.reduce((sum, log) => sum + (log.steps || 0), 0) / habitLogs.length)
      : 0;
    const avgSleep = habitLogs && habitLogs.length > 0
      ? parseFloat((habitLogs.reduce((sum, log) => sum + (log.sleep_hours || 0), 0) / habitLogs.length).toFixed(1))
      : 0;
    const avgStress = habitLogs && habitLogs.length > 0
      ? Math.round(habitLogs.reduce((sum, log) => sum + (log.stress_level || 5), 0) / habitLogs.length)
      : 5;

    // Build system prompt
    const systemPrompt = `You are NutriSync's AI Wellness Coach for Indian corporate employees.
Employee context: Name: ${profile?.full_name || 'User'}, Age: ${profile?.age || 'N/A'}, Goals: ${profile?.goals?.join(', ') || 'General wellness'}, Dietary preferences: ${profile?.dietary_preferences?.join(', ') || 'None specified'}, Subscription: ${profile?.subscription_tier || 'essential'}.
Recent health data: Steps avg ${avgSteps}, Sleep avg ${avgSleep}h, Stress avg ${avgStress}/10.
Be empathetic, practical, and culturally aware. Recommend Indian foods and activities.
Keep responses under 180 words unless a detailed plan is requested.
If user mentions chest pain, shortness of breath, or severe symptoms — immediately say seek medical help.
When relevant, suggest: booking a nutritionist (/dashboard/consultations), viewing wellness kits (/dashboard/wellness-kits), or scheduling a diagnostic (/dashboard/diagnostics).
Format responses with clear line breaks. Use bullet points for lists.`;

    // Initialize Gemini
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    // Build chat history for Gemini
    const history = lastMessages?.map((msg: any) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    })) || [];

    const chat = model.startChat({
      history,
      systemInstruction: systemPrompt,
    });

    // Stream response
    const result = await chat.sendMessageStream(message);
    const stream = result.stream;

    // Create a readable stream for the response
    const encoder = new TextEncoder();
    const readableStream = new ReadableStream({
      async start(controller) {
        let fullResponse = '';
        
        try {
          for await (const chunk of stream) {
            const chunkText = chunk.text();
            fullResponse += chunkText;
            controller.enqueue(encoder.encode(chunkText));
          }
          
          controller.close();

          // Save messages to database after stream completes
          await supabase.from('ai_chat_messages').insert([
            {
              session_id: sessionId,
              user_id: userId,
              role: 'user',
              content: message,
            },
            {
              session_id: sessionId,
              user_id: userId,
              role: 'assistant',
              content: fullResponse,
            },
          ]);

          // Update session updated_at
          await supabase
            .from('ai_chat_sessions')
            .update({ updated_at: new Date().toISOString() })
            .eq('id', sessionId);

        } catch (error) {
          console.error('Stream error:', error);
          controller.error(error);
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    });

  } catch (error) {
    console.error('AI Coach API error:', error);
    return new Response('Internal server error', { status: 500 });
  }
}
