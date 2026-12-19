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
    expect(text()).toContain('Sem internet. Mostrando os dados de');
    expect(text()).toContain('19/12');
    expect(text()).toContain('21:30');
  });

  it('is announced politely', () => {
    expect((fixture.nativeElement as HTMLElement).querySelector('[role="status"]')).not.toBeNull();
  });
});
