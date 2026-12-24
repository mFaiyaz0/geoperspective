import { useEffect, useState } from 'react';
import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpenText, Columns3, FlaskConical, LayoutList, Menu, MessageSquareText, Newspaper, Search, ShieldCheck, Waypoints, X,
} from 'lucide-react';
import CommandPalette from './CommandPalette.jsx';
import Ticker from './Ticker.jsx';
import { useApp } from '../../context/AppContext.jsx';

const TOPICS = [
  { to: '/', label: 'News Feed', icon: LayoutList, end: true },
  { to: '/news', label: 'Live News', icon: Newspaper },
  { to: '/perspectives', label: 'Perspectives', icon: Columns3 },
  { to: '/reader', label: 'Reader', icon: BookOpenText },
  { to: '/graph', label: 'Peace Graph', icon: Waypoints },
  { to: '/scenarios', label: 'Scenarios', icon: FlaskConical },
  { to: '/ask', label: 'Ask the Archive', icon: MessageSquareText },
  { to: '/governance', label: 'Governance', icon: ShieldCheck },
];

function Wordmark() {
  return (
    <Link to="/" className="group inline-flex items-baseline gap-2.5" aria-label="GeoPerspective home">
      <span className="inline-block h-[13px] w-[13px] shrink-0 translate-y-[-2px] bg-accent" aria-hidden="true" />
      <span className="font-display text-[30px] font-extrabold leading-none tracking-[-0.02em] text-ink sm:text-[42px]">
        GeoPerspective
      </span>
    </Link>
  );
}

/** Maps detail routes back to the section that owns them. */
function activeSection(pathname) {
  if (pathname.startsWith('/events/')) return pathname.endsWith('/perspectives') ? '/perspectives' : '/reader';
  const match = TOPICS.find(({ to }) => to !== '/' && pathname.startsWith(to));
  return match ? match.to : '/';
}

function TopSearch() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const submit = (event) => {
    event.preventDefault();
    const term = q.trim();
    navigate(term ? `/news?q=${encodeURIComponent(term)}` : '/news');
  };
  return (
    <form onSubmit={submit} className="mx-auto flex w-full max-w-[640px] items-center gap-2">
      <div className="relative flex-1">
        <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-faint" />
        <input
          value={q}
          onChange={(event) => setQ(event.target.value)}
          placeholder="Search the news feed…"
          className="input !h-9 !pl-8 !text-[13px]"
          aria-label="Search the news feed"
        />
      </div>
      <button type="submit" className="btn" aria-label="Search the news feed">
        <Search size={12} /> Search
      </button>
    </form>
  );
}

