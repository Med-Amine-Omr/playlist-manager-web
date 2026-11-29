import { InjectionToken } from '@angular/core';

/**
 * Base URL of the REST API (e.g. http://localhost:8080/api/v1).
 * Provided once in app.config.ts from the environment file,
 * so services never import the environment directly and stay easy to test.
 */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL');