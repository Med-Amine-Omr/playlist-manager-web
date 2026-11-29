import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { provideRouter } from '@angular/router';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders the toolbar, the main navigation and the player bar', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('.app-title')?.textContent).toContain('Playlist Manager');
    expect(element.querySelectorAll('nav a').length).toBe(2);
    expect(element.querySelector('app-player-bar')).not.toBeNull();
  });
});
