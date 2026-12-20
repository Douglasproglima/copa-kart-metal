import { expect, type Locator } from '@playwright/test';

export async function expectNoOverlap(parts: readonly Locator[]): Promise<void> {
  const boxes = [];
  for (const part of parts) {
    const box = await part.boundingBox();
    if (box === null) {
      throw new Error('A part of the card has no box to compare');
    }
    boxes.push(box);
  }
  for (const [index, box] of boxes.entries()) {
    for (const other of boxes.slice(index + 1)) {
      const overlapsHorizontally = box.x < other.x + other.width && other.x < box.x + box.width;
      const overlapsVertically = box.y < other.y + other.height && other.y < box.y + box.height;
      expect(overlapsHorizontally && overlapsVertically).toBe(false);
    }
  }
}
