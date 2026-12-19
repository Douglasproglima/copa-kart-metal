import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router, TitleStrategy } from '@angular/router';
import { PageTitleStrategy } from './page-title.strategy';

@Component({ template: '' })
class Blank {}

describe('PageTitleStrategy', () => {
  async function navigateTo(url: string): Promise<string> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'etapas', title: 'Etapas', component: Blank },
          { path: 'sem-titulo', component: Blank },
        ]),
        { provide: TitleStrategy, useClass: PageTitleStrategy },
      ],
    });
    await TestBed.inject(Router).navigateByUrl(url);
    return TestBed.inject(Title).getTitle();
  }

  it('puts the screen title before the app name', async () => {
    expect(await navigateTo('/etapas')).toBe('Etapas · Copa Kart Metal');
  });

  it('falls back to the app name for a route without title', async () => {
    expect(await navigateTo('/sem-titulo')).toBe('Copa Kart Metal');
  });
});
