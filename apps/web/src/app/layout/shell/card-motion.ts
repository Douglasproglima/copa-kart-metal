export const MAX_TILT_DEGREES = 6;

const HALF = 0.5;
const CARD_SELECTOR = '.ckm-steel-card';
const ENTERING_SELECTOR = '.ckm-steel-card:not(ckm-ranking-row), ckm-stage-card';
const PRESSED_CLASS = 'ckm-card-pressed';
const ENTER_ATTRIBUTE = 'data-enter';

function clamp(value: number): number {
  return Math.max(-MAX_TILT_DEGREES, Math.min(MAX_TILT_DEGREES, value));
}

function tiltOf(card: HTMLElement, event: MouseEvent): string {
  const box = card.getBoundingClientRect();
  const fromCenterX = (event.clientX - box.left) / box.width - HALF;
  const fromCenterY = (event.clientY - box.top) / box.height - HALF;
  const rotateX = clamp(-fromCenterY * MAX_TILT_DEGREES * 2);
  const rotateY = clamp(fromCenterX * MAX_TILT_DEGREES * 2);
  return `perspective(var(--ckm-tilt-perspective)) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(0.985)`;
}

export function attachCardTilt(root: HTMLElement, isReducedMotion: () => boolean): () => void {
  const document = root.ownerDocument;
  let pressed: HTMLElement | null = null;

  const release = (): void => {
    pressed?.classList.remove(PRESSED_CLASS);
    pressed?.style.removeProperty('transform');
    pressed = null;
  };
  const press = (event: Event): void => {
    const card = (event.target as Element).closest<HTMLElement>(CARD_SELECTOR);
    if (card === null || isReducedMotion()) {
      return;
    }
    pressed = card;
    card.classList.add(PRESSED_CLASS);
    card.style.transform = tiltOf(card, event as MouseEvent);
  };
  const move = (event: Event): void => {
    if (pressed !== null) {
      pressed.style.transform = tiltOf(pressed, event as MouseEvent);
    }
  };

  root.addEventListener('pointerdown', press);
  document.addEventListener('pointermove', move);
  document.addEventListener('pointerup', release);
  document.addEventListener('pointercancel', release);
  return () => {
    release();
    root.removeEventListener('pointerdown', press);
    document.removeEventListener('pointermove', move);
    document.removeEventListener('pointerup', release);
    document.removeEventListener('pointercancel', release);
  };
}

function isEntering(element: Element): boolean {
  return element.tagName === 'CKM-STAGE-CARD' || element.closest('ckm-stage-card') === null;
}

export function attachCardEntrance(
  root: HTMLElement,
  isReducedMotion: () => boolean,
): { restart: () => void; stop: () => void } {
  let next = 0;
  const tag = (added: Node): void => {
    if (!(added instanceof Element)) {
      return;
    }
    const candidates = [added, ...added.querySelectorAll(ENTERING_SELECTOR)].filter(
      (element) => element.matches(ENTERING_SELECTOR) && isEntering(element) && !element.hasAttribute(ENTER_ATTRIBUTE),
    );
    for (const element of candidates) {
      element.setAttribute(ENTER_ATTRIBUTE, String(next));
      (element as HTMLElement).style.setProperty('--ckm-enter-index', String(next));
      next += 1;
    }
  };
  const observer = new MutationObserver((records) => {
    if (!isReducedMotion()) {
      for (const record of records) {
        record.addedNodes.forEach(tag);
      }
    }
  });
  observer.observe(root, { childList: true, subtree: true });
  return {
    restart: () => {
      next = 0;
    },
    stop: () => {
      observer.disconnect();
    },
  };
}
