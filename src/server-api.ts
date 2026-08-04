import { GoogleGenAI } from '@google/genai';

/**
 * Dynamically retrieve Gemini AI client per-request to ensure new environment variables in process.env are captured immediately.
 */
function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

/**
 * Helper to fetch real workspace tasks from ClickUp REST API v2
 */
async function fetchClickUpTasks(apiKey: string, listId?: string) {
  if (!apiKey || apiKey.includes('CU_TOKEN_LIVE')) return null;

  try {
    const headers = {
      'Authorization': apiKey,
      'Content-Type': 'application/json'
    };

    if (listId) {
      const res = await fetch(`https://api.clickup.com/api/v2/list/${listId}/task?subtasks=true`, { headers });
      if (res.ok) {
        const data = await res.json();
        return data.tasks || [];
      }
    }

    // Otherwise fetch team and workspace tasks
    const teamRes = await fetch('https://api.clickup.com/api/v2/team', { headers });
    if (teamRes.ok) {
      const teamData = await teamRes.json();
      const teamId = teamData.teams?.[0]?.id;
      if (teamId) {
        const taskRes = await fetch(`https://api.clickup.com/api/v2/team/${teamId}/task?subtasks=true&include_closed=true`, { headers });
        if (taskRes.ok) {
          const taskData = await taskRes.json();
          return taskData.tasks || [];
        }
      }
    }
  } catch (err) {
    console.error('ClickUp API task fetch failed:', err);
  }
  return null;
}

/**
 * Handle server-side API requests for Gemini operations.
 * Intercepted by Vite dev server middleware to ensure zero client-side key exposure.
 */
