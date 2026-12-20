import { TestBed } from '@angular/core/testing';
import { SegmentedTabs } from './segmented-tabs';

describe('SegmentedTabs', () => {
  async function render(selected: string) {
    await TestBed.configureTestingModule({ imports: [SegmentedTabs] }).compileComponents();
    const fixture = TestBed.createComponent(SegmentedTabs);
    fixture.componentRef.setInput('tabs', [
      { id: 'general', label: 'Geral' },
      { id: 'by-stage', label: 'Por etapa' },
    ]);
    fixture.componentRef.setInput('label', 'Tipo de classificação');
    fixture.componentRef.setInput('selected', selected);
    await fixture.whenStable();
    return fixture;
  }

  function tabs(root: HTMLElement): HTMLButtonElement[] {
    return Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  }

  it('names the tab list and marks only the selected tab as selected', async () => {
    const root = (await render('general')).nativeElement as HTMLElement;
    expect(root.querySelector('[role="tablist"]')?.getAttribute('aria-label')).toBe('Tipo de classificação');
    expect(tabs(root).map((tab) => [tab.textContent.trim(), tab.getAttribute('aria-selected')])).toEqual([
      ['Geral', 'true'],
      ['Por etapa', 'false'],
    ]);
  });

  it('points each tab to its panel', async () => {
    const root = (await render('general')).nativeElement as HTMLElement;
    expect(tabs(root).map((tab) => [tab.id, tab.getAttribute('aria-controls')])).toEqual([
      ['tab-general', 'panel-general'],
      ['tab-by-stage', 'panel-by-stage'],
    ]);
  });

  it('selects the tab that was touched', async () => {
    const fixture = await render('general');
    const root = fixture.nativeElement as HTMLElement;
    tabs(root)[1].click();
    await fixture.whenStable();
    expect(tabs(root).map((tab) => tab.getAttribute('aria-selected'))).toEqual(['false', 'true']);
  });

  describe('the sliding background of the selected tab', () => {
    const indicator = (root: HTMLElement) => root.querySelector<HTMLElement>('.indicator');
    const position = (root: HTMLElement) => {
      const style = indicator(root)?.parentElement?.style;
      return [style?.getPropertyValue('--ckm-tab-count'), style?.getPropertyValue('--ckm-tab-index')];
    };

    it('is one element, hidden from the screen reader, that the tabs sit on top of', async () => {
      const root = (await render('general')).nativeElement as HTMLElement;
      expect(root.querySelectorAll('.indicator')).toHaveLength(1);
      expect(indicator(root)?.getAttribute('aria-hidden')).toBe('true');
    });

    it('says how many tabs there are and which one is selected, so the CSS slides it to the right place', async () => {
      const fixture = await render('general');
      const root = fixture.nativeElement as HTMLElement;
      expect(position(root)).toEqual(['2', '0']);
      tabs(root)[1].click();
      await fixture.whenStable();
      expect(position(root)).toEqual(['2', '1']);
    });
  });
});
