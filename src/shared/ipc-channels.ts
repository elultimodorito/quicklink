export const IpcChannels = {
  windowMinimize: 'window:minimize',
  windowMaximizeToggle: 'window:maximize-toggle',
  windowClose: 'window:close',
  windowMaximizedChanged: 'window:maximized-changed',
  appsList: 'apps:list',
  appsAdd: 'apps:add',
  appsUpdate: 'apps:update',
  appsRemove: 'apps:remove',
  appsLaunch: 'apps:launch',
} as const;
