'use client';

import { useState } from 'react';
import MusicApp from './MusicApp';
import ResumeViewer, { ResumeActions, useResumeViewer } from '../pages/ResumeViewer';
import PrintButton from '../pages/PrintButton';
import WindowFrame from './WindowFrame';
import Terminal from './Terminal';
import SettingsWindow from './SettingsWindow';
import { usePrefs } from './Prefs';
import { useShell } from './ShellState';
import NotesApp from './NotesApp';

function NotesWindow() {
  const { t } = usePrefs();
  const { closeApp } = useShell();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  return (
    <WindowFrame
      id="notes"
      titleId="notes-window-title"
      title={t.apps.notes}
      className="win--app win--notes"
      offset={offset}
      onOffset={setOffset}
      onClose={() => closeApp('notes')}
      onBack={() => closeApp('notes')}
    >
      <div className="win__body notes-win">
        <NotesApp />
      </div>
    </WindowFrame>
  );
}

function MusicWindow() {
  const { t } = usePrefs();
  const { closeApp } = useShell();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  return (
    <WindowFrame
      id="music"
      titleId="music-window-title"
      title={t.apps.music}
      className="win--app win--music"
      offset={offset}
      onOffset={setOffset}
      onClose={() => closeApp('music')}
      onBack={() => closeApp('music')}
    >
      <div className="win__body win__body--pad">
        <MusicApp />
      </div>
    </WindowFrame>
  );
}

function PreviewWindow() {
  const { t } = usePrefs();
  const { closeApp } = useShell();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const r = t.resume;
  const v = useResumeViewer();
  return (
    <WindowFrame
      id="preview"
      titleId="preview-window-title"
      title={t.apps.cv}
      className="win--app win--preview"
      offset={offset}
      onOffset={setOffset}
      onClose={() => closeApp('preview')}
      onBack={() => closeApp('preview')}
      toolbar={
        <div className="win__toolbar">
          <ResumeActions r={r} onPrint={v.print} />
        </div>
      }
    >
      <div className="win__body preview">
        <ResumeViewer pageAlt={r.pageAlt} />
      </div>
    </WindowFrame>
  );
}

function TerminalWindow() {
  const { t } = usePrefs();
  const { closeApp } = useShell();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  return (
    <WindowFrame
      id="terminal"
      titleId="terminal-window-title"
      title={t.apps.terminal}
      className="win--app win--terminal"
      offset={offset}
      onOffset={setOffset}
      onClose={() => closeApp('terminal')}
      onBack={() => closeApp('terminal')}
    >
      <div className="win__body win__body--term">
        <Terminal />
      </div>
    </WindowFrame>
  );
}

export default function AppWindows() {
  const { apps } = useShell();
  return (
    <>
      {apps.notes && <NotesWindow />}
      {apps.music && <MusicWindow />}
      {apps.preview && <PreviewWindow />}
      {apps.terminal && <TerminalWindow />}
      {apps.settings && <SettingsWindow />}
    </>
  );
}
