'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PiCheckSquareBold, PiClockBold, PiMagnifyingGlassBold, PiNotePencilBold, PiSidebarSimpleBold, PiTrashBold } from 'react-icons/pi';
import { usePrefs } from './Prefs';
import { readJSON, writeJSON } from '@/lib/storage';
import { fmt } from '@/lib/format';
import idDict from '@/content/dict/id';
import enDict from '@/content/dict/en';

// Notes as a notepad for the visitor's own tasks and work log, like the Mac
// Notes app (REDESIGN 14.39): new note, first line is the title, newest on
// top, search, delete, checklist lines, a date/time stamp for log entries.
// Nothing here is about the portfolio owner. Notes live only in this browser.
const KEY = 'rmd:notes:v2';
const BOX = '☐ ';
const DONE = '☑ ';

// The welcome note is the app's own text, so it follows the site language: an
// unmodified note is rendered from the dictionary (and marked `welcome`), so a
// first visit in English does not leave an English note behind after switching
// to Indonesian. Editing it turns it into an ordinary note for good.
const WELCOME = {
  id: `${idDict.notesApp.welcomeTitle}\n${idDict.notesApp.welcomeBody}`,
  en: `${enDict.notesApp.welcomeTitle}\n${enDict.notesApp.welcomeBody}`,
};
const isWelcome = (text) => text === WELCOME.id || text === WELCOME.en;