function Masthead() {
  const { currentPersona, personalizationEnabled } = useApp();
  const { pathname } = useLocation();
  const active = activeSection(pathname);
  const today = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());

  return (
    <header className="border-b-2 border-ink bg-paper">
      {/* Utility strip: ink bar, tiny uppercase links, the way The Wire opens. */}
      <div className="bg-ink text-paper">
        <div className="mx-auto flex w-full max-w-[1240px] items-center justify-between gap-3 px-4 py-1.5 sm:px-6">
          <p className="truncate font-sans text-[10px] font-semibold uppercase tracking-[0.12em] text-paper/80">
            Independent · Reader-funded intelligence desk
          </p>
          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden font-sans text-[10px] font-semibold uppercase tracking-[0.12em] text-paper/70 sm:inline">
              {today}
            </span>
          </div>
        </div>
      </div>

      {/* Masthead: centred serif wordmark with a red block mark. */}
      <div className="mx-auto hidden w-full max-w-[1240px] grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-4 sm:px-6 sm:py-6 lg:grid">
        <div className="hidden justify-self-start md:block">
          <p className="font-sans text-[9.5px] font-bold uppercase tracking-[0.14em] text-faint">Volume VIII</p>
          <p className="mt-0.5 font-display text-[13px] font-bold text-ink">Analytical edition</p>
        </div>
        <div className="col-start-2 flex flex-col items-center text-center">
          <Wordmark />
          <p className="mt-1.5 font-sans text-[9px] font-semibold uppercase tracking-[0.24em] text-muted sm:text-[10px]">
            Intelligence for peace
          </p>
        </div>
        <div className="justify-self-end text-right">
          <p className="font-sans text-[9.5px] font-bold uppercase tracking-[0.12em] text-accent">
            {currentPersona ? (personalizationEnabled ? 'Lens applied' : 'Neutral baseline') : 'Loading'}
          </p>
          <p className="mt-0.5 max-w-[130px] truncate font-display text-[13px] font-bold text-ink">
            {currentPersona?.name || 'GeoPerspective'}
          </p>
        </div>
      </div>

      {/* Section navigation: uppercase labels, red active state. */}
      <nav className="hidden border-t border-ink/20 lg:block" aria-label="Topics">
        <div className="mx-auto w-full max-w-[1240px] overflow-x-auto px-4 sm:px-6">
          <ul className="flex min-w-max items-stretch">
            {TOPICS.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  aria-current={active === to ? 'page' : undefined}
                  className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 font-sans text-[11.5px] font-bold uppercase tracking-[0.08em] transition-colors ${
                    active === to
                      ? 'border-accent text-accent'
                      : 'border-transparent text-ink hover:border-ink/30 hover:text-accent'
                  }`}
                >
                  <Icon size={12} className="opacity-70" /> {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  );
}

function MobileBar({ onOpen, onSearch }) {
  return (
    <div className="flex h-[52px] items-center justify-between border-b border-ink/20 bg-surface px-4 lg:hidden">
      <Wordmark />
      <div className="flex items-center gap-1">
        <button type="button" onClick={onSearch} className="btn btn-ghost btn-sm" aria-label="Open command palette"><Search size={16} /></button>
        <button type="button" onClick={onOpen} className="btn btn-ghost btn-sm" aria-label="Open navigation"><Menu size={18} /></button>
        <span className="sr-only">Menu</span>
      </div>
    </div>
  );
}

export default function AppShell() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => { setMobileOpen(false); }, [location.pathname, location.search]);

  useEffect(() => {
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  return (
    <div className="min-h-screen bg-paper">
      <Masthead />
      <MobileBar onOpen={() => setMobileOpen(true)} onSearch={() => setPaletteOpen(true)} />
      <Ticker />
      <div className="mx-auto w-full max-w-[1240px] px-4 pt-4 sm:px-6">
        <TopSearch />
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/55 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)} />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-[290px] border-r-2 border-ink bg-paper lg:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            >
              <div className="flex h-full flex-col">
                <div className="flex h-[60px] shrink-0 items-center justify-between border-b-2 border-ink px-4">
                  <Wordmark />
                  <button type="button" onClick={() => setMobileOpen(false)} className="btn btn-ghost btn-sm" aria-label="Close navigation"><X size={16} /></button>
                </div>
                <div className="overflow-y-auto py-2">
                  {TOPICS.map(({ to, label, icon: Icon, end }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={end}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 border-l-2 px-4 py-2.5 font-sans text-[12px] font-bold uppercase tracking-[0.08em] ${
                          isActive ? 'border-accent bg-raised text-accent' : 'border-transparent text-ink hover:bg-raised'
                        }`
                      }
                    >
                      <Icon size={15} /> {label}
                    </NavLink>
                  ))}
                </div>
                <div className="mt-auto border-t border-ink/20 p-4">
                  <button type="button" onClick={() => { setMobileOpen(false); setPaletteOpen(true); }} className="btn btn-primary w-full">
                    <Search size={13} /> Search the desk
                  </button>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="mx-auto w-full max-w-[1240px] px-4 pb-20 pt-7 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t-2 border-ink bg-ink text-paper/80">
        <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-2 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="font-display text-[17px] font-bold text-paper">GeoPerspective</p>
            <p className="mt-1 font-sans text-[10px] font-semibold uppercase tracking-[0.12em] text-paper/60">
              Eight-layer geopolitical intelligence desk
            </p>
          </div>
          <p className="font-sans text-[10px] uppercase tracking-[0.1em] text-paper/60">
            Scenarios and Q&amp;A are transparent analytical aids, not forecasts
          </p>
        </div>
      </footer>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
