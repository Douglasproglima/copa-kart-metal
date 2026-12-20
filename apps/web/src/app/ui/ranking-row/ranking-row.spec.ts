import { TestBed } from '@angular/core/testing';
import { RankingRow } from './ranking-row';

describe('RankingRow', () => {
  async function renderFixture(inputs: Record<string, unknown>) {
    await TestBed.configureTestingModule({ imports: [RankingRow] }).compileComponents();
    const fixture = TestBed.createComponent(RankingRow);
    fixture.componentRef.setInput('position', 4);
    fixture.componentRef.setInput('name', 'Piloto 04');
    fixture.componentRef.setInput('points', 130);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    await fixture.whenStable();
    return fixture;
  }

  async function render(inputs: Record<string, unknown>) {
    return (await renderFixture(inputs)).nativeElement as HTMLElement;
  }

  function changeOf(root: HTMLElement): Element | null {
    return root.querySelector('.change');
  }

  it.each([
    [3, '▲ 3', 'Subiu 3 posições'],
    [1, '▲ 1', 'Subiu 1 posição'],
    [-2, '▼ 2', 'Caiu 2 posições'],
    [-1, '▼ 1', 'Caiu 1 posição'],
    [0, '–', 'Manteve a posição'],
  ])('shows the change %i as "%s", read as "%s"', async (change, text, label) => {
    const element = changeOf(await render({ change }));
    expect(element?.textContent.trim()).toBe(text);
    expect(element?.getAttribute('aria-label')).toBe(label);
  });

  it('shows no arrow, and no label, when there is no change to show', async () => {
    const element = changeOf(await render({ change: null }));
    expect(element?.textContent.trim()).toBe('');
    expect(element?.getAttribute('aria-label')).toBeNull();
  });

  it('writes the position, the name and the whole points', async () => {
    const root = await render({});
    expect(root.querySelector('.position')?.textContent.trim()).toBe('4º');
    expect(root.querySelector('.name')?.textContent).toBe('Piloto 04');
    expect(root.querySelector('.points')?.textContent).toContain('130');
  });

  it.each([
    [1, 'position--gold'],
    [2, 'position--silver'],
    [3, 'position--bronze'],
  ])('colours the position %i of the podium', async (position, expectedClass) => {
    const root = await render({ position });
    expect(root.querySelector('.position')?.classList.contains(expectedClass)).toBe(true);
  });

  it('leaves the other positions without a podium colour', async () => {
    const root = await render({ position: 4 });
    expect(root.querySelector('.position')?.className).not.toContain('position--');
  });

  it('shows the tie tag when the draw has not happened', async () => {
    expect((await render({ tied: true })).querySelector('.tied')?.textContent).toBe('empate');
  });

  it('shows no tie tag when the position is not tied', async () => {
    expect((await render({ tied: false })).querySelector('.tied')).toBeNull();
  });

  it('lists the bonuses of the last stage', async () => {
    const root = await render({ bonuses: ['Pole +2', 'Volta mais rápida +2'] });
    expect(Array.from(root.querySelectorAll('.bonus')).map((bonus) => bonus.textContent)).toEqual([
      'Pole +2',
      'Volta mais rápida +2',
    ]);
  });

  it('hides the details while collapsed', async () => {
    const root = await render({ expanded: false });
    expect(root.querySelector('.details')).toBeNull();
    expect(root.querySelector('button')?.getAttribute('aria-expanded')).toBe('false');
  });

  it('shows the details when expanded', async () => {
    const root = await render({ expanded: true });
    expect(root.querySelector('.details')).not.toBeNull();
    expect(root.querySelector('button')?.getAttribute('aria-expanded')).toBe('true');
  });

  describe('the two variants, by name', () => {
    it('is the standings row by default: a button that opens, with the change column, on the flat card', async () => {
      const fixture = await renderFixture({});
      const root = fixture.nativeElement as HTMLElement;
      expect(root.querySelector('button.row')).not.toBeNull();
      expect(root.querySelector('.change')).not.toBeNull();
      expect(root.classList.contains('ckm-steel-card')).toBe(false);
    });

    it('is the stage row with variant "stage": a plain line, with no change column, on the steel card', async () => {
      const fixture = await renderFixture({ variant: 'stage' });
      const root = fixture.nativeElement as HTMLElement;
      expect(root.querySelector('button')).toBeNull();
      expect(root.querySelector('.row--stage')).not.toBeNull();
      expect(root.querySelector('.change')).toBeNull();
      expect(root.classList.contains('ckm-steel-card')).toBe(true);
    });
  });

  describe('as a row that does not open, like the one of a single stage', () => {
    it('is not a button, so nothing says it can be expanded, and it has no column for the change', async () => {
      const root = await render({ variant: 'stage' });
      expect(root.querySelector('button')).toBeNull();
      expect(root.querySelector('[aria-expanded]')).toBeNull();
      expect(root.querySelector('.change')).toBeNull();
      expect(root.querySelector('.name')?.textContent).toBe('Piloto 04');
    });

    it('does not show the details, even if asked to', async () => {
      expect((await render({ variant: 'stage', expanded: true })).querySelector('.details')).toBeNull();
    });

    it('leaves the position empty, with no badge colour, for who has none', async () => {
      const root = await render({ variant: 'stage', position: null });
      expect(root.querySelector('.position')?.textContent.trim()).toBe('');
      expect(root.querySelector('.position')?.className).not.toContain('position--');
    });

    it('writes the note under the name, such as "Faltou"', async () => {
      const root = await render({ variant: 'stage', position: null, note: 'Faltou' });
      expect(root.querySelector('.note')?.textContent).toBe('Faltou');
    });
  });

  it('shows no note when there is none', async () => {
    expect((await render({})).querySelector('.note')).toBeNull();
  });

  it('reads the change of one place with the singular, and of more with the plural', async () => {
    expect(changeOf(await render({ change: 1 }))?.getAttribute('aria-label')).toBe('Subiu 1 posição');
  });
});
