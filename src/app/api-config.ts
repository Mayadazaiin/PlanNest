import { isDevMode } from '@angular/core';

// Local: your own API. Online: same site, so no address is needed.
export const API_BASE = isDevMode() ? 'https://localhost:7218' : '';
