import type { EndingType, ShareStatus } from '../types/game';

export interface SharePayload {
  rounds: number;
  score: number;
  ending: EndingType;
}

const ENDING_LINE: Record<EndingType, string> = {
  eliminated: 'The door won this time.',
  champion: 'I outlasted all twenty doors.',
  secret: 'I found the door that was not supposed to exist.',
};

export function buildShareText(payload: SharePayload): string {
  const { rounds, score, ending } = payload;
  return [
    `I survived ${rounds} door${rounds === 1 ? '' : 's'} in THE WRONG DOOR and scored ${score} points.`,
    ENDING_LINE[ending],
    'Think you can do better?',
  ].join(' ');
}

interface NavigatorWithShare {
  share?: (data: { text: string }) => Promise<void>;
}

async function copyToClipboard(text: string): Promise<boolean> {
  const nav = navigator as Navigator & { clipboard?: { writeText(t: string): Promise<void> } };
  if (nav.clipboard?.writeText) {
    try {
      await nav.clipboard.writeText(text);
      return true;
    } catch {
      /* fall through to the legacy path */
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Shares via the Web Share API when available and falls back to the clipboard.
 * The returned status always reflects what actually happened - a rejected
 * share never reports "shared".
 */
export async function shareResult(text: string): Promise<ShareStatus> {
  const nav = navigator as Navigator & NavigatorWithShare;

  if (typeof nav.share === 'function') {
    try {
      await nav.share({ text });
      return 'shared';
    } catch {
      /* user dismissed it or the browser refused - try the clipboard instead */
    }
  }

  const copied = await copyToClipboard(text);
  return copied ? 'copied' : 'failed';
}