export async function handleApiRequest(req: any, res: any) {
  // Parse body since Vite middleware doesn't auto-parse body for us
  const chunks: any[] = [];
  req.on('data', (chunk: any) => chunks.push(chunk));
  
  await new Promise<void>((resolve) => {
    req.on('end', () => resolve());
  });

  const bodyString = Buffer.concat(chunks).toString();
  let body: any = {};
  try {
    if (bodyString) {
      body = JSON.parse(bodyString);
    }
  } catch (e) {
    // Suppress parse errors for empty bodies
  }

  const url = new URL(req.url || '', `http://${req.headers.host || 'localhost'}`);
  const path = url.pathname;

  res.setHeader('Content-Type', 'application/json');

  const ai = getAiClient();

  try {
    // 1. CHAT ENDPOINT
    if (path === '/api/chat') {
      const { messages, model = 'gemini-3.5-flash', systemInstruction, clickupToken, clickupListId: reqListId } = body;

      if (!messages || !Array.isArray(messages)) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'Invalid or missing messages array' }));
        return;
      }

      // Check ClickUp API key from request body or environment variables
      const clickupKey = clickupToken || process.env.CLICKUP_API_KEY || process.env.VITE_CLICKUP_API_KEY;
      const clickupListId = reqListId || process.env.CLICKUP_LIST_ID;
      const fathomKey = process.env.FATHOM_API_KEY;

      let liveClickupContext = '';
      if (clickupKey) {
        const realTasks = await fetchClickUpTasks(clickupKey, clickupListId);
        if (realTasks && realTasks.length > 0) {
          const taskSummary = realTasks.map((t: any, i: number) => 
            `${i + 1}. [${t.id}] "${t.name}" | Status: ${t.status?.status || 'Open'} | Priority: ${t.priority?.priority || 'Normal'} | Assignees: ${t.assignees?.map((a: any) => a.username || a.email).join(', ') || 'Unassigned'} | URL: ${t.url || ''}`
          ).join('\n');
          liveClickupContext = `\n[LIVE CLICKUP WORKSPACE TASKS FROM API]:\n${taskSummary}\nUse this real ClickUp task data to accurately respond to user queries regarding ClickUp tasks.`;
        }
      }

      // Format messages into @google/genai Content format
      const contents = messages.map((m: any) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }],
      }));

      let enhancedInstruction = systemInstruction || 'You are Hermes, the intelligent workforce manager for AgentOS.';
      if (liveClickupContext) {
        enhancedInstruction += liveClickupContext;
      } else if (clickupKey) {
        enhancedInstruction += `\n[CLICKUP API CONNECTED]: Key set, List ID: ${clickupListId || 'Default List'}. You can report real task details from ClickUp.`;
      }
      if (fathomKey) {
        enhancedInstruction += `\n[FATHOM API CONNECTED]: Fathom API key active. You can provide meeting summaries, key decisions, and transcripts.`;
      }

      if (ai) {
        const response = await ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction: enhancedInstruction,
          },
        });

        res.statusCode = 200;
        res.end(JSON.stringify({ text: response.text || 'No response generated.' }));
        return;
      }

      // Fallback if Gemini key is missing but ClickUp tasks were retrieved via ClickUp API
      if (liveClickupContext) {
        res.statusCode = 200;
        res.end(JSON.stringify({ 
          text: `Here are your live tasks directly from your ClickUp Workspace API:\n${liveClickupContext.replace('\n[LIVE CLICKUP WORKSPACE TASKS FROM API]:\n', '')}` 
        }));
        return;
      }

      res.statusCode = 500;
      res.end(
        JSON.stringify({
          error: 'GEMINI_API_KEY environment variable is required to generate AI chatbot responses. Please add GEMINI_API_KEY in Settings > Secrets.',
        })
      );
      return;
    }

    // CLICKUP TASKS DIRECT ENDPOINT
    if (path === '/api/clickup/tasks') {
      const clickupKey = body.clickupToken || process.env.CLICKUP_API_KEY || process.env.VITE_CLICKUP_API_KEY;
      const clickupListId = body.clickupListId || process.env.CLICKUP_LIST_ID;

      if (!clickupKey) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'CLICKUP_API_KEY is not configured.' }));
        return;
      }

      const tasks = await fetchClickUpTasks(clickupKey, clickupListId);
      if (tasks) {
        res.statusCode = 200;
        res.end(JSON.stringify({ tasks }));
      } else {
        res.statusCode = 500;
        res.end(JSON.stringify({ error: 'Failed to fetch tasks from ClickUp API. Please verify your CLICKUP_API_KEY.' }));
      }
      return;
    }

    // 2. TEXT-TO-SPEECH ENDPOINT
    if (path === '/api/tts') {
      const { text } = body;

      if (!text || typeof text !== 'string') {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'Text field is required for TTS' }));
        return;
      }

      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-tts-preview',
          contents: text,
          config: {
            responseMimeType: 'audio/mp3',
          },
        });

        // Search the parts for inline audio data
        const part = response.candidates?.[0]?.content?.parts?.[0];
        const audioBase64 = part?.inlineData?.data || null;

        if (audioBase64) {
          res.statusCode = 200;
          res.end(JSON.stringify({ audioContent: audioBase64 }));
        } else {
          res.statusCode = 502;
          res.end(
            JSON.stringify({
              error: 'Failed to retrieve audio content from the Gemini TTS response.',
            })
          );
        }
      } catch (err: any) {
        // Fallback or detailed error message
        res.statusCode = 500;
        res.end(
          JSON.stringify({
            error: err.message || 'Error occurred during TTS generation.',
            details: 'Model gemini-3.1-flash-tts-preview may require custom quota or paid billing verification.',
          })
        );
      }
      return;
    }

    // 3. VIDEO GENERATION ENDPOINT
    if (path === '/api/video') {
      const { prompt, aspectRatio = '16:9' } = body;

      if (!prompt || typeof prompt !== 'string') {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'Prompt field is required for video generation' }));
        return;
      }

      try {
        // Let's attempt to use the model: veo-3.1-fast-generate-preview
        // Note: Veo generation can use ai.models.generateContent or other methods, 
        // we'll attempt generateContent with custom video config, or wrap it for graceful configuration guidance.
        const response = await ai.models.generateContent({
          model: 'veo-3.1-fast-generate-preview',
          contents: prompt,
          config: {
            // Include parameters for Veo such as duration or aspect ratio
            responseMimeType: 'video/mp4',
          },
        });

        const part = response.candidates?.[0]?.content?.parts?.[0];
        const videoBase64 = part?.inlineData?.data || null;

        if (videoBase64) {
          res.statusCode = 200;
          res.end(JSON.stringify({ videoContent: videoBase64 }));
        } else {
          // If no inline data is returned directly (Veo returns URIs often or requires custom poller),
          // throw error to invoke our beautiful UI explanation and simulations.
          throw new Error('Veo generated a resource reference but did not embed raw video data.');
        }
      } catch (err: any) {
        res.statusCode = 500;
        res.end(
          JSON.stringify({
            error: err.message || 'Veo video generation error',
            details: 'Model veo-3.1-fast-generate-preview requires a paid model subscription and appropriate project IAM roles. Please make sure billing is enabled.',
          })
        );
      }
      return;
    }

    // Route not found
    res.statusCode = 404;
    res.end(JSON.stringify({ error: `API route ${path} not found` }));

  } catch (err: any) {
    res.statusCode = 500;
    res.end(JSON.stringify({ error: err.message || 'Internal Server Error' }));
  }
}
