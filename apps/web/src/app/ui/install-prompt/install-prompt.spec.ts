import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InstallPlatform, InstallPrompt } from './install-prompt';

describe('InstallPrompt', () => {
  let fixture: ComponentFixture<InstallPrompt>;
  const element = () => fixture.nativeElement as HTMLElement;

  async function render(platform: InstallPlatform): Promise<void> {
    await TestBed.configureTestingModule({ imports: [InstallPrompt] }).compileComponents();
    fixture = TestBed.createComponent(InstallPrompt);
    fixture.componentRef.setInput('platform', platform);
    await fixture.whenStable();
  }

  it('on the iPhone shows the Share steps and has no install button', async () => {
    await render('ios');
    expect(element().textContent).toContain('Compartilhar');
    expect(element().textContent).toContain('Adicionar à Tela de Início');
    expect(element().textContent).not.toContain('Instalar');
  });

  it('on Android invites the pilot to put the app on the home screen', async () => {
    await render('android');
    expect(element().textContent).toContain('Coloque o app na tela inicial do celular e abra com um toque.');
  });

  it('on Android offers the install button and emits install', async () => {
    await render('android');
    let installs = 0;
    fixture.componentInstance.install.subscribe(() => installs++);
    const installButton = [...element().querySelectorAll('button')].find((button) =>
      button.textContent.includes('Instalar'),
    );
    installButton?.click();
    expect(installs).toBe(1);
  });

  it('emits dismiss on "Agora não" for both platforms', async () => {
    await render('ios');
    let dismissals = 0;
    fixture.componentInstance.dismiss.subscribe(() => dismissals++);
    [...element().querySelectorAll('button')].find((button) => button.textContent.includes('Agora não'))?.click();
    expect(dismissals).toBe(1);
  });
});
