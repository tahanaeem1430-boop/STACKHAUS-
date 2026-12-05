import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import type { SiteContent, SupportedLanguageCode } from '../src/types/site.ts';
import { formatPackageSummaryForPrompt } from '../src/utils/siteLogic.ts';

const LANGUAGE_DIRECTIVES: Record<SupportedLanguageCode, string> = {
  auto: 'Automatically detect the user’s language (English, Urdu, Hindi, Japanese, German, Dutch, or Arabic — including Roman Urdu or Roman Hindi if they write in Latin script) and respond fluently and naturally in that exact same language.',
  en: 'Respond in crisp, professional English.',
  ur: 'Respond fluently in Urdu (اردو script). Keep technical terms like STACKHAUS, SEO, or D3.js clear while writing natural, polite Urdu.',
  hi: 'Respond fluently in Hindi (हिन्दी Devanagari script). Keep technical terms like STACKHAUS, SEO, or D3.js clear while writing natural, polite Hindi.',
  ja: 'Respond fluently in natural, polite Japanese (日本語 / です・ます調).',
  de: 'Respond fluently in clear, professional German (Deutsch).',
  nl: 'Respond fluently in clear, professional Dutch (Nederlands).',
  ar: 'Respond fluently in clear, professional Arabic (العربية الفصحى الميسرة).',
};

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured on the server. Please set it in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

export async function runMultilingualAgentTurn(params: {
  message: string;
  history: ChatTurn[];
  preferredLanguage: SupportedLanguageCode;
  siteContent: SiteContent;
}): Promise<string> {
  const ai = getGeminiClient();
  const { message, history, preferredLanguage, siteContent } = params;

  const packageSummary = formatPackageSummaryForPrompt(siteContent.packages);
  const capabilitiesSummary = siteContent.capabilities
    .map((cap) => `- ${cap.number}. ${cap.title}: ${cap.summary} (Stack: ${cap.stackTags.join(', ')})`)
    .join('\n');

  const storiesSummary = siteContent.stories
    .map((story) => `- ${story.client} (${story.industry}): ${story.outcomeMetric} — ${story.summary}`)
    .join('\n');

  const languageRule = LANGUAGE_DIRECTIVES[preferredLanguage] ?? LANGUAGE_DIRECTIVES.auto;

  const systemInstruction = `You are ${siteContent.agent.assistantName}, the official multilingual technical & SEO concierge for ${siteContent.brandName}.

LANGUAGE RULE (CRITICAL):
${languageRule}
Supported languages you master: English, Urdu (اردو), Hindi (हिन्दी), Japanese (日本語), German (Deutsch), Dutch (Nederlands), and Arabic (العربية).
Always match the visitor's language when Preferred Language is set to Auto, or use the explicitly selected language.

LIVE STACKHAUS CATALOG & FACTS (use ONLY these live numbers and facts):
Tagline: ${siteContent.tagline}
Context: ${siteContent.agent.agencyContextNote}
Core Tech Stack: D3.js (data visualizations & decision trees), JavaScript / TypeScript / React, semantic HTML5, Motion / parallax, and Python SEO automation pipelines.

Packages:
${packageSummary}

Capabilities:
${capabilitiesSummary}

Featured Client Stories:
${storiesSummary}

Direct Contact Channels:
- Email: ${siteContent.contact.email}
- WhatsApp: ${siteContent.contact.whatsapp}
- Location: ${siteContent.contact.location}
- Response SLA: ${siteContent.contact.responseTime}

Response Style:
- Keep answers concise, structured, and actionable (2-4 short paragraphs or crisp bullet points using simple '-' hyphens).
- Do not wrap words in markdown asterisks (**) or backticks; write clean natural prose.
- Recommend the right package (Basic, Advanced, or Premium) based on what the visitor wants to build.
- Invite them to submit the Contact form or message via WhatsApp when ready to start.`;

  const contents = [
    ...history.slice(-8).map((turn) => ({
      role: turn.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: turn.text }],
    })),
    {
      role: 'user',
      parts: [{ text: message }],
    },
  ];

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents,
    config: {
      systemInstruction,
      thinkingConfig: {
        thinkingLevel: ThinkingLevel.LOW,
      },
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error('Empty response received from Gemini model.');
  }
  return text;
}
