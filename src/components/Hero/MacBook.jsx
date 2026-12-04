import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Briefcase, Clock, Layers, Mail, MessageCircle, Rocket, Sparkles, Terminal } from 'lucide-react';
import { HELLO_PATH } from './HelloPath.js';
import { withBase } from '../../utils/paths.js';

const ICONS = { ship: Rocket, build: Layers, now: Clock, work: Briefcase, term: Terminal, aurora: Sparkles };

/* The site mark, inlined so the lid can wear it without a second request. */
const LOGO_PATH =
  'M826.5 704.3C821.2 705.5 813.7 699.0 809.1 696.4C793.8 688.0 778.5 679.7 763.1 671.4C747.9 663.2 732.6 655.2 717.5 647C700 637.5 683.3 628.5 668.3 615.1C648.1 597.0 635.2 573.1 621.4 550.1C615.6 540.3 609.4 530.6 603.8 520.7C591.0 498.0 577.4 475.8 564.1 453.4C561.1 448.3 554.6 433.0 548.5 432.7C540.9 432.3 534.5 448.7 531.0 454.4C516.5 478.1 503 502.4 488.9 526.4C471.0 556.9 454.7 590.6 429.0 615.5C402.8 640.9 364.6 655.2 332.5 672.0C317.2 680.1 301.9 688.0 286.7 696.2C282.2 698.6 273.2 705.1 268.5 704.5C266.4 700.6 269 698.0 271.0 694.5C274.3 688.7 277.4 682.8 280.4 676.9C294.6 649.7 309.4 622.7 324.4 595.9C374.1 506.9 422.9 417.3 472.9 328.4C480.1 315.6 487.4 302.8 494.4 289.9C498.6 282.3 502.2 273.8 507.2 266.7C515.8 254.4 530.6 246.1 545.6 245.4C584.0 243.8 595.1 280.5 610.6 307.9C638.5 357.1 666.5 406.3 693.6 455.9C704.8 476.3 716.6 496.5 727.4 517.1C738.1 537.2 749.5 557.0 760.5 577C775.2 603.7 789.4 630.7 804.0 657.5C810.2 668.7 816.2 680.0 822.3 691.2C824.5 695.2 828.9 699.9 826.5 704.3ZM865.5 805.8C859.9 804.9 846.4 792.6 840.8 788.7C824.0 776.7 806.4 766.0 788.2 756.3C735.8 728.0 677.5 710.1 618.5 702.1C522.8 689.2 422.3 702.8 334.2 742.6C308.8 754.1 284.2 767.9 261.2 783.7C254.0 788.7 246.7 793.9 239.7 799.2C236.5 801.6 233.4 804.9 229.5 805.9C228.2 801.9 230.4 798.2 231.7 794.3C235.2 784.5 240.1 774.9 245.7 766.2C269.9 729.1 309.4 704.3 349.3 686.8C479 630.0 634.7 629.8 761.7 694.8C796.4 712.5 831.4 735.7 851.4 770.1C856.0 777.9 860.0 785.9 863.1 794.4C864.5 798.2 866.5 801.8 865.5 805.8Z';

function BrandMark({ className }) {
  return (
    <svg viewBox="0 0 1095 1095" className={className} aria-hidden="true" focusable="false">
      <path
        d={LOGO_PATH}
        transform="matrix(1.2 0 0 1.2 -86 -134.7)"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}

const timeNow = () =>
  new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true });

/* bumped so a '0' written by an older build cannot leave the lid shut */

/* A real keycap layout: every key is its own button, and the widths add up per
 * row so the block keeps the staggered look of an actual MacBook keyboard. */
const cap = (label, value = label.toLowerCase(), w = 1) => ({ label, value, w });
const plain = (label, w = 1) => ({ label, value: null, w });
const letter = (c) => cap(c.toUpperCase(), c);

const KEY_ROWS = [
  {
    h: 0.62,
    keys: [
      plain('esc', 1.2),
      ...Array.from({ length: 12 }, (_, i) => plain(`F${i + 1}`)),
      { label: 'power', value: 'power', w: 1.2 },
    ],
  },
  {
    keys: [
      cap('`'),
      ...'1234567890'.split('').map((c) => cap(c, c)),
      cap('-'),
      cap('='),
      { label: 'delete', value: 'back', w: 1.4 },
    ],
  },
  {
    keys: [
      { label: 'tab', value: 'tab', w: 1.4 },
      ...'qwertyuiop'.split('').map(letter),
      cap('['),
      cap(']'),
      cap('\\'),
    ],
  },
  {
    keys: [
      { label: 'caps', value: 'caps', w: 1.7, led: true },
      ...'asdfghjkl'.split('').map(letter),
      cap(';'),
      cap("'"),
      { label: 'return', value: 'enter', w: 1.7 },
    ],
  },
  {
    keys: [
      plain('shift', 2.2),
      ...'zxcvbnm'.split('').map(letter),
      cap(','),
      cap('.'),
      cap('/'),
      plain('shift', 2.2),
    ],
  },
  {
    keys: [
      plain('fn'),
      plain('ctrl'),
      plain('alt'),
      plain('cmd', 1.2),
      { label: 'space', value: ' ', w: 4.8 },
      plain('cmd', 1.2),
      plain('alt'),
      {
        /* the inverted-T arrow cluster, which is two half-height rows */
        w: 3,
        cluster: [
          [null, { label: '↑', value: 'up' }, null],
          [plain('←', 1), { label: '↓', value: 'down' }, plain('→', 1)],
        ],
      },
    ],
  },
];

function Keycap({ k, lit, pressed, onPress }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      className={`hero-laptop-key${k.label.length > 1 ? ' is-word' : ''}${pressed ? ' is-pressed' : ''}`}
      style={{ '--key-w': k.w ?? 1 }}
      onPointerDown={() => {
        onPress(k.value);
      }}
      aria-label={k.label}
    >
      <span>{k.label === 'space' ? '' : k.label}</span>
      {k.led ? <i className={`hero-laptop-led${lit ? ' is-on' : ''}`} /> : null}
    </button>
  );
}

