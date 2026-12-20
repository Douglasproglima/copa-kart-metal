import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OfflineBanner } from './offline-banner';

describe('OfflineBanner', () => {
  let fixture: ComponentFixture<OfflineBanner>;
  const text = () => (fixture.nativeElement as HTMLElement).textContent.replace(/\s+/g, ' ').trim();

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OfflineBanner] }).compileComponents();
    fixture = TestBed.createComponent(OfflineBanner);
    await fixture.whenStable();
  });

  it('only says there is no internet while the data has no date', () => {
    expect(text()).toBe('Sem internet.');
  });

  it('tells the day and the hour of the data, in São Paulo time', async () => {
    fixture.componentRef.setInput('fetchedAt', new Date('2026-12-20T00:30:00Z'));
    await fixture.whenStable();
    expect(text()).toContain('Sem internet. Você está vendo os dados de');
    expect(text()).toContain('19/12');
    expect(text()).toContain('19/12 às 21:30');
  });

  describe('showing the copy of the data', () => {
    it('says when the copy is from and that the newer data come back with the system', async () => {
      fixture.componentRef.setInput('copyMadeAt', new Date('2026-12-19T12:00:00Z'));
      await fixture.whenStable();
      expect(text()).toBe('Mostrando os dados de 19/12 às 09:00. Os mais novos aparecem assim que o sistema voltar.');
    });

    it('keeps the minutes when the copy was not made on the hour', async () => {
      fixture.componentRef.setInput('copyMadeAt', new Date('2026-12-19T12:05:00Z'));
      await fixture.whenStable();
      expect(text()).toContain('19/12 às 09:05.');
    });

    it('does not say there is no internet, because the copy is not about the connection', async () => {
      fixture.componentRef.setInput('copyMadeAt', new Date('2026-12-19T12:00:00Z'));
      fixture.componentRef.setInput('fetchedAt', new Date('2026-12-19T12:00:00Z'));
      await fixture.whenStable();
      expect(text()).not.toContain('Sem internet');
    });

    it('is announced politely too', async () => {
      fixture.componentRef.setInput('copyMadeAt', new Date('2026-12-19T12:00:00Z'));
      await fixture.whenStable();
      expect((fixture.nativeElement as HTMLElement).querySelector('[role="status"]')).not.toBeNull();
    });
  });

  it('is announced politely', () => {
    expect((fixture.nativeElement as HTMLElement).querySelector('[role="status"]')).not.toBeNull();
  });
});
