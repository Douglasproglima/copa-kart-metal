import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ErrorState } from './error-state';

describe('ErrorState', () => {
  let fixture: ComponentFixture<ErrorState>;
  const element = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ErrorState] }).compileComponents();
    fixture = TestBed.createComponent(ErrorState);
    await fixture.whenStable();
  });

  it('asks the pilot to check the connection for an unknown error', () => {
    expect(element().textContent).toContain('Confira a conexão');
  });

  it('says in plain words that the server is sleeping when the project is paused', async () => {
    fixture.componentRef.setInput('reason', 'paused');
    await fixture.whenStable();
    expect(element().textContent).toContain('O servidor está dormindo');
    expect(element().textContent).toContain('Tente de novo em instantes');
  });

  it('emits retry when the button is pressed', () => {
    let retries = 0;
    fixture.componentInstance.retry.subscribe(() => retries++);
    element().querySelector('button')?.click();
    expect(retries).toBe(1);
  });
});
