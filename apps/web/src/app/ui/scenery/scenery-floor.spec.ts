import { TestBed } from '@angular/core/testing';
import { SceneryFloor } from './scenery-floor';

describe('SceneryFloor', () => {
  it('draws the track, hidden from the screen reader', async () => {
    await TestBed.configureTestingModule({ imports: [SceneryFloor] }).compileComponents();
    const fixture = TestBed.createComponent(SceneryFloor);
    await fixture.whenStable();
    const track = (fixture.nativeElement as HTMLElement).querySelector('.track');
    expect(track?.getAttribute('aria-hidden')).toBe('true');
  });
});
