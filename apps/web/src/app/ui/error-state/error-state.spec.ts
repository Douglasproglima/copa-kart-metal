import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ErrorState } from './error-state';

describe('ErrorState', () => {
  let fixture: ComponentFixture<ErrorState>;
  const element = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ErrorState] }).compileComponents();
    fixture = TestBed.createComponent(ErrorState);
    fixture.componentRef.setInput('reason', 'network');
    await fixture.whenStable();
  });

  it('says there is no internet, and to check the connection, when the network failed', async () => {
    fixture.componentRef.setInput('reason', 'network');
    await fixture.whenStable();
    expect(element().querySelector('h2')?.textContent).toBe('Sem internet.');
    expect(element().querySelector('p')?.textContent).toBe('Confira a conexão e toque em Tentar de novo.');
  });

  it('says the system did not answer, and to try again in a few minutes, when the server failed', async () => {
    fixture.componentRef.setInput('reason', 'server');
    await fixture.whenStable();
    expect(element().querySelector('h2')?.textContent).toBe('O sistema do campeonato não respondeu.');
    expect(element().querySelector('p')?.textContent).toBe('Tente de novo em alguns minutos.');
    expect(element().textContent).not.toContain('conexão');
  });

  it('says in plain words that the data are down when the project is paused', async () => {
    fixture.componentRef.setInput('reason', 'paused');
    await fixture.whenStable();
    expect(element().querySelector('h2')?.textContent).toBe('Os dados do campeonato estão fora do ar agora.');
    expect(element().querySelector('p')?.textContent).toBe('Tente de novo mais tarde.');
    expect(element().textContent).not.toContain('dormindo');
  });

  it('says the data have an error, and to tell the organizer, when the data are invalid', async () => {
    fixture.componentRef.setInput('reason', 'invalid-data');
    await fixture.whenStable();
    expect(element().querySelector('h2')?.textContent).toBe('Os dados do campeonato têm um erro.');
    expect(element().querySelector('p')?.textContent).toBe('Avise o organizador da Copa para corrigir.');
    expect(element().textContent).not.toContain('Tente de novo');
  });

  it('emits retry when the button is pressed', () => {
    let retries = 0;
    fixture.componentInstance.retry.subscribe(() => retries++);
    element().querySelector('button')?.click();
    expect(retries).toBe(1);
  });
});
