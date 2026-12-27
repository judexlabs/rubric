import { SITE_ORIGIN } from '~/config/routes';

export interface PageAiLinks {
  readonly canonicalMdUrl: string;
  readonly chatGptUrl: string;
  readonly claudeUrl: string;
}

export function buildPageAiLinks(mdPath: string): PageAiLinks {
  const canonicalMdUrl = `${SITE_ORIGIN}${mdPath}`;
  const prompt = `Read ${canonicalMdUrl} and help me with questions about it.`;
  const encodedPrompt = encodeURIComponent(prompt);

  return {
    canonicalMdUrl,
    chatGptUrl: `https://chatgpt.com/?hints=search&q=${encodedPrompt}`,
    claudeUrl: `https://claude.ai/new?q=${encodedPrompt}`,
  };
}