function WindowBar({ title, count, onClose, onNext, onZoom, onLidClose }) {
  return (
    <div className="hero-window-bar" onClick={onLidClose} title="Close laptop lid">
      <span className="hero-window-lights">
        <button type="button" className="is-close" aria-label="Close the window" title="Close" onClick={(e) => { e.stopPropagation(); onClose(); }}>
          <i />
        </button>
        <button type="button" className="is-next" aria-label="Next window" title="Next" onClick={(e) => { e.stopPropagation(); onNext(); }}>
          <i />
        </button>
        <button type="button" className="is-zoom" aria-label="Zoom the window" title="Zoom" onClick={(e) => { e.stopPropagation(); onZoom(); }}>
          <i />
        </button>
      </span>
      <span className="hero-window-title">{title}</span>
      <span aria-hidden="true" className="hero-window-count">{count}</span>
    </div>
  );
}

/**
 * The hero's MacBook, built the way the reference device is built: a shell
 * with the UI laid inside it, measured in container units (cqw) instead of
 * photo pixels, so the machine keeps its proportions from a narrow phone up
 * to the hero column.
 *
 * It opens and shuts: the lid folds down onto the deck, its aluminium back
 * (with the site mark on it) becomes the top face, and clicking that lid or
 * the menu/window bar closes it. The screen runs three data windows plus
 * a terminal, the window lights close/step/zoom, and the dock switches apps.
 * The keycaps are real buttons: they type into that terminal, return runs the
 * command, the arrows walk the history, caps lock really locks.
 */