const uid = () => `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
const titleOf = (text) => text.split('\n').find((l) => l.trim())?.replace(/^[☐☑]\s*/, '').trim() ?? '';
const previewOf = (text) => text.split('\n').filter((l) => l.trim()).slice(1).join(' ').replace(/[☐☑]\s*/g, '').trim();

export default function NotesApp() {
  const { t, lang } = usePrefs();
  const n = t.notesApp;
  const [notes, setNotes] = useState([]);
  const [active, setActive] = useState(null);
  const [query, setQuery] = useState('');
  const [side, setSide] = useState(true);
  const [ready, setReady] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const areaRef = useRef(null);

  const locale = lang === 'id' ? 'id-ID' : 'en-US';
  const stamp = () =>
    new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date());

  const currentWelcome = `${n.welcomeTitle}\n${n.welcomeBody}`;
  // Text as the visitor sees it: the welcome note always follows the language.
  const textOf = (x) => (x.welcome ? currentWelcome : x.text);

  // Load; the very first time, seed one note that explains how Notes works.
  useEffect(() => {
    const saved = readJSON(KEY, null);
    if (Array.isArray(saved) && saved.length) {
      const list = saved.map((x) => (isWelcome(x.text) ? { ...x, welcome: true } : x));
      setNotes(list);
      setActive(list[0].id);
    } else if (!saved) {
      const first = { id: uid(), text: currentWelcome, welcome: true, updated: Date.now() };
      setNotes([first]);
      setActive(first.id);
    }
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (ready) writeJSON(KEY, notes);
  }, [notes, ready]);

  useEffect(() => setConfirmDel(false), [active]);
  useEffect(() => {
    if (!confirmDel) return;
    const id = setTimeout(() => setConfirmDel(false), 3500);
    return () => clearTimeout(id);
  }, [confirmDel]);

  const sorted = useMemo(() => [...notes].sort((a, b) => b.updated - a.updated), [notes]);
  const needle = query.trim().toLowerCase();
  const shown = needle ? sorted.filter((x) => textOf(x).toLowerCase().includes(needle)) : sorted;
  const current = notes.find((x) => x.id === active) ?? null;

  // Editing a note detaches it from the dictionary, unless the text still
  // reads exactly like the welcome note.
  const edit = useCallback(
    (text) =>
      setNotes((cur) => cur.map((x) => (x.id === active ? { ...x, text, welcome: text === currentWelcome, updated: Date.now() } : x))),
    [active, currentWelcome]
  );

  const create = (text = '') => {
    const note = { id: uid(), text, updated: Date.now() };
    setNotes((cur) => [note, ...cur]);
    setActive(note.id);
    setQuery('');
    setSide(false);
    setTimeout(() => areaRef.current?.focus(), 30);
  };

  const remove = () => {
    if (!confirmDel) return setConfirmDel(true);
    const rest = notes.filter((x) => x.id !== active);
    setNotes(rest);
    setActive(rest[0]?.id ?? null);
    setConfirmDel(false);
  };

  // Insert at the caret (or replace the selection), keeping the caret after it.
  const insert = (text) => {
    const el = areaRef.current;
    if (!el || !current) return;
    const { selectionStart: a, selectionEnd: b, value } = el;
    const next = value.slice(0, a) + text + value.slice(b);
    edit(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(a + text.length, a + text.length);
    });
  };

  // Checklist: cycle the current line plain -> unchecked -> checked -> plain.
  const checklist = () => {
    const el = areaRef.current;
    if (!el || !current) return;
    const { value, selectionStart: pos } = el;
    const start = value.lastIndexOf('\n', pos - 1) + 1;
    const end = value.indexOf('\n', pos) === -1 ? value.length : value.indexOf('\n', pos);
    const line = value.slice(start, end);
    const next = line.startsWith(BOX) ? DONE + line.slice(2) : line.startsWith(DONE) ? line.slice(2) : BOX + line;
    edit(value.slice(0, start) + next + value.slice(end));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + next.length, start + next.length);
    });
  };

  // Enter on a checklist line continues the list; Enter on an empty one ends it.
  const onKeyDown = (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
    const el = e.currentTarget;
    const { value, selectionStart: pos } = el;
    const start = value.lastIndexOf('\n', pos - 1) + 1;
    const line = value.slice(start, pos);
    if (!(line.startsWith(BOX) || line.startsWith(DONE))) return;
    e.preventDefault();
    if (line.trim().length <= 1) {
      edit(value.slice(0, start) + value.slice(pos));
      requestAnimationFrame(() => el.setSelectionRange(start, start));
    } else {
      insert('\n' + BOX);
    }
  };

  const dateOf = (ms) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(ms);

  return (
    <div className="notes" data-side={side ? 'open' : 'closed'}>
      <div className="notes__toolbar">
        <button type="button" className="finder__tool notes__side-toggle" aria-pressed={side} onClick={() => setSide((v) => !v)} aria-label={n.toggleList}>
          <PiSidebarSimpleBold aria-hidden="true" />
        </button>
        <label className="finder__search notes__search">
          <PiMagnifyingGlassBold aria-hidden="true" />
          <span className="visually-hidden">{n.search}</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={n.search} />
        </label>
        <span className="notes__tools">
          <button type="button" className="finder__tool" onClick={checklist} disabled={!current} aria-label={n.checklist} title={n.checklist}>
            <PiCheckSquareBold aria-hidden="true" />
          </button>
          <button type="button" className="finder__tool" onClick={() => insert(stamp() + '\n')} disabled={!current} aria-label={n.stamp} title={n.stamp}>
            <PiClockBold aria-hidden="true" />
          </button>
          <button type="button" className="finder__tool notes__del" data-confirm={confirmDel || undefined} onClick={remove} disabled={!current} aria-label={confirmDel ? n.confirmDelete : n.delete} title={confirmDel ? n.confirmDelete : n.delete}>
            <PiTrashBold aria-hidden="true" />
            {confirmDel && <span>{n.confirmShort}</span>}
          </button>
          <button type="button" className="finder__tool" onClick={() => create()} aria-label={n.newNote} title={n.newNote}>
            <PiNotePencilBold aria-hidden="true" />
          </button>
        </span>
      </div>

      <nav className="notes__list" aria-label={n.list}>
        {shown.length === 0 ? (
          <p className="notes__empty" role="status">
            {needle ? fmt(n.noMatch, { q: query.trim() }) : n.noNotes}
          </p>
        ) : (
          <ul>
            {shown.map((x) => (
              <li key={x.id}>
                <button
                  type="button"
                  className="notes__item"
                  aria-current={active === x.id ? 'true' : undefined}
                  onClick={() => {
                    setActive(x.id);
                    setSide(false);
                  }}
                >
                  <span className="notes__item-title">{titleOf(textOf(x)) || n.untitled}</span>
                  <span className="notes__item-text">
                    {new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(x.updated)} · {previewOf(textOf(x)) || n.noText}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </nav>

      <section className="notes__page" aria-label={n.editor}>
        {current ? (
          <>
            <p className="notes__date">{dateOf(current.updated)}</p>
            <textarea
              ref={areaRef}
              className="notes__area"
              value={textOf(current)}
              onChange={(e) => edit(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={n.placeholder}
              spellCheck
              aria-label={n.editor}
            />
            <p className="notes__foot">{n.local}</p>
          </>
        ) : (
          <div className="notes__blank">
            <p>{n.noNotes}</p>
            <button type="button" className="btn btn--primary btn--small" onClick={() => create()}>
              <PiNotePencilBold aria-hidden="true" /> {n.newNote}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
