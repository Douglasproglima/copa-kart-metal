import { TestBed } from '@angular/core/testing';
import { Countdown } from './countdown';

describe('Countdown', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] });
    vi.setSystemTime(new Date('2027-02-10T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  async function render(target: string) {
    await TestBed.configureTestingModule({ imports: [Countdown] }).compileComponents();
    const fixture = TestBed.createComponent(Countdown);
    fixture.componentRef.setInput('target', new Date(target));
    await fixture.whenStable();
    return fixture;
  }

  function valuesOf(root: HTMLElement): string[] {
    return Array.from(root.querySelectorAll('.value')).map((value) => value.textContent.trim());
  }

  it('shows the days, hours and minutes left', async () => {
    const root = (await render('2027-02-13T16:12:00Z')).nativeElement as HTMLElement;
    expect(valuesOf(root)).toEqual(['3', '4', '12']);
  });

  it('reads the time left aloud in full, in the plural', async () => {
    const root = (await render('2027-02-13T16:12:00Z')).nativeElement as HTMLElement;
    expect(root.querySelector('[role="timer"]')?.getAttribute('aria-label')).toBe(
      'Faltam 3 dias, 4 horas e 12 minutos',
    );
  });

  it('reads one day, one hour and one minute in the singular', async () => {
    const root = (await render('2027-02-11T13:01:00Z')).nativeElement as HTMLElement;
    expect(root.querySelector('[role="timer"]')?.getAttribute('aria-label')).toBe('Faltam 1 dia, 1 hora e 1 minuto');
    expect(root.querySelector('.name')?.textContent.trim()).toBe('dia');
  });

  it('updates every minute', async () => {
    const fixture = await render('2027-02-10T12:05:00Z');
    const root = fixture.nativeElement as HTMLElement;
    expect(valuesOf(root)).toEqual(['0', '0', '5']);
    vi.advanceTimersByTime(60_000);
    await fixture.whenStable();
    expect(valuesOf(root)).toEqual(['0', '0', '4']);
  });

  it('stops updating when it is destroyed', async () => {
    const fixture = await render('2027-02-10T12:05:00Z');
    fixture.destroy();
    expect(vi.getTimerCount()).toBe(0);
  });
});
