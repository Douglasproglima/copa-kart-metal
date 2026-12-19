import { TestBed } from '@angular/core/testing';
import { Home } from './home';

describe('Home', () => {
  it('explains what the app is without calling any service', async () => {
    await TestBed.configureTestingModule({ imports: [Home] }).compileComponents();
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('h1')?.textContent).toContain('campeonato');
    expect(element.querySelector('ckm-app-header')).not.toBeNull();
  });
});
