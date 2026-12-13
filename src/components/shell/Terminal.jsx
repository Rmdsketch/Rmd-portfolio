'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { usePrefs } from './Prefs';
import { useShell } from './ShellState';
import projects from '@/content/projects';
import skills from '@/content/skills';
import { site } from '@/content/site';
import { fmt } from '@/lib/format';

// A terminal that feels like macOS Terminal (zsh) and works on the portfolio
// (REDESIGN 14.39). It has a small read-only filesystem built from the site's
// own content, the everyday commands people type (pwd, ls, cd, cat, clear,
// exit, whoami, date, echo, history...), and portfolio commands that open the
// real pages and apps. Nothing is faked: every output comes from the same
// content the pages use. System-info commands (uname, sw_vers, uptime, cal...)
// are left out: they say nothing about the portfolio.
const USER = 'ramadani';
const HOST = 'rmdsketch';
const HOME = '/Users/ramadani';
const PAGES = { home: '/', projects: '/projects', about: '/about', contact: '/contact', resume: '/resume' };
const APPS = { notes: 'notes', music: 'music', terminal: 'terminal', settings: 'settings', preview: 'preview', cv: 'preview', 'cv.pdf': 'preview', 'system settings': 'settings' };

const COMMANDS = [
  'about', 'cat', 'cd', 'clear', 'contact', 'cv', 'date', 'echo', 'email', 'exit', 'experience', 'goto', 'help', 'history',
  'lang', 'ls', 'open', 'projects', 'pwd', 'settings', 'skills', 'theme', 'whoami',
];

const dir = (children) => ({ type: 'dir', children });
const file = (text, extra = {}) => ({ type: 'file', text, ...extra });

function buildFs(t, lang) {
  const exp = t.experience;
  const proj = Object.fromEntries(
    projects.map((p) => [
      p.slug,
      dir({
        'README.md': file(`# ${p.title}\n${p.team ? t.projects.team : t.projects.solo}\n\n${p.summary[lang]}\n\nStack: ${p.stack.join(', ')}${p.codeUrl ? `\nCode: ${p.codeUrl}` : ''}${p.liveUrl ? `\nDemo: ${p.liveUrl}` : ''}`),
      }),
    ])
  );
  const about = `${site.name}\n${t.home.roles}\n\n${t.about.description}\n\n${exp.items.map((x) => `- ${x.role}, ${x.org} (${x.period})`).join('\n')}\n- ${exp.education.degree}, ${exp.education.school} (${exp.education.period})`;
  const contact = `email     ${site.email}\nlinkedin  ${site.social.linkedin.url}\ngithub    ${site.social.github.url}\nlocation  ${site.location.city}, ${site.location.country}`;
  return dir({
    Desktop: dir({ 'CV.pdf': file(null, { app: 'preview' }) }),
    Documents: dir({ 'CV.pdf': file(null, { app: 'preview' }), 'Contact.txt': file(contact) }),
    Projects: dir(proj),
    'About.md': file(about),
  });
}

// '/Users/ramadani/Projects' <-> '~/Projects'
const show = (p) => (p === HOME ? '~' : p.startsWith(HOME + '/') ? '~' + p.slice(HOME.length) : p);
const base = (p) => (p === HOME ? '~' : p === '/' ? '/' : p.split('/').pop());

function resolve(cwd, input) {
  let p = input.trim() || '~';
  if (p === '~' || p.startsWith('~/')) p = HOME + p.slice(1);
  if (!p.startsWith('/')) p = `${cwd}/${p}`;
  const out = [];
  for (const seg of p.split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') out.pop();
    else out.push(seg);
  }
  return '/' + out.join('/');
}

function lookup(fs, abs) {
  // The filesystem root is /Users/ramadani; everything above it is empty.
  if (abs === '/' || abs === '/Users') return dir({});
  if (abs === HOME) return fs;
  if (!abs.startsWith(HOME + '/')) return null;
  let node = fs;
  for (const seg of abs.slice(HOME.length + 1).split('/')) {
    node = node?.type === 'dir' ? node.children[seg] : null;
    if (!node) return null;
  }
  return node;
}

