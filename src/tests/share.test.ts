import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildShareText, shareResult } from '../utils/share';

function defineNavigator(property: string, value: unknown): () => void {
  const original = Object.getOwnPropertyDescriptor(window.navigator, property);
  Object.defineProperty(window.navigator, property, {
    configurable: true,
    writable: true,
    value,
  });
  return () => {
    if (original) Object.defineProperty(window.navigator, property, original);
    else delete (window.navigator as unknown as Record<string, unknown>)[property];
  };
}

const restores: Array<() => void> = [];

afterEach(() => {
  while (restores.length > 0) restores.pop()?.();
  vi.restoreAllMocks();
});

describe('buildShareText', () => {
  it('produces the shareable sentence', () => {
    const text = buildShareText({ rounds: 12, score: 850, ending: 'eliminated' });
    expect(text).toContain('I survived 12 doors in THE WRONG DOOR and scored 850 points.');
    expect(text).toContain('Think you can do better?');
  });

  it('handles the singular door', () => {
    const text = buildShareText({ rounds: 1, score: 40, ending: 'eliminated' });
    expect(text).toContain('I survived 1 door');
    expect(text).not.toContain('1 doors');
  });

  it('mentions the ending that was reached', () => {
    expect(buildShareText({ rounds: 20, score: 5000, ending: 'champion' })).toContain(
      'outlasted all twenty doors',
    );
    expect(buildShareText({ rounds: 3, score: 10, ending: 'secret' })).toContain(
      'door that was not supposed to exist',
    );
  });
});

describe('shareResult', () => {
  it('reports shared when the Web Share API succeeds', async () => {
    restores.push(
      defineNavigator(
        'share',
        vi.fn().mockResolvedValue(undefined),
      ),
    );

    await expect(shareResult('hello')).resolves.toBe('shared');
    expect(window.navigator.share).toHaveBeenCalledWith({ text: 'hello' });
  });

  it('falls back to the clipboard when sharing is rejected', async () => {
    restores.push(defineNavigator('share', vi.fn().mockRejectedValue(new Error('denied'))));
    const writeText = vi.fn().mockResolvedValue(undefined);
    restores.push(defineNavigator('clipboard', { writeText }));

    await expect(shareResult('hello')).resolves.toBe('copied');
    expect(writeText).toHaveBeenCalledWith('hello');
  });

  it('uses the clipboard directly when Web Share is unavailable', async () => {
    restores.push(defineNavigator('share', undefined));
    const writeText = vi.fn().mockResolvedValue(undefined);
    restores.push(defineNavigator('clipboard', { writeText }));

    await expect(shareResult('hello')).resolves.toBe('copied');
    expect(writeText).toHaveBeenCalledWith('hello');
  });

  it('reports failed when every channel fails', async () => {
    restores.push(defineNavigator('share', undefined));
    restores.push(
      defineNavigator('clipboard', {
        writeText: vi.fn().mockRejectedValue(new Error('nope')),
      }),
    );

    await expect(shareResult('hello')).resolves.toBe('failed');
  });

  it('reports failed when the share API throws and nothing can copy', async () => {
    restores.push(defineNavigator('share', vi.fn().mockRejectedValue(new Error('blocked'))));
    restores.push(
      defineNavigator('clipboard', {
        writeText: vi.fn().mockRejectedValue(new Error('blocked')),
      }),
    );

    await expect(shareResult('hello')).resolves.toBe('failed');
  });

  it('uses the legacy textarea fallback when clipboard API is missing', async () => {
    restores.push(defineNavigator('share', undefined));
    restores.push(defineNavigator('clipboard', undefined));
    document.execCommand = vi.fn().mockReturnValue(true);

    await expect(shareResult('legacy')).resolves.toBe('copied');
    expect(document.execCommand).toHaveBeenCalledWith('copy');
  });
});
