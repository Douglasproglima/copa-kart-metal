import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StageCard, StageCardView } from './stage-card';

const baseStage: StageCardView = {
  number: 3,
  title: 'Etapa 3',
  startsAt: new Date('2027-01-16T21:00:00Z'),
  location: 'Kartódromo Exemplo',
  weightTenths: 12,
  isFinal: false,
  status: 'upcoming',
  isNext: false,
  winnerNickname: null,
};

describe('StageCard', () => {
  let fixture: ComponentFixture<StageCard>;
  const element = () => fixture.nativeElement as HTMLElement;
  const text = () => element().textContent.replace(/\s+/g, ' ');

  async function render(overrides: Partial<StageCardView> = {}): Promise<void> {
    await TestBed.configureTestingModule({ imports: [StageCard] }).compileComponents();
    fixture = TestBed.createComponent(StageCard);
    fixture.componentRef.setInput('stage', { ...baseStage, ...overrides });
    await fixture.whenStable();
  }

  it('shows the number, the title, the place and the weight', async () => {
    await render();
    expect(element().querySelector('h3')?.textContent).toBe('Etapa 3');
    expect(element().querySelector('.card__number')?.textContent).toBe('3');
    expect(text()).toContain('Kartódromo Exemplo');
    expect(text()).toContain('Peso 1,2x');
  });

  it('writes the start at 18:00 of São Paulo for 21:00 UTC, with the weekday', async () => {
    await render();
    expect(element().querySelector('.card__start')?.textContent).toContain('16/01/2027');
    expect(element().querySelector('.card__start')?.textContent).toContain('18:00');
    expect(element().querySelector('.card__start')?.textContent).toMatch(/sáb/i);
  });

  it('says "Data a definir" for a stage without date', async () => {
    await render({ startsAt: null });
    expect(element().querySelector('.card__start')?.textContent).toBe('Data a definir');
  });

  it('leaves out the place when there is none', async () => {
    await render({ location: null });
    expect(text()).not.toContain('Kartódromo');
  });

  it('marks the next stage and highlights it', async () => {
    await render({ isNext: true });
    expect(text()).toContain('Próxima etapa');
    expect(element().querySelector('.ckm-steel-card--active')).not.toBeNull();
  });

  it('calls a future stage that is not the next one "Em breve", without highlight', async () => {
    await render();
    expect(text()).toContain('Em breve');
    expect(element().querySelector('.ckm-steel-card--active')).toBeNull();
  });

  it('highlights the final even when it is not the next stage', async () => {
    await render({ isFinal: true, weightTenths: 20 });
    expect(element().querySelector('.ckm-steel-card--active')).not.toBeNull();
    expect(element().querySelector('.badge--final')).not.toBeNull();
  });

  it('shows the winner of a finished stage by nickname', async () => {
    await render({ status: 'finished', winnerNickname: 'Piloto 07' });
    expect(text()).toContain('Vencedor: Piloto 07');
  });

  it('says only "Concluída" when a finished stage has no winner yet', async () => {
    await render({ status: 'finished' });
    expect(text()).toContain('Concluída');
    expect(text()).not.toContain('Vencedor');
  });

  it('shows "Cancelada" and no winner for a cancelled stage, even if a winner is given', async () => {
    await render({ status: 'cancelled', winnerNickname: 'Piloto 07' });
    expect(text()).toContain('Cancelada');
    expect(text()).not.toContain('Vencedor');
  });
});
