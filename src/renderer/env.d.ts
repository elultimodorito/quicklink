/// <reference types="vite/client" />

import type { QuickLinkApi } from '../shared/types';

declare global {
  interface Window {
    quicklink: QuickLinkApi;
  }
}

export {};
