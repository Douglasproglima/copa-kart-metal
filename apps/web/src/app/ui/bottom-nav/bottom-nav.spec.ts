import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Component } from '@angular/core';
import { BottomNav } from './bottom-nav';

@Component({ template: '' })
class Blank {}

describe('BottomNav', () => {
  async function render(): Promise<HTMLElement> {
    await TestBed.configureTestingModule({
      imports: [BottomNav],
      providers: [
        provideRouter(['inicio', 'classificacao', 'etapas', 'regras'].map((path) => ({ path, component: Blank }))),
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(BottomNav);
    await TestBed.inject(Router).navigateByUrl('/etapas');
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('links the four screens in order, each with a visible label', async () => {
    const links = [...(await render()).querySelectorAll('a')];
    expect(links.map((link) => link.textContent.trim())).toEqual(['Início', 'Classificação', 'Etapas', 'Regras']);
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/inicio', '/classificacao', '/etapas', '/regras']);
  });

  it('marks only the active screen with aria-current="page"', async () => {
    const current = [...(await render()).querySelectorAll('a[aria-current="page"]')];
    expect(current.map((link) => link.textContent.trim())).toEqual(['Etapas']);
  });

  it('hides the decorative icons from screen readers', async () => {
    const icons = [...(await render()).querySelectorAll('svg')];
    expect(icons).toHaveLength(4);
    expect(icons.every((icon) => icon.getAttribute('aria-hidden') === 'true')).toBe(true);
  });
});
