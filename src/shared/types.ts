export interface ManagedApp {
  id: string;
  name: string;
  execPath: string;
  launchScriptPath: string;
  iconPath: string;
  desktopFilePath: string;
  version: string | null;
  addedAt: string;
  updatedAt: string;
}

export type AppMutationResult =
  | { ok: true; app: ManagedApp }
  | { ok: false; canceled: true }
  | { ok: false; canceled: false; error: string };

export type SimpleResult =
  | { ok: true }
  | { ok: false; error: string };

export interface QuickLinkApi {
  window: {
    minimize: () => void;
    maximizeToggle: () => void;
    close: () => void;
    onMaximizedChange: (callback: (isMaximized: boolean) => void) => () => void;
  };
  apps: {
    list: () => Promise<ManagedApp[]>;
    add: () => Promise<AppMutationResult>;
    update: (id: string) => Promise<AppMutationResult>;
    remove: (id: string) => Promise<SimpleResult>;
    launch: (id: string) => Promise<SimpleResult>;
  };
}
