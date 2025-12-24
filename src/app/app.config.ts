import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    // 1. Enable Zoneless (Signals-first architecture)
    provideZonelessChangeDetection(),

    // 2. Modern Router Features
    provideRouter(
      routes,
      withComponentInputBinding(), // Binds route params to component inputs
      withViewTransitions()        // Enables automatic page transition morphing
    ),

    // 3. Lazy-load animations to keep initial bundle size small
    provideAnimationsAsync()
  ]
};