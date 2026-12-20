import { Component } from '@angular/core';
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
    expect(element().querySelector('[role="heading"]')?.textContent).toBe('Etapa 3');
    expect(element().querySelector('.card__number')?.textContent).toBe('3');
    expect(text()).toContain('Kartódromo Exemplo');
    expect(text()).toContain('Peso 1,2x');
  });

  it('writes the start at 18:00 of São Paulo for 21:00 UTC, in the same format as the rest of the app', async () => {
    await render();
    expect(element().querySelector('.card__start')?.textContent).toBe('16/01 às 18:00');
  });

  it('lets the screen put extra content in the card, such as the countdown', async () => {
    @Component({
      imports: [StageCard],
      template: '<ckm-stage-card [stage]="stage"><span class="extra">contagem</span></ckm-stage-card>',
    })
    class Host {
      protected readonly stage = baseStage;
    }
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const host = TestBed.createComponent(Host);
    await host.whenStable();
    expect((host.nativeElement as HTMLElement).querySelector('.card__extra .extra')?.textContent).toBe('contagem');
  });

  it('writes the heading at the level the screen asks for', async () => {
    await render();
    fixture.componentRef.setInput('headingLevel', 2);
    await fixture.whenStable();
    expect(element().querySelector('[role="heading"]')?.getAttribute('aria-level')).toBe('2');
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
    expect(text()).toContain('Próxima corrida');
    expect(element().querySelector('.ckm-steel-card--active')).not.toBeNull();
  });

  it('calls a future stage that is not the next one "Em breve", without highlight', async () => {
    await render();
    expect(text()).toContain('Em breve');
    expect(element().querySelector('.ckm-steel-card--active')).toBeNull();
  });

  it('stands out the final by its orange badge, not by the glow, when it is not the next stage (DD-052)', async () => {
    await render({ isFinal: true, weightTenths: 20 });
    expect(element().querySelector('.ckm-steel-card--active')).toBeNull();
    expect(element().querySelector('.badge--final')).not.toBeNull();
  });

  it('keeps the glow only on the next stage, even when the next stage is the final', async () => {
    await render({ isFinal: true, isNext: true, weightTenths: 20 });
    expect(element().querySelectorAll('.ckm-steel-card--active')).toHaveLength(1);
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

  it('puts the grey weight badge on a cancelled stage, next to the "Cancelada" tag', async () => {
    await render({ status: 'cancelled' });
    expect(text()).toContain('Cancelada');
    expect(element().querySelector('ckm-weight-badge .badge--cancelled')).not.toBeNull();
  });

  it('puts the grey weight badge on a cancelled final too', async () => {
    await render({ status: 'cancelled', isFinal: true });
    expect(element().querySelector('ckm-weight-badge .badge--cancelled')).not.toBeNull();
    expect(element().querySelector('ckm-weight-badge .badge--final')).toBeNull();
  });

  it.each(['upcoming', 'finished'] as const)('keeps the amber weight badge on a %s stage', async (status) => {
    await render({ status });
    expect(element().querySelector('ckm-weight-badge .badge--cancelled')).toBeNull();
  });
});