export default function Terminal() {
  const { t, lang, toggleLang, toggleTheme } = usePrefs();
  const s = useShell();
  const router = useRouter();
  const tt = t.shell.terminal;
  const fs = useMemo(() => buildFs(t, lang), [t, lang]);
  const [cwd, setCwd] = useState(HOME);
  const prevDir = useRef(HOME);
  const [lines, setLines] = useState(() => {
    const d = new Date().toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).replace(',', '');
    return [{ kind: 'out', text: `Last login: ${d} on ttys001` }, { kind: 'out', text: tt.welcome }];
  });
  const [value, setValue] = useState('');
  const [history, setHistory] = useState([]);
  const [cursor, setCursor] = useState(-1);
  const inputRef = useRef(null);
  const endRef = useRef(null);
  const prompt = `${USER}@${HOST} ${base(cwd)} %`;

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [lines]);

  const goTo = (href, app) => {
    if (s.routeApp === app) s.restoreMain();
    router.push(href);
  };

  const run = (raw) => {
    const input = raw.trim();
    const parts = input.split(/\s+/);
    const cmd = (parts[0] ?? '').toLowerCase();
    const args = parts.slice(1);
    const flags = args.filter((a) => a.startsWith('-'));
    const operands = args.filter((a) => !a.startsWith('-'));
    const arg = operands.join(' ');
    const out = [];
    const say = (text, kind = 'out') => out.push({ kind, text });
    const err = (text) => say(text, 'err');

    const openApp = (name) => {
      const app = APPS[name.toLowerCase().replace(/\.app$/, '')];
      if (!app) return false;
      s.openApp(app);
      return true;
    };

    switch (cmd) {
      case '':
        break;
      case 'help':
        tt.help.forEach(([c, d]) => say(`${c.padEnd(18)}${d}`));
        break;
      case 'pwd':
        say(cwd);
        break;
      case 'whoami':
        say(USER);
        break;
      case 'date':
        say(new Date().toString().replace(/ GMT.*\(/, ' (').replace(/\)$/, ')'));
        break;
      case 'echo':
        say(args.join(' ').replace(/^(["'])(.*)\1$/, '$2'));
        break;
      case 'history':
        history.concat(input).forEach((h, i) => say(`${String(i + 1).padStart(4)}  ${h}`));
        break;
      case 'clear':
        setLines([]);
        return;
      case 'exit':
        say('logout');
        setLines((cur) => [...cur, { kind: 'in', text: input, cwd: prompt }, ...out]);
        setTimeout(() => s.closeApp('terminal'), 350);
        return;
      case 'cd': {
        const target = operands[0] === '-' ? prevDir.current : resolve(cwd, operands[0] ?? '~');
        const node = lookup(fs, target);
        if (!node) err(`cd: no such file or directory: ${operands[0]}`);
        else if (node.type !== 'dir') err(`cd: not a directory: ${operands[0]}`);
        else {
          if (operands[0] === '-') say(show(target));
          prevDir.current = cwd;
          setCwd(target);
        }
        break;
      }
      case 'ls': {
        const target = resolve(cwd, operands[0] ?? '.');
        const node = lookup(fs, target);
        if (!node) {
          err(`ls: ${operands[0]}: No such file or directory`);
          break;
        }
        if (node.type === 'file') {
          say(operands[0]);
          break;
        }
        const names = Object.keys(node.children).sort((a, b) => a.localeCompare(b, 'en'));
        const long = flags.some((f) => f.includes('l'));
        const withDot = flags.some((f) => f.includes('a'));
        if (long) {
          say(`total ${names.length + (withDot ? 2 : 0)}`);
          if (withDot) ['.', '..'].forEach((n) => say(`drwxr-xr-x  ${USER}  staff  Dec 13  ${n}`));
          names.forEach((n) => say(`${node.children[n].type === 'dir' ? 'drwxr-xr-x' : '-rw-r--r--'}  ${USER}  staff  Dec 13  ${n}${node.children[n].type === 'dir' ? '/' : ''}`));
        } else {
          say([...(withDot ? ['.', '..'] : []), ...names.map((n) => (node.children[n].type === 'dir' ? n + '/' : n))].join('   ') || '');
        }
        break;
      }
      case 'cat': {
        if (!operands[0]) {
          err('usage: cat file');
          break;
        }
        const node = lookup(fs, resolve(cwd, operands[0]));
        if (!node) err(`cat: ${operands[0]}: No such file or directory`);
        else if (node.type === 'dir') err(`cat: ${operands[0]}: Is a directory`);
        else if (node.app) {
          say(fmt(tt.opening, { name: t.apps.cv }));
          s.openApp(node.app);
        } else say(node.text);
        break;
      }
      case 'open': {
        // open -a Notes | open Notes | open CV.pdf | open Projects | open plantoguard | open https://...
        const aIdx = args.indexOf('-a');
        const name = (aIdx >= 0 ? args.slice(aIdx + 1).join(' ') : arg).trim();
        if (!name) {
          err(fmt(tt.usageOpen, { example: projects[0].slug }));
          break;
        }
        if (/^https?:\/\//.test(name)) {
          window.open(name, '_blank', 'noopener');
          say(fmt(tt.opening, { name }));
          break;
        }
        const low = name.toLowerCase();
        if (openApp(low)) {
          say(fmt(tt.opening, { name }));
          break;
        }
        const page = PAGES[low.replace(/^\//, '').replace(/^~\//, '')] ?? null;
        if (page) {
          say(fmt(tt.opening, { name: t.apps[low] ?? name }));
          goTo(page, low);
          break;
        }
        const node = lookup(fs, resolve(cwd, name));
        if (node?.app) {
          say(fmt(tt.opening, { name }));
          s.openApp(node.app);
          break;
        }
        const hit = projects.find((p) => p.slug === low || p.slug.startsWith(low) || p.title.toLowerCase().includes(low));
        if (!hit) {
          err(`The file ${name} does not exist.`);
          break;
        }
        say(fmt(tt.opening, { name: hit.title }));
        goTo(`/projects/${hit.slug}`, 'projects');
        break;
      }
      case 'mkdir':
      case 'touch':
      case 'rm':
      case 'mv':
      case 'cp':
        err(`${cmd}: ${tt.readOnly}`);
        break;
      case 'about':
        say(`${site.name} · ${t.home.roles}`);
        say(t.home.intro);
        break;
      case 'projects':
        projects.forEach((p) => say(`${p.slug.padEnd(16)}${p.title} · ${p.team ? t.projects.team : t.projects.solo}`));
        break;
      case 'experience':
        t.experience.items.forEach((x) => say(`${x.role} · ${x.org} (${x.period})`));
        break;
      case 'skills':
        Object.entries(skills).forEach(([group, items]) => say(`${t.about.skillGroups[group]}: ${items.map((i) => i.name).join(', ')}`));
        break;
      case 'contact':
        say(`email     ${site.email}`);
        say(`linkedin  ${site.social.linkedin.url}`);
        say(`github    ${site.social.github.url}`);
        break;
      case 'email':
        navigator.clipboard
          .writeText(site.email)
          .then(() => setLines((cur) => [...cur, { kind: 'out', text: fmt(tt.copied, { email: site.email }) }]))
          .catch(() => setLines((cur) => [...cur, { kind: 'err', text: fmt(tt.copyFailed, { email: site.email }) }]));
        break;
      case 'cv':
        say(fmt(tt.opening, { name: t.apps.cv }));
        s.openApp('preview');
        break;
      case 'goto': {
        const key = arg.replace(/^\//, '') || 'home';
        if (!PAGES[key]) {
          err(tt.usageGoto);
          break;
        }
        say(fmt(tt.opening, { name: t.apps[key] ?? key }));
        goTo(PAGES[key], key);
        break;
      }
      case 'lang':
        say(tt.switchingLang);
        toggleLang();
        break;
      case 'theme':
        say(tt.switchingTheme);
        toggleTheme();
        break;
      case 'settings':
        say(tt.openingSettings);
        s.openApp('settings');
        break;
      default:
        err(`zsh: command not found: ${parts[0]}`);
    }
    setLines((cur) => [...cur, { kind: 'in', text: input, cwd: prompt }, ...out]);
  };

  // Tab: complete a command (first word) or a path (later words).
  const complete = () => {
    const m = value.match(/^(\S*\s+)?(\S*)$/);
    if (!m) return;
    const head = m[1] ?? '';
    const word = m[2];
    let pool;
    if (!head) pool = COMMANDS;
    else {
      const slash = word.lastIndexOf('/');
      const folder = resolve(cwd, slash >= 0 ? word.slice(0, slash + 1) || '/' : '.');
      const node = lookup(fs, folder);
      pool = node?.type === 'dir' ? Object.entries(node.children).map(([n, v]) => (slash >= 0 ? word.slice(0, slash + 1) : '') + n + (v.type === 'dir' ? '/' : '')) : [];
    }
    const hits = pool.filter((c) => c.toLowerCase().startsWith(word.toLowerCase()));
    if (hits.length === 1) setValue(head + hits[0] + (hits[0].endsWith('/') ? '' : ' '));
    else if (hits.length > 1) {
      setLines((cur) => [...cur, { kind: 'in', text: value, cwd: prompt }, { kind: 'out', text: hits.join('   ') }]);
      let pre = hits[0];
      for (const h of hits) while (!h.toLowerCase().startsWith(pre.toLowerCase())) pre = pre.slice(0, -1);
      if (pre.length > word.length) setValue(head + pre);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      run(value);
      if (value.trim()) setHistory((h) => [...h, value.trim()]);
      setValue('');
      setCursor(-1);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      complete();
    } else if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault();
      const i = cursor === -1 ? history.length - 1 : Math.max(0, cursor - 1);
      setCursor(i);
      setValue(history[i]);
    } else if (e.key === 'ArrowDown' && cursor !== -1) {
      e.preventDefault();
      const i = cursor + 1;
      if (i >= history.length) {
        setCursor(-1);
        setValue('');
      } else {
        setCursor(i);
        setValue(history[i]);
      }
    } else if (e.ctrlKey && e.key === 'l') {
      e.preventDefault();
      setLines([]);
    } else if (e.ctrlKey && e.key === 'c') {
      e.preventDefault();
      setLines((cur) => [...cur, { kind: 'in', text: `${value}^C`, cwd: prompt }]);
      setValue('');
    } else if (e.ctrlKey && e.key === 'u') {
      e.preventDefault();
      setValue('');
    }
  };

  return (
    // Clicking anywhere in the terminal puts the caret back in the prompt
    // (unless the visitor is selecting text to copy).
    <div className="term" onClick={() => window.getSelection()?.isCollapsed && inputRef.current?.focus()} lang={lang}>
      <div className="term__log" role="log" aria-live="polite">
        {lines.map((l, i) => (
          <p key={i} className={`term__line term__line--${l.kind}`}>
            {l.kind === 'in' && <span className="term__prompt">{l.cwd} </span>}
            {l.text}
          </p>
        ))}
      </div>
      <div className="term__input-row" ref={endRef}>
        <label htmlFor="term-input" className="term__prompt">
          {prompt}
          <span className="visually-hidden"> {tt.label}</span>
        </label>
        <input
          id="term-input"
          ref={inputRef}
          className="term__input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
        />
      </div>
    </div>
  );
}
