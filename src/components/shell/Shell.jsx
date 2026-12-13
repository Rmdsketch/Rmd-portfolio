'use client';

import MenuBar from './MenuBar';
import Dock from './Dock';
import DesktopIcons from './DesktopIcons';
import MainWindow, { ClosedCard } from './MainWindow';
import AppWindows from './AppWindows';
import Launcher from './Launcher';
import CommandPalette from './CommandPalette';
import GuideTour from './GuideTour';
import Wallpaper from './Wallpaper';
import WidgetLayer from '../widgets/Widgets';
import { usePrefs } from './Prefs';
import { useShell } from './ShellState';

export default function Shell({ children }) {
  const { t, langPending } = usePrefs();
  const { routeApp, windowState, maximized, apps, settings } = useShell();
  const appOpen = Object.values(apps).some(Boolean);

  return (
    <div
      className="desk"
      data-route={routeApp}
      data-window={windowState}
      data-max={maximized || undefined}
      data-app-open={appOpen || undefined}
      data-text={settings.textSize}
      aria-busy={langPending || undefined}
    >
      <a href="#content" className="skip-link">
        {t.shell.skip}
      </a>
      <Wallpaper />
      <MenuBar />
      <div className="desk__area">
        <MainWindow>{children}</MainWindow>
        <WidgetLayer />
        <DesktopIcons />
        <ClosedCard />
        <AppWindows />
      </div>
      <Dock />
      <Launcher />
      <CommandPalette />
      <GuideTour />
      {/* Displays > Brightness: a dimming layer over everything, clicks pass through. */}
      {settings.brightness < 100 && (
        <div className="dimmer" aria-hidden="true" style={{ opacity: ((100 - settings.brightness) / 100).toFixed(2) }} />
      )}
    </div>
  );
}