export default function MacBook({
  available,
  reply,
  nowText,
  nowSub,
  nowProjectId,
  onProject,
  projects = [],
}) {
  const frames = useMemo(
    () => [
      {
        key: 'ship',
        label: 'Ship',
        file: 'ship.md',
        title: 'Ship.',
        rows: [
          { label: 'Focus', value: 'Full-stack web' },
          { label: 'Stack', value: 'React · TS' },
          {
            label: 'Status',
            value: available ? 'Open' : 'Booked',
            accent: available,
          },
        ],
      },
      {
        key: 'build',
        label: 'Build',
        file: 'stack.md',
        title: 'Build.',
        rows: [
          { label: 'Web', value: 'React · Tailwind' },
          { label: 'Data', value: 'Supabase' },
          { label: 'Games', value: 'Unity · C#' },
        ],
      },
      {
        key: 'now',
        label: 'Now',
        file: 'now.md',
        title: 'Now.',
        rows: [
          nowProjectId != null && onProject
            ? { label: 'Project', value: nowText, action: () => onProject({ id: nowProjectId }) }
            : { label: 'Project', value: nowText },
          { label: 'Kind', value: nowSub || 'In progress' },
          { label: 'Replies', value: reply },
        ],
      },
      {
        key: 'work',
        label: 'Work',
        file: 'work.md',
        title: 'Work.',
        list: projects.slice(0, 3).map((p) => ({
          id: p.id,
          title: p.title || 'Project',
          kind: (p.techStack && p.techStack[0]) || 'build',
        })),
      },
    ],
    [available, reply, nowText, nowSub, nowProjectId, onProject, projects]
  );

  // Touch devices have no hover to "wake" the machine; a long intro just
  // reads as a black, dead screen, so they open on the finished desktop.
  // matchMedia('(hover:none)') alone misses some iOS Safari versions, so also
  // fall back to touch capability.
  const touchDevice =
    typeof window !== 'undefined' &&
    (window.matchMedia('(hover: none)').matches ||
      'ontouchstart' in window ||
      (navigator.maxTouchPoints || 0) > 0);
  const fastIntro = touchDevice;
  const [view, setView] = useState('desktop');
  const [open, setOpen] = useState(fastIntro);

  const [win, setWin] = useState('open');
  const [zoom, setZoom] = useState(false);
  const [caps, setCaps] = useState(false);
  const [pressedKey, setPressedKey] = useState(null);
  const [cmd, setCmd] = useState('');
  const [log, setLog] = useState([{ tone: 'dim', text: 'type "help", then return' }]);
  const [history, setHistory] = useState([]);
  const [histAt, setHistAt] = useState(-1);
  const [clock, setClock] = useState(timeNow);
  const bootedAt = useRef(Date.now());
  const [chatLog, setChatLog] = useState([
    { role: 'bot', text: "Hey, I'm Aurora — Aayush's portfolio assistant. Ask me about his work, stack, or availability." },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [typing, setTyping] = useState(false);
  const chatRef = useRef(null);
  const chatBodyRef = useRef(null);
  /* the desktop introduces itself in order: bare wallpaper, the drawn hello
   * settling down, the welcome typed once and kept, then facts on a second
   * line that keeps typing and erasing itself */
  const WELCOME = "Welcome to Aayush's Portfolio";
  const [stage, setStage] = useState('wallpaper');
  const [welcomeText, setWelcomeText] = useState('');
  const [factsText, setFactsText] = useState('');
  const [chromeShown, setChromeShown] = useState(false);
  const [appGrid, setAppGrid] = useState(false);
  /* one fact at a time: type it, hold, erase, then the next */
  const phrases = useMemo(
    () => [
      'Full-stack developer in Jhapa, Nepal',
      'React · TypeScript · Tailwind',
      'Games with Unity and C#',
      available ? 'Open for freelance work' : 'Fully booked right now',
      `Usually replies in ${reply}`,
    ],
    [available, reply]
  );
  const phrasesRef = useRef(phrases);
  phrasesRef.current = phrases;
  /* The curtain tells us when the page is actually on screen, so the drawn
   * hello is never wasted behind the loader. */
  const [booted, setBooted] = useState(
    () => typeof document !== 'undefined' && document.documentElement.dataset.entered === '1'
  );
  useEffect(() => {
    if (booted) return undefined;
    const onEntered = () => setBooted(true);
    window.addEventListener('an:entered', onEntered);
    /* a route swap or a cached boot can skip the event; never stall for it */
    const fallback = setTimeout(() => setBooted(true), 8000);
    return () => {
      window.removeEventListener('an:entered', onEntered);
      clearTimeout(fallback);
    };
  }, [booted]);
  useEffect(() => {
    if (!booted || stage !== 'wallpaper') return undefined;
    const t = setTimeout(() => setStage('hello'), fastIntro ? 150 : 900);
    return () => clearTimeout(t);
  }, [booted, stage, fastIntro]);
  useEffect(() => {
    if (stage !== 'hello') return undefined;
    /* the draw takes 2.2s; lift as it lands instead of leaving a dead beat.
     * Never speed this up on touch — the reveal is the hero, not decoration. */
    const t = setTimeout(() => setStage('welcome'), 2600);
    return () => clearTimeout(t);
  }, [stage]);
  useEffect(() => {
    const el = laptopRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting;
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* The greeting loop, and the one moment the desktop chrome appears: as the
   * first line lands. Nothing is opened for the visitor — the screen stays on
   * the wallpaper and the text keeps cycling until they pick an app. */
  useEffect(() => {
    if (stage !== 'welcome') return undefined;
    let alive = true;
    let timer = 0;
    let index = 0;
    let i = 0;
    let chars = 0;
    let phase = 'welcome';

    const step = () => {
      if (!alive) return;
      if (document.hidden || !visibleRef.current) {
        timer = window.setTimeout(step, 500);
        return;
      }
      /* beat one: the welcome, typed once and then left alone */
      if (phase === 'welcome') {
        i += 1;
        setWelcomeText(WELCOME.slice(0, i));
        if (i >= WELCOME.length) {
          setChromeShown(true);
          phase = 'type';
          timer = window.setTimeout(step, 900);
          return;
        }
        timer = window.setTimeout(step, fastIntro ? 22 : 38);
        return;
      }
      /* beat two: facts on the line below, typed, held, erased, replaced */
      const list = phrasesRef.current;
      const phrase = list[index % list.length];
      if (phase === 'type') {
        chars += 1;
        setFactsText(phrase.slice(0, chars));
        if (chars >= phrase.length) {
          phase = 'hold';
          timer = window.setTimeout(step, fastIntro ? 1200 : 2000);
          return;
        }
        timer = window.setTimeout(step, fastIntro ? 24 : 42 + Math.random() * 32);
        return;
      }
      if (phase === 'hold') {
        phase = 'erase';
        timer = window.setTimeout(step, fastIntro ? 200 : 380);
        return;
      }
      chars -= 1;
      setFactsText(phrase.slice(0, Math.max(0, chars)));
      if (chars <= 0) {
        index += 1;
        phase = 'type';
        timer = window.setTimeout(step, 360);
        return;
      }
      timer = window.setTimeout(step, fastIntro ? 14 : 24);
    };

    /* the hello needs a beat to settle before the welcome arrives under it */
    timer = window.setTimeout(step, fastIntro ? 150 : 950);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [stage, fastIntro]);
  /* pointer is over the machine, and the display's own pointer is showing */
  const [engaged, setEngaged] = useState(false);
  const laptopRef = useRef(null);
  const visibleRef = useRef(true);
  const pressRef = useRef(null);

  // On touch there is no reason to shut the lid: a stray tap on the menubar
  // or window bar used to drop the aluminium back over the display.
  const closeLid = () => {
    if (!fastIntro) setOpen(false);
  };
  const frame = frames.find((f) => f.key === view) || frames[0];
  const frameIndex = Math.max(0, frames.findIndex((f) => f.key === view));
  const dock = useMemo(
    () => [
      { key: 'aurora', label: 'Aurora', Icon: Sparkles, hint: '1' },
      { key: 'term', label: 'Term', Icon: Terminal, hint: '2' },
    ],
    []
  );

  /* the lid opens shortly after the hero lands — never remember a closed lid,
   * otherwise the screen looks dead on the next visit */
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setOpen(true);
      return undefined;
    }
    const t = setTimeout(() => setOpen(true), 450);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setClock(timeNow()), 20_000);
    return () => clearInterval(id);
  }, []);

  const run = (raw) => {
    const text = raw.trim();
    const next = [...log];
    const push = (t, tone = 'out') => next.push({ text: t, tone });
    const parts = text.toLowerCase().split(/\s+/);
    const aliases = { ll: 'ls', cls: 'clear', h: 'help', q: 'exit' };
    if (parts[0] && aliases[parts[0]]) parts[0] = aliases[parts[0]];
    const [name, ...args] = parts;
    push(text, 'cmd');

    if (!name) {
      push('type "help" and press return', 'dim');
    } else if (name === 'help') {
      push('ls       files in this folder', 'dim');
      push('cat      read a file', 'dim');
      push('head     first lines', 'dim');
      push('tree     directory tree', 'dim');
      push('grep     search a file', 'dim');
      push('touch    create (refused)', 'dim');
      push('mkdir    mkdir (refused)', 'dim');
      push('tail     last lines', 'dim');
      push('whoami   who is this', 'dim');
      push('hostname this machine', 'dim');
      push('env      environment vars', 'dim');
      push('top      running processes', 'dim');
      push('df       disk free', 'dim');
      push('greet    say hello', 'dim');
      push('banner   ascii art', 'dim');
      push('fortune  a small truth', 'dim');
      push('ping     check a host', 'dim');
      push('weather  local forecast', 'dim');
      push('sl       steam locomotive', 'dim');
      push('version  build info', 'dim');
      push('cal      this month', 'dim');
      push('now      what is happening', 'dim');
      push('stack    tools and languages', 'dim');
      push('projects list recent work', 'dim');
      push('open     open ship / build / now / work', 'dim');
      push('date     current date and time', 'dim');
      push('echo     print text', 'dim');
      push('shout    shout text', 'dim');
      push('pwd      working directory', 'dim');
      push('history  previous commands', 'dim');
      push('uptime   how long this session', 'dim');
      push('neofetch system summary', 'dim');
      push('theme     dark / light mode', 'dim');
      push('clear    wipe the screen', 'dim');
      push('reset    restore defaults', 'dim');
      push('man      help for a command', 'dim');
      push('tab      complete a command', 'dim');
    } else if (name === 'tree') {
      push('.', 'dim');
      push('├── ship.md', 'dim');
      push('├── stack.md', 'dim');
      push('└── now.md', 'dim');
    } else if (name === 'grep') {
      const needle = args[0];
      const file = args[1];
      const content = {
        'ship.md': ['Focus: Full-stack web', 'Stack: React · TS', `Status: ${available ? 'Open' : 'Booked'}`],
        'stack.md': ['Web: React · Tailwind', 'Data: Supabase', 'Games: Unity · C#'],
        'now.md': [nowText, nowSub || 'in progress'],
      }[file];
      if (!needle || !content) {
        push('grep <pattern> <file>', 'dim');
      } else {
        const hits = content.filter((l) => l.toLowerCase().includes(needle.toLowerCase()));
        if (!hits.length) push('no matches', 'dim');
        else hits.forEach((h) => push(`${file}: ${h}`));
      }
    } else if (name === 'ls') {
      if (args.includes('-l') || args.includes('-la')) {
        push('total 12', 'dim');
        push('-rw-r--r--  1 aayush  staff  128  ship.md');
        push('-rw-r--r--  1 aayush  staff   96  stack.md');
        push('-rw-r--r--  1 aayush  staff  112  now.md');
      } else {
        push('ship.md    stack.md    now.md');
      }
    } else if (name === 'cat' || name === 'head' || name === 'tail') {
      const file = args[0];
      const lines =
        file === 'ship.md'
          ? ['Focus: Full-stack web', 'Stack: React · TS', `Status: ${available ? 'Open' : 'Booked'}`]
          : file === 'stack.md'
          ? ['Web: React · Tailwind', 'Data: Supabase', 'Games: Unity · C#']
          : file === 'now.md'
          ? [nowText, nowSub || 'in progress', available ? `open for work · replies in ${reply}` : 'fully booked right now']
          : null;
      if (!lines) {
        push('cat: no such file', 'dim');
      } else {
        const out = name === 'head' ? lines.slice(0, 2) : name === 'tail' ? lines.slice(-2) : lines;
        out.forEach((l) => {
          if (l === nowText) push(l, 'accent');
          else if (l.startsWith('open for work') || l.startsWith('fully booked')) push(l, available ? 'accent' : 'dim');
          else if (l === (nowSub || 'in progress')) push(l, 'dim');
          else push(l);
        });
      }
    } else if (name === 'whoami') {
      push('aayush neupane · dev · jhapa, np');
    } else if (name === 'hostname') {
      push('aayushnp.com');
    } else if (name === 'env') {
      push('USER=aayush', 'dim');
      push('SHELL=/bin/zsh', 'dim');
      push('LANG=en_US.UTF-8', 'dim');
      push('TERM=xterm-256color', 'dim');
      push('PWD=/Users/aayush/portfolio', 'dim');
    } else if (name === 'top') {
      push('PID   COMMAND        CPU  MEM', 'dim');
      push('1     WindowServer   4.2  3.1', 'dim');
      push('42    zsh            0.1  0.4', 'dim');
      push('108   node (vite)    2.8  6.2', 'dim');
      push('203   portfolio      1.1  2.0', 'dim');
    } else if (name === 'df') {
      push('Filesystem   Size  Used  Avail  Use%', 'dim');
      push('/dev/disk1s1  500G  120G  380G   24%', 'dim');
    } else if (name === 'greet') {
      const h = new Date().getHours();
      const g = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
      push(`${g}, visitor.`, 'accent');
      push('welcome to the dev console.', 'dim');
    } else if (name === 'banner') {
      push('   _   _                  _     ', 'accent');
      push('  /_\\ | |__   __ _ _   _| |__  ', 'accent');
      push(' //_\\\\| \'_ \\ / _` | | | | \'_ \\ ', 'accent');
      push('/  _  \\ | | | (_| | |_| | |_) |', 'accent');
      push('\\_/ \\_/_| |_|\\__,_|\\__,_|_.__/ ', 'accent');
      push('aayush neupane · dev · jhapa', 'dim');
    } else if (name === 'version') {
      push('portfolio 1.0.0', 'accent');
      push('built with react + vite', 'dim');
    } else if (name === 'cal') {
      const d = new Date();
      const y = d.getFullYear();
      const m = d.getMonth();
      const first = new Date(y, m, 1).getDay();
      const days = new Date(y, m + 1, 0).getDate();
      push(d.toLocaleString(undefined, { month: 'long', year: 'numeric' }), 'accent');
      push('Su Mo Tu We Th Fr Sa', 'dim');
      let row = '   '.repeat(first);
      for (let day = 1; day <= days; day++) {
        row += String(day).padStart(2, ' ') + ' ';
        if ((first + day) % 7 === 0 || day === days) {
          push(row);
          row = '';
        }
      }
    } else if (name === 'now') {
      push(nowText, 'accent');
      push(nowSub || 'in progress', 'dim');
      push(
        available ? `open for work · replies in ${reply}` : 'fully booked right now',
        available ? 'accent' : 'dim'
      );
    } else if (name === 'stack') {
      push('react · typescript · tailwind');
      push('supabase · node · unity · c#');
    } else if (name === 'open') {
      const target = args[0];
      if (!target) {
        push('ship · build · now · work', 'dim');
        if (projects.length) push('or: open <project name>', 'dim');
      } else if (frames.some((f) => f.key === target)) {
        setView(target);
        push(`opening ${target}.md`, 'dim');
      } else {
        const proj = projects.find((p) =>
          (p.title || '').toLowerCase().includes(target.toLowerCase())
        );
        if (proj) {
          onProject?.({ id: proj.id });
          push(`opening ${proj.title}`, 'accent');
        } else {
          push('open ship | build | now | work | <project>', 'dim');
        }
      }
    } else if (name === 'projects') {
      if (!projects.length) {
        push('no projects yet', 'dim');
      } else {
        projects.slice(0, 5).forEach((p) => {
          push(`${p.title || 'Project'} · ${(p.techStack && p.techStack[0]) || 'build'}`);
        });
      }
    } else if (name === 'date') {
      push(new Date().toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'long' }));
    } else if (name === 'echo') {
      push(args.join(' '));
    } else if (name === 'shout') {
      push(args.join(' ').toUpperCase(), 'accent');
    } else if (name === 'pwd') {
      push('/Users/aayush/portfolio');
    } else if (name === 'history') {
      if (args[0] === '-c') {
        setHistory([]);
        push('history cleared', 'dim');
      } else if (!history.length) {
        push('no history yet', 'dim');
      } else {
        history.forEach((h, i) => push(`${String(i + 1).padStart(2, ' ')}  ${h}`));
      }
    } else if (name === 'uptime') {
      const s = Math.round((Date.now() - bootedAt.current) / 1000);
      push(`up ${Math.floor(s / 60)}m ${s % 60}s · 1 user`);
    } else if (name === 'neofetch') {
      push('       .--.        aayush@portfolio', 'accent');
      push('      |o_o |       ---------------', 'dim');
      push('      |:_/ |       OS: macOS (web)');
      push('     //   \\ \\      Host: hero section');
      push('    (|     | )     Shell: zsh 5.9');
      push('   /\'\\_   _/`\\    Theme: ' + (document.documentElement.classList.contains('dark') ? 'dark' : 'light'));
      push('   \\___)=(___/     Projects: ' + projects.length);
    } else if (name === 'theme') {
      const arg = args[0];
      const isDark = document.documentElement.classList.contains('dark');
      if (!arg) {
        push(isDark ? 'dark' : 'light');
      } else if (arg === 'dark' && !isDark) {
        document.querySelector('button[aria-label*="Switch to dark"]')?.click();
        push('switched to dark', 'accent');
      } else if (arg === 'light' && isDark) {
        document.querySelector('button[aria-label*="Switch to light"]')?.click();
        push('switched to light', 'accent');
      } else {
        push('theme dark | light', 'dim');
      }
    } else if (name === 'sudo') {
      push('nice try.');
    } else if (name === 'su') {
      push('su: permission denied', 'dim');
    } else if (name === 'weather') {
      push('Jhapa, NP: 28°C, partly cloudy', 'accent');
      push('humidity 62% · wind 8 km/h', 'dim');
    } else if (name === 'ping') {
      const host = args[0] || 'aayushnp.com';
      push(`PING ${host}: 56 data bytes`, 'dim');
      push(`64 bytes from ${host}: time=12.4 ms`, 'dim');
      push(`64 bytes from ${host}: time=11.8 ms`, 'dim');
      push(`--- ${host} ping statistics ---`, 'dim');
      push('2 packets transmitted, 2 received, 0% loss', 'accent');
    } else if (name === 'sl') {
      push('      ====        ________                ', 'dim');
      push('  _D_|  |_______/        \\__I_I_____===__|', 'dim');
      push('   |(_)---  |   H\\________/ |   |        ', 'dim');
      push('   /     |  |   H  |  |     |   |      ', 'dim');
      push('  |      |  |   H  |__|     |___|      ', 'dim');
      push('  | ________|___H__/__|_____/___|______ ', 'dim');
      push('  |/ |   |-----------I--------------I_I ', 'dim');
      push('    |___/                            ', 'dim');
      push('choo choo!', 'accent');
    } else if (name === 'fortune') {
      const quotes = [
        'ship small, ship often.',
        'the best code is no code.',
        'make it work, then make it right.',
        'simplicity is the ultimate sophistication.',
        'done is better than perfect.',
      ];
      push(quotes[Math.floor(Math.random() * quotes.length)], 'accent');
    } else if (name === 'touch') {
      if (!args[0]) push('touch: missing file operand', 'dim');
      else push(`touch: cannot touch '${args[0]}': read-only filesystem`, 'dim');
    } else if (name === 'mkdir') {
      push('mkdir: cannot create directory: read-only filesystem', 'dim');
    } else if (name === 'rm') {
      push('rm: permission denied (and a good thing too)', 'dim');
    } else if (name === 'exit') {
      push('closing the lid…', 'dim');
      closeLid();
    } else if (name === 'man') {
      const topic = args[0];
      const docs = {
        ls: 'ls — list files in this folder',
        cat: 'cat <file> — read a file',
        open: 'open <app|project> — switch window or open a project',
        clear: 'clear — wipe the screen',
        theme: 'theme dark|light — switch colour mode',
      };
      if (topic && docs[topic]) push(docs[topic], 'dim');
      else push('man <command>', 'dim');
    } else if (name === 'clear') {
      setLog([]);
      setCmd('');
      setHistory((h) => {
        if (!text) return h;
        if (h.length && h[h.length - 1] === text) return h;
        return [...h, text];
      });
      setHistAt(-1);
      return;
    } else if (name === 'reset') {
      setView('ship');
      setWin('open');
      setZoom(false);
      setCmd('');
      setLog([{ tone: 'dim', text: 'type "help", then return' }, { text: 'reset complete', tone: 'accent' }]);
      setHistory((h) => {
        if (!text) return h;
        if (h.length && h[h.length - 1] === text) return h;
        return [...h, text];
      });
      setHistAt(-1);
      return;
    } else {
      push(`zsh: command not found: ${name}`, 'dim');
    }

    setLog(next.slice(-8));
    setCmd('');
    setHistory((h) => {
      if (!text) return h;
      if (h.length && h[h.length - 1] === text) return h;
      return [...h, text];
    });
    setHistAt(-1);
  };

  const stepHistory = (dir) => {
    if (!history.length) return;
    const from = histAt === -1 ? history.length : histAt;
    const at = Math.max(0, Math.min(history.length - 1, from + dir));
    setHistAt(at);
    setCmd(history[at] ?? '');
  };

  const press = (value, raw = false) => {
    if (value == null || fastIntro) return;
    const key = String(value).toLowerCase();
    setPressedKey(key);
    window.setTimeout(() => setPressedKey((v) => (v === key ? null : v)), 140);
    if (value === 'power') {
      setOpen((o) => (fastIntro ? true : !o));
      return;
    }
    if (!open) return;
    setWin('open');
    /* Aurora owns the keyboard while it is the open app */
    if (view === 'aurora') {
      switch (value) {
        case 'back':
          setChatInput((c) => c.slice(0, -1));
          return;
        case 'enter':
          sendChat();
          return;
        case 'esc':
          setChatInput('');
          return;
        default:
          if (key.length === 1) {
            setChatInput((c) => (c + (raw ? value : caps ? value.toUpperCase() : value)).slice(-120));
          }
          return;
      }
    }
    setView('term');
    switch (value) {
      case 'back':
        setCmd((c) => c.slice(0, -1));
        return;
      case 'enter':
        run(cmd);
        return;
      case 'esc':
        setCmd('');
        return;
      case 'caps':
        setCaps((c) => !c);
        return;
      case 'tab': {
        /* tab-completion for command names, falling back to two spaces */
        const cmds = ['help', 'ls', 'tree', 'cat', 'head', 'tail', 'grep', 'whoami', 'hostname', 'env', 'top', 'df', 'ping', 'sl', 'weather', 'greet', 'banner', 'fortune', 'version', 'cal', 'now', 'stack', 'projects', 'open', 'date', 'echo', 'shout', 'pwd', 'history', 'uptime', 'neofetch', 'theme', 'touch', 'mkdir', 'rm', 'man', 'clear', 'reset', 'sudo', 'su', 'exit'];
        const trimmed = cmd.trim();
        const parts = trimmed ? trimmed.split(/\s+/) : [];
        const last = parts.length ? parts[parts.length - 1] : '';
        const match = last ? cmds.find((c) => c.startsWith(last) && c !== last) : null;
        if (match && parts.length <= 1) {
          setCmd(match);
        } else {
          setCmd((c) => `${c}  `.slice(-30));
        }
        return;
      }
      case 'up':
        stepHistory(-1);
        return;
      case 'down':
        stepHistory(1);
        return;
      default:
        setCmd((c) => (c + (raw ? value : caps ? value.toUpperCase() : value)).slice(-30));
    }
  };

  useLayoutEffect(() => {
    pressRef.current = press;
  });
  /* The visitor's own keyboard drives the machine while the pointer is on it:
   * the same press() the keycaps call, so both inputs stay identical. */
  useEffect(() => {
    if (!engaged) return undefined;
    const onKey = (event) => {
      if (fastIntro) return;
      const target = event.target;
      const tag = target && target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      // Never hijack keys aimed at real controls — but the laptop's own
      // buttons (keycaps, dock, window bar) keep focus after a click, so they
      // must not cut off physical typing.
      if (target && typeof target.closest === 'function' &&
          !target.closest('.hero-laptop') &&
          target.closest('a, button, [role="button"], [contenteditable="true"]')) return;
      /* modifier + 1/2 switches apps; 0 goes back to the desktop */
      const appKey = { Digit1: 'aurora', Digit2: 'term', Digit0: 'desktop' }[event.code];
      if (appKey && (event.metaKey || event.ctrlKey || event.altKey) && !event.shiftKey) {
        event.preventDefault();
        setAppGrid(false);
        setOpen(true);
        setWin(appKey === 'desktop' ? 'closed' : 'open');
        if (appKey !== 'desktop') setView(appKey);
        return;
      }
      /* ctrl+l clears the screen, like a real terminal */
      if (event.ctrlKey && (event.key === 'l' || event.key === 'L')) {
        event.preventDefault();
        setLog([]);
        setCmd('');
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
      const named = {
        Backspace: 'back',
        Enter: 'enter',
        Tab: 'tab',
        Escape: 'esc',
        ArrowUp: 'up',
        ArrowDown: 'down',
        CapsLock: 'caps',
      }[event.key];
      const single = event.key.length === 1 ? event.key : null;
      const value = named ?? single;
      if (value == null) return;
      event.preventDefault();
      pressRef.current(value, single != null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [engaged, fastIntro]);

  const showFrame = (key) => {
    if (fastIntro && (key === 'aurora' || key === 'term')) return;
    setView(key);
    setWin('open');
  };

  const replyFor = (q) => {
    const t = q.toLowerCase();
    const has = (...words) => words.some((w) => new RegExp(`\\b${w}\\b`).test(t));
    if (has('thanks', 'thank')) return 'Anytime. Anything else you want to know?';
    if (has('hi', 'hello', 'hey', 'yo', 'sup'))
      return "Hello! Ask me about Aayush's skills, projects, availability, or how to reach him.";
    if (has('available', 'availability', 'hire', 'hiring', 'freelance', 'book', 'booking') || t.includes('work with'))
      return available ? `Yes — he's open for work. Replies in ${reply}.` : 'He is fully booked right now.';
    if (has('skill', 'skills', 'stack', 'tech', 'technology', 'tools', 'framework', 'frameworks'))
      return 'React, TypeScript, Tailwind, Supabase, Node, and Unity (C#) for games.';
    if (has('project', 'projects', 'work', 'portfolio', 'built', 'build', 'case'))
      return 'Recent work: Pana, Sajilo Damak, Crystal Cabin Detailing, Excurion, and RC Panel. Open the Work app to explore.';
    if (has('resume', 'cv')) return 'You can grab the resume from the Resume section of the site.';
    if (has('service', 'services', 'offer'))
      return 'Web apps, landing pages, dashboards, and game work — from design through deployment.';
    if (has('contact', 'email', 'reach', 'whatsapp', 'message'))
      return 'Use the Contact section or the WhatsApp button. Based in Jhapa, Nepal (UTC+5:45).';
    if (has('location', 'where', 'based', 'city', 'country')) return 'Jhapa, Nepal — UTC+5:45.';
    if (has('experience', 'years')) return 'Building for the web since 2022 — 4+ years.';
    if (has('who', 'about', 'aayush'))
      return 'Aayush Neupane is a developer in Nepal building web apps, interfaces, and games.';
    return "I'm not sure about that one. Try skills, projects, availability, or contact.";
  };

  const sendChat = (override) => {
    const text = (override ?? chatInput).trim();
    if (!text) return;
    setChatLog((l) => [...l, { role: 'user', text }]);
    setChatInput('');
    setTyping(true);
    chatRef.current?.focus();
    window.setTimeout(() => {
      setChatLog((l) => [...l, { role: 'bot', text: replyFor(text) }]);
      setTyping(false);
    }, 650);
  };

  useEffect(() => {
    const el = chatBodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chatLog, typing]);

  useEffect(() => {
    if (view === 'aurora') chatRef.current?.focus();
  }, [view]);

  const nextFrame = () => {
    setView(frames[(frameIndex + 1) % frames.length].key);
    setWin('open');
  };

  /* the intro owns the wallpaper; it bows out while a window is open */
  const deskHidden = !(win === 'closed' || view === 'desktop');
  const title = view === 'term' ? 'term — zsh' : frame.file;
  const count =
    view === 'term'
      ? `${String(frames.length + 1).padStart(2, '0')}/${String(frames.length + 1).padStart(2, '0')}`
      : `${String(frameIndex + 1).padStart(2, '0')}/${String(frames.length).padStart(2, '0')}`;

  return (
    <>
      <div
        ref={laptopRef}
        className={`hero-laptop${open ? ' is-open' : ' is-closed'}`}
        onPointerEnter={() => setEngaged(true)}
        onPointerLeave={() => setEngaged(false)}
        onPointerDown={() => setEngaged(true)}
      >
        <div className="hero-laptop-lid hero-device-face">
          <div className="hero-laptop-bezel">
            <div className="hero-laptop-screen">
              <span className="hero-laptop-wall" aria-hidden="true" />

              <div className="hero-laptop-ui">
                {stage !== 'wallpaper' ? (
                  <div
                    className={`hero-intro${stage === 'welcome' ? ' is-welcome' : ''}${deskHidden ? ' is-hidden' : ''}`}
                  >
                    <svg className="hero-intro-hello" viewBox="0 -750 1690 820" aria-hidden="true">
                      <defs>
                        <mask id="hello-reveal">
                          <rect className="hero-intro-mask" x="0" y="-780" width="1800" height="880" fill="white" />
                        </mask>
                      </defs>
                      <g mask="url(#hello-reveal)">
                        <path d={HELLO_PATH} fill="currentColor" />
                        {/* the comma, drawn in the same hand as the word: a
                            round head on the baseline and a tapering tail */}
                        <circle cx="1708" cy="-22" r="27" fill="currentColor" />
                        <path d="M1692 -6C1686 26 1674 58 1650 82C1678 74 1700 44 1710 6Z" fill="currentColor" />
                      </g>
                    </svg>
                    {stage === 'welcome' && welcomeText ? (
                      <p className="hero-intro-welcome">
                        {welcomeText}
                        {welcomeText.length < WELCOME.length ? (
                          <span className="hero-laptop-caret" />
                        ) : null}
                      </p>
                    ) : null}
                    {stage === 'welcome' && welcomeText.length === WELCOME.length ? (
                      <>
                        <p className="hero-intro-facts">
                          {factsText}
                          <span className="hero-laptop-caret" />
                        </p>
                        {!deskHidden ? (
                          <a className="hero-intro-email" href="mailto:contact@aayushnp.com">
                            <Mail aria-hidden="true" />
                            contact@aayushnp.com
                          </a>
                        ) : null}
                      </>
                    ) : null}
                  </div>
                ) : null}
                {chromeShown ? (
                  <div className="hero-shell">
                <div className="hero-menubar" onClick={closeLid} title="Close laptop lid">
                  <div className="hero-menubar-left">
                    <button
                      type="button"
                      className="hero-menubar-id"
                      onClick={(e) => { e.stopPropagation(); setWin('closed'); }}
                      aria-label="Go to desktop"
                      title="Desktop"
                    >
                      <BrandMark className="hero-menubar-mark" />
                      aayushnp.com
                    </button>
                    {!fastIntro ? (
                      <button
                        type="button"
                        className="hero-menubar-apps"
                        onClick={(e) => { e.stopPropagation(); setAppGrid((v) => !v); }}
                        aria-label="Open app launcher"
                        title="Apps"
                      >
                        Apps
                      </button>
                    ) : null}
                  </div>
                  <span className="hero-menubar-meta">
                    <span aria-hidden="true" className="hero-battery">
                      <i className={available ? '' : 'is-low'} />
                    </span>
                    <span className="hero-menubar-clock">{clock}</span>
                  </span>
                </div>

                <div className={`hero-desktop${zoom ? ' is-zoom' : ''}`}>
                  {win === 'closed' || view === 'desktop' || (fastIntro && (view === 'term' || view === 'aurora')) ? null : view === 'term' ? (
                    <div className="hero-window hero-window-term">
                      <WindowBar
                        title={title}
                        count={count}
                        onClose={() => setWin('closed')}
                        onNext={nextFrame}
                        onZoom={() => setZoom((z) => !z)}
                        onLidClose={closeLid}
                      />
                      <div className="hero-term-body" role="log" aria-live="polite" aria-atomic="false">
                        {log.map((line, i) => (
                          <p key={`${i}-${line.text}`} className={`hero-term-line is-${line.tone}`}>
                            {line.text}
                          </p>
                        ))}
                        <p className="hero-term-line is-live">
                          <span className="hero-term-prompt" aria-hidden="true">
                            ~ %
                          </span>
                          <span className="hero-term-cmd">{cmd}</span>
                          <span aria-hidden="true" className="hero-laptop-caret" />
                        </p>
                      </div>
                    </div>
                  ) : view === 'aurora' ? (
                    <div className="hero-window hero-window-aurora">
                      <WindowBar
                        title="Aurora — chat"
                        count="AI"
                        onClose={() => setWin('closed')}
                        onNext={nextFrame}
                        onZoom={() => setZoom((z) => !z)}
                        onLidClose={closeLid}
                      />
                      <div className="hero-chat-body" ref={chatBodyRef}>
                        {chatLog.map((m, i) => (
                          <div key={i} className={`hero-chat-msg is-${m.role}`}>
                            <span className="hero-chat-role">{m.role === 'bot' ? 'Aurora' : 'You'}</span>
                            <p>{m.text}</p>
                          </div>
                        ))}
                        {typing ? (
                          <div className="hero-chat-msg is-bot is-typing" aria-label="Aurora is typing">
                            <span className="hero-chat-role">Aurora</span>
                            <p className="hero-chat-dots" aria-hidden="true">
                              <i />
                              <i />
                              <i />
                            </p>
                          </div>
                        ) : null}
                      </div>
                      {chatLog.length <= 1 && !typing ? (
                        <div className="hero-chat-suggest">
                          {['Skills', 'Projects', 'Availability', 'Contact'].map((s) => (
                            <button key={s} type="button" onClick={() => sendChat(s)}>
                              {s}
                            </button>
                          ))}
                        </div>
                      ) : null}
                      <div className="hero-chat-input">
                        <input
                          ref={chatRef}
                          type="text"
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') sendChat();
                          }}
                          placeholder="Ask Aurora…"
                          aria-label="Chat with Aurora"
                          autoComplete="off"
                          spellCheck="false"
                          maxLength={120}
                          enterKeyHint="send"
                        />
                        <button type="button" onClick={sendChat} aria-label="Send">
                          <ArrowUpRight aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="hero-window">
                      <WindowBar
                        title={title}
                        count={count}
                        onClose={() => setWin('closed')}
                        onNext={nextFrame}
                        onZoom={() => setZoom((z) => !z)}
                        onLidClose={closeLid}
                      />
                      <div key={frame.key} className="hero-window-body">
                        <p className="hero-window-head">{frame.title}</p>
                        {frame.list ? (
                          frame.list.length ? (
                            <ul className="hero-work-list">
                              {frame.list.map((item, i) => (
                                <li key={item.id}>
                                  <button
                                    type="button"
                                    className="hero-work-item"
                                    onClick={() => onProject?.({ id: item.id })}
                                    aria-label={`Open ${item.title}`}
                                  >
                                    <span className="hero-work-index">{String(i + 1).padStart(2, '0')}</span>
                                    <span className="hero-work-name">{item.title}</span>
                                    <span className="hero-work-meta">{item.kind}</span>
                                    <ArrowUpRight aria-hidden="true" className="hero-work-go" />
                                  </button>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="hero-window-hint">no projects yet — try `projects` in the terminal</p>
                          )
                        ) : (
                          <dl className="hero-window-rows">
                            {frame.rows.map((row, i) => (
                              <div key={`${frame.key}-${i}`} className="hero-window-row">
                                <dt>{row.label}</dt>
                                <dd
                                  className={row.accent ? 'is-accent' : undefined}
                                  title={row.value}
                                >
                                  {row.action ? (
                                    <button
                                      type="button"
                                      onClick={row.action}
                                      className="hero-window-link"
                                    >
                                      {row.value}
                                    </button>
                                  ) : (
                                    row.value
                                  )}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        )}
                        <p className={`hero-window-hint${engaged ? ' is-live' : ''}`}>
                          <span aria-hidden="true" className="hero-laptop-caret" />
                          {engaged ? 'keyboard connected — type away' : 'hover, then use your keyboard'}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                  </div>
                ) : null}
              </div>

              {appGrid && !fastIntro ? (
                <div className="hero-appgrid" role="dialog" aria-label="App launcher">
                  <div className="hero-appgrid-grid">
                    {dock.map(({ key, label, Icon }) => (
                      <button
                        key={key}
                        type="button"
                        className="hero-appgrid-item"
                        onClick={() => {
                          showFrame(key);
                          setAppGrid(false);
                        }}
                        aria-label={`Open ${label}`}
                      >
                        <span className="hero-appgrid-icon">
                          {key === 'aurora' ? <img src={withBase('/ailogo.svg')} alt="" className="hero-idle-ai-img" aria-hidden="true" /> : <Icon aria-hidden="true" />}
                        </span>
                        <span className="hero-appgrid-label">{label}</span>
                      </button>
                    ))}
                  </div>
                  <button type="button" className="hero-appgrid-close" onClick={() => setAppGrid(false)} aria-label="Close launcher">
                    ×
                  </button>
                </div>
              ) : null}
            </div>
            {/* sits in the frame, not the display, so it can meet the bezel */}
            <span aria-hidden="true" className="hero-laptop-notch">
              <i />
            </span>
          </div>
          <button
            type="button"
            className="hero-laptop-lid-back"
            onClick={() => setOpen((o) => (fastIntro ? true : !o))}
            tabIndex={open ? -1 : 0}
            aria-label={open ? 'Close the laptop' : 'Open the laptop'}
          >
            <BrandMark className="hero-laptop-logo" />
          </button>
          <span aria-hidden="true" className="hero-laptop-lid-wall" />
          <span aria-hidden="true" className="hero-laptop-lid-front" />
        </div>

        <div className="hero-laptop-base">
          <span aria-hidden="true" className="hero-laptop-hinge" />
          <span aria-hidden="true" className="hero-laptop-base-wall" />
          <span aria-hidden="true" className="hero-laptop-grille is-left" />
          <span aria-hidden="true" className="hero-laptop-grille is-right" />

          <div aria-hidden="true" className="hero-laptop-well">
            <div className="hero-laptop-keys">
              {KEY_ROWS.map((row, r) => (
                <div
                  key={`row-${r}`}
                  className="hero-laptop-keyrow"
                  style={{ '--row-h': row.h ?? 1 }}
                >
                  {row.keys.map((k, i) =>
                    k.cluster ? (
                      <div
                        key={`cluster-${i}`}
                        className="hero-laptop-cluster"
                        style={{ flex: k.w }}
                      >
                        {k.cluster.map((sub, si) => (
                          <div key={si} className="hero-laptop-keyrow">
                            {sub.map((kk, ki) =>
                              kk ? (
                                <Keycap key={ki} k={kk} pressed={pressedKey != null && pressedKey === String(kk.value).toLowerCase()} onPress={press} />
                              ) : (
                                <span key={ki} className="hero-laptop-spacer" />
                              )
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <Keycap key={`${r}-${i}-${k.label}`} k={k} lit={k.led && caps} pressed={pressedKey != null && pressedKey === String(k.value).toLowerCase()} onPress={press} />
                    )
                  )}
                </div>
              ))}
            </div>
          </div>

          {chromeShown && open && !fastIntro ? (
            <>
              <button
                type="button"
                className="hero-deck-app is-term"
                onClick={() => showFrame('term')}
                aria-label="Open Terminal"
                title="Terminal"
              >
                <Terminal aria-hidden="true" />
              </button>
              <span aria-hidden="true" className="hero-laptop-pad" />
              <button
                type="button"
                className="hero-deck-app is-aurora"
                onClick={() => showFrame('aurora')}
                aria-label="Open Aurora"
                title="Aurora"
              >
                <img src={withBase('/ailogo.svg')} alt="" aria-hidden="true" />
              </button>
            </>
          ) : (
            <span aria-hidden="true" className="hero-laptop-pad" />
          )}
          <span aria-hidden="true" className="hero-laptop-lip" />
          <span aria-hidden="true" className="hero-laptop-groove" />
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        Laptop {open ? 'open' : 'closed'}. Window {view === 'term' ? 'terminal' : `${frameIndex + 1} of ${frames.length}: ${frame.title}`}.
      </p>
    </>
  );
}
