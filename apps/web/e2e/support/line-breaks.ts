import type { Page } from '@playwright/test';

export interface BrokenText {
  readonly brokenWords: string[];
  readonly lonelyClosingParentheses: string[];
}

export async function readLineBreaks(page: Page, selector: string): Promise<BrokenText> {
  return page.evaluate((itemSelector) => {
    const brokenWords: string[] = [];
    const lonelyClosingParentheses: string[] = [];
    const topOf = (text: Text, from: number, to: number): number => {
      const range = document.createRange();
      range.setStart(text, from);
      range.setEnd(text, to);
      return Math.round(range.getBoundingClientRect().top);
    };
    for (const item of document.querySelectorAll(itemSelector)) {
      const text = item.firstChild as Text;
      const content = text.textContent;
      for (const word of content.matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(text, word.index);
        range.setEnd(text, word.index + word[0].length);
        const lines = new Set([...range.getClientRects()].map((rect) => Math.round(rect.top)));
        if (lines.size > 1) {
          brokenWords.push(word[0]);
        }
      }
      const end = content.trimEnd().length;
      if (content[end - 1] === ')' && topOf(text, end - 1, end) !== topOf(text, end - 2, end - 1)) {
        lonelyClosingParentheses.push(content);
      }
    }
    return { brokenWords, lonelyClosingParentheses };
  }, selector);
}
