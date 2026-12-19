import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { Button } from './button';

@Component({ imports: [Button], template: '<ckm-button variant="secondary" size="lg">Tentar de novo</ckm-button>' })
class Host {}

describe('Button', () => {
  it('renders a real button with the projected label and the chosen variant and size', async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button');
    expect(button?.textContent).toContain('Tentar de novo');
    expect(button?.className).toContain('button--secondary');
    expect(button?.className).toContain('button--lg');
  });
});
