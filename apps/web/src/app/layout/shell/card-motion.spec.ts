import { attachCardEntrance, attachCardTilt, MAX_TILT_DEGREES } from './card-motion';

function pointer(type: string, target: Element, at: { x: number; y: number }): void {
  target.dispatchEvent(new MouseEvent(type, { bubbles: true, clientX: at.x, clientY: at.y }));
}

function angles(card: HTMLElement): { x: number; y: number } {
  const match = /rotateX\((-?[\d.]+)deg\) rotateY\((-?[\d.]+)deg\)/.exec(card.style.transform);
  return { x: Number(match?.[1]), y: Number(match?.[2]) };
}

describe('the tilt of a card under the finger', () => {
  let root: HTMLElement;
  let card: HTMLElement;
  let detach: () => void;
  let reduced = false;

  beforeEach(() => {
    reduced = false;
    root = document.createElement('main');
    card = document.createElement('section');
    card.className = 'ckm-steel-card';
    card.innerHTML = '<button>dentro</button>';
    const outside = document.createElement('p');
    outside.textContent = 'fora';
    root.append(card, outside);
    document.body.append(root);
    card.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100 }) as DOMRect;
    detach = attachCardTilt(root, () => reduced);
  });

  afterEach(() => {
    detach();
    root.remove();
  });

  it('leans the card towards the side of the finger, by the angle of where it touches', () => {
    pointer('pointerdown', card, { x: 200, y: 0 });
    expect(angles(card).y).toBeCloseTo(MAX_TILT_DEGREES, 1);
    expect(angles(card).x).toBeCloseTo(MAX_TILT_DEGREES, 1);
    expect(card.classList.contains('ckm-card-pressed')).toBe(true);
  });

  it('is flat at the middle of the card', () => {
    pointer('pointerdown', card, { x: 100, y: 50 });
    expect(angles(card)).toEqual({ x: 0, y: 0 });
  });

  it('follows the finger while it is held, and never leans more than 6 degrees, even out of the card', () => {
    pointer('pointerdown', card, { x: 100, y: 50 });
    pointer('pointermove', document.body, { x: 5000, y: -5000 });
    expect(Math.abs(angles(card).x)).toBeLessThanOrEqual(MAX_TILT_DEGREES);
    expect(Math.abs(angles(card).y)).toBeLessThanOrEqual(MAX_TILT_DEGREES);
    expect(angles(card).y).toBe(MAX_TILT_DEGREES);
  });

  it('works for a touch on something inside the card', () => {
    pointer('pointerdown', card.querySelector('button') as Element, { x: 200, y: 100 });
    expect(card.style.transform).toContain('rotateX');
  });

  it.each(['pointerup', 'pointercancel'])('puts the card back flat on %s', (type) => {
    pointer('pointerdown', card, { x: 200, y: 0 });
    pointer(type, document.body, { x: 200, y: 0 });
    expect(card.style.transform).toBe('');
    expect(card.classList.contains('ckm-card-pressed')).toBe(false);
  });

  it('does not move anything when the finger moves with nothing held', () => {
    pointer('pointermove', document.body, { x: 10, y: 10 });
    expect(card.style.transform).toBe('');
  });

  it('does not lean a thing that is not a card', () => {
    pointer('pointerdown', root.querySelector('p') as Element, { x: 10, y: 10 });
    expect(card.style.transform).toBe('');
  });

  it('does not lean the card when the pilot asked for less motion', () => {
    reduced = true;
    pointer('pointerdown', card, { x: 200, y: 0 });
    expect(card.style.transform).toBe('');
    expect(card.classList.contains('ckm-card-pressed')).toBe(false);
  });

  it('stops listening when it is detached, and puts the card flat if it was held', () => {
    pointer('pointerdown', card, { x: 200, y: 0 });
    detach();
    expect(card.style.transform).toBe('');
    pointer('pointerdown', card, { x: 200, y: 0 });
    expect(card.style.transform).toBe('');
  });
});

describe('the order in which the cards of a screen come in', () => {
  let root: HTMLElement;
  let entrance: ReturnType<typeof attachCardEntrance>;
  let reduced = false;
  const enters = () => [...root.querySelectorAll('[data-enter]')].map((element) => element.getAttribute('data-enter'));
  const settle = () => new Promise((resolve) => setTimeout(resolve));

  beforeEach(() => {
    reduced = false;
    root = document.createElement('main');
    document.body.append(root);
    entrance = attachCardEntrance(root, () => reduced);
  });

  afterEach(() => {
    entrance.stop();
    root.remove();
  });

  it('numbers the cards 0, 1, 2 in the order they appear on the screen', async () => {
    root.innerHTML =
      '<section class="ckm-steel-card"></section><ckm-stage-card></ckm-stage-card><section class="ckm-steel-card"></section>';
    await settle();
    expect(enters()).toEqual(['0', '1', '2']);
    expect(root.querySelector<HTMLElement>('ckm-stage-card')?.style.getPropertyValue('--ckm-enter-index')).toBe('1');
  });

  it('goes on counting for a card that arrives later, such as after the data load', async () => {
    root.innerHTML = '<section class="ckm-steel-card"></section>';
    await settle();
    root.insertAdjacentHTML('beforeend', '<section class="ckm-steel-card"></section>');
    await settle();
    expect(enters()).toEqual(['0', '1']);
  });

  it('numbers the card of a stage as one, not its inner steel card as well', async () => {
    root.innerHTML = '<ckm-stage-card><article class="ckm-steel-card"></article></ckm-stage-card>';
    await settle();
    expect(enters()).toEqual(['0']);
    expect(root.querySelector('article')?.hasAttribute('data-enter')).toBe(false);
  });

  it('leaves the rows of the standings out, which come in their own way', async () => {
    root.innerHTML = '<ckm-ranking-row class="ckm-steel-card"></ckm-ranking-row>';
    await settle();
    expect(enters()).toEqual([]);
  });

  it('starts again from 0 on the next screen', async () => {
    root.innerHTML = '<section class="ckm-steel-card"></section>';
    await settle();
    entrance.restart();
    root.insertAdjacentHTML('beforeend', '<section class="ckm-steel-card"></section>');
    await settle();
    expect(enters()).toEqual(['0', '0']);
  });

  it('does not tag the same card twice, nor an added text', async () => {
    root.innerHTML = '<section class="ckm-steel-card"></section>';
    await settle();
    root.append('texto');
    root.querySelector('section')?.append(document.createElement('span'));
    await settle();
    expect(enters()).toEqual(['0']);
  });

  it('tags nothing when the pilot asked for less motion', async () => {
    reduced = true;
    root.innerHTML = '<section class="ckm-steel-card"></section>';
    await settle();
    expect(enters()).toEqual([]);
  });
});
