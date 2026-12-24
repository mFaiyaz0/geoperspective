import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, BookOpenText, Bot, CornerDownLeft, ExternalLink, FileSearch, MessageSquareText, Network, Send, ShieldCheck, Sparkles, UserRound } from 'lucide-react';
import api from '../services/api.js';
import { CitationDrawer, ErrorPanel, InlineText, PageHeader, ScoreBar, SourceTypeChip } from '../components/ui/Primitives.jsx';
import { NODE_META } from '../utils/constants.js';
import ArticleAsk from '../components/article/ArticleAsk.jsx';

const STARTERS = [
  'How do India and China frame the border disengagement?',
  'What novel peace solutions exist for the Red Sea corridor?',
  'What if Europe accelerates critical-minerals recycling?',
  'Why is the Himalayan water treaty stuck on finance governance?',
  'What evidence contradicts the dominant narrative on the Red Sea?',
];

const LOADING_STEPS = ['Matching question to event clusters', 'Retrieving grounded passages and graph nodes', 'Composing a cited answer'];

let messageId = 0;
const nextId = () => `msg-${++messageId}`;

function ArchiveQAPage() {
  const [messages, setMessages] = useState([
    {
      id: nextId(),
      role: 'assistant',
      text: 'I am the GeoPerspective archive desk. Ask about any of the four clustered events — the India–China thaw, Europe’s critical-minerals act, Red Sea maritime security or the Himalayan river-basin treaty. Every answer is retrieved only from the event, perspective, evidence and graph records in MongoDB, with citations you can open.',
      payload: null,
    },
  ]);
  const [input, setInput] = useState('');
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState(null);
  const [activePayload, setActivePayload] = useState(null);
  const [citation, setCitation] = useState(null);
  const [loadingStep, setLoadingStep] = useState(0);
  const threadRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages, asking]);

  useEffect(() => {
    if (!asking) {
      setLoadingStep(0);
      return undefined;
    }
    const timer = setInterval(() => setLoadingStep((step) => Math.min(step + 1, LOADING_STEPS.length - 1)), 850);
    return () => clearInterval(timer);
  }, [asking]);

  const ask = async (rawQuestion) => {
    const question = (rawQuestion ?? input).trim();
    if (question.length < 3 || asking) return;
    setError(null);
    setInput('');
    setMessages((prev) => [...prev, { id: nextId(), role: 'user', text: question }]);
    setAsking(true);
    try {
      const payload = await api.ask({ question });
      setMessages((prev) => [...prev, { id: nextId(), role: 'assistant', text: payload.answer, payload, question }]);
      setActivePayload(payload);
    } catch (err) {
      setError(err.message);
      setMessages((prev) => [...prev, { id: nextId(), role: 'assistant', text: `I could not complete that retrieval: ${err.message}`, error: true }]);
    } finally {
      setAsking(false);
      inputRef.current?.focus();
    }
  };

  const onSubmit = (event) => {
    event.preventDefault();
    ask();
  };

  const onKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      ask();
    }
  };

  const lastPayload = [...messages].reverse().find((message) => message.payload)?.payload || null;
  const shownPayload = activePayload || lastPayload;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Natural language geopolitical Q&A · retrieval grounded in MongoDB"
        title="Ask the archive. Get cited answers, not vibes."
        subtitle="The desk retrieves across events, five-country perspectives, provenance evidence, scenarios and Peace Graph nodes. Answers cite their sources, report a confidence score and deep-link into the graph."
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_390px]">
        <section className="panel flex min-h-[620px] flex-col overflow-hidden xl:h-[calc(100vh-190px)] xl:max-h-[820px]" aria-label="Q&A thread">
          <div className="flex shrink-0 items-center justify-between border-b border-line px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded border border-amber/40 bg-amber/10 text-amber"><MessageSquareText size={14} /></span>
              <div>
                <p className="text-[12.5px] font-medium text-ink">Archive desk</p>
                <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-faint">Grounded retrieval · no external model keys</p>
              </div>
            </div>
            <span className="hidden items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-emerald sm:flex"><span className="h-1.5 w-1.5 animate-blink rounded-full bg-emerald" /> Repository connected</span>
          </div>

          <div ref={threadRef} className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-5">
            {messages.map((message) => {
              if (message.role === 'user') {
                return (
                  <motion.div key={message.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex justify-end">
                    <div className="flex max-w-[88%] items-start gap-2.5 sm:max-w-[78%]">
                      <div className="rounded rounded-tr-none border border-amber/35 bg-amber/10 px-4 py-3">
                        <p className="font-serif text-[16px] leading-relaxed text-ink">{message.text}</p>
                      </div>
                      <span className="mt-1 hidden h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line bg-raised text-muted sm:flex"><UserRound size={12} /></span>
                    </div>
                  </motion.div>
                );
              }

              const payload = message.payload;
              const isShown = payload && shownPayload === payload;
              return (
                <motion.div key={message.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-start gap-3">
                  <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded border ${message.error ? 'border-crimson/40 bg-crimson/10 text-crimson' : 'border-line bg-raised text-amber'}`}><Bot size={14} /></span>
                  <div className="min-w-0 flex-1">
                    <button type="button" disabled={!payload} onClick={() => payload && setActivePayload(payload)} className={`block w-full rounded border px-4 py-3.5 text-left transition-colors ${!payload ? 'border-line bg-paper/50' : isShown ? 'border-amber/40 bg-paper/70' : 'border-line bg-paper/50 hover:border-amber/40'}`}>
                      {payload && (
                        <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                          <span className="chip chip-amber">intent · {payload.intent}</span>
                          <span className={`chip ${payload.confidenceScore >= 70 ? 'chip-emerald' : payload.confidenceScore >= 45 ? 'chip-amber' : 'chip-crimson'}`}>confidence {payload.confidenceScore}%</span>
                          {isShown && <span className="ml-auto font-mono text-[8.5px] uppercase tracking-[0.08em] text-amber">Shown in evidence rail →</span>}
                        </div>
                      )}
                      <div className="space-y-3">
                        {String(message.text).split(/\n\n+/).map((paragraph, index) => (
                          <p key={index} className={`font-serif text-[16px] leading-[1.72] ${message.error ? 'text-crimson' : 'text-ink/90'}`}>
                            <InlineText text={paragraph} citations={payload?.citations || []} onCite={setCitation} />
                          </p>
                        ))}
                      </div>
                      {payload && payload.citations.length > 0 && (
                        <p className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-line pt-2.5 font-mono text-[9px] uppercase tracking-[0.07em] text-faint">
                          <ShieldCheck size={11} className="text-emerald" /> Grounded in {payload.citations.length} cited source{payload.citations.length === 1 ? '' : 's'} · click any citation number to open provenance
                        </p>
                      )}
                    </button>

                    {payload?.followUps?.length > 0 && isShown && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {payload.followUps.slice(0, 3).map((followUp) => (
                          <button key={followUp} type="button" onClick={() => ask(followUp)} disabled={asking} className="rounded border border-line bg-surface px-2.5 py-1.5 text-left text-[11px] leading-snug text-muted transition-colors hover:border-amber/50 hover:text-amber">
                            {followUp}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}

            {messages.length === 1 && (
              <div className="ml-10">
                <p className="mono-label mb-2">Try one of these</p>
                <div className="flex flex-col gap-1.5">
                  {STARTERS.slice(0, 4).map((starter) => (
                    <button key={starter} type="button" onClick={() => ask(starter)} className="flex items-center justify-between gap-3 rounded border border-line bg-paper/50 px-3 py-2.5 text-left text-[12.5px] text-muted transition-colors hover:border-amber/50 hover:text-ink">
                      <span>{starter}</span> <ArrowRight size={12} className="shrink-0 text-amber" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {asking && (
              <div className="flex items-start gap-3" role="status" aria-live="polite">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded border border-line bg-raised text-amber"><Bot size={14} className="animate-pulse" /></span>
                <div className="rounded border border-line bg-paper/50 px-4 py-3">
                  <p className="flex items-center gap-2 text-[12.5px] text-ink"><span className="h-1.5 w-1.5 animate-blink rounded-full bg-amber" /> {LOADING_STEPS[loadingStep]}…</p>
                  <div className="mt-2.5 flex gap-1">
                    {LOADING_STEPS.map((step, index) => <span key={step} className={`h-0.5 w-10 ${index <= loadingStep ? 'bg-amber' : 'bg-line'}`} />)}
                  </div>
                </div>
              </div>
            )}

            {error && messages[messages.length - 1]?.error && (
              <ErrorPanel message={error} title="Retrieval failed" onRetry={() => { const lastUser = [...messages].reverse().find((m) => m.role === 'user'); if (lastUser) ask(lastUser.text); }} />
            )}
          </div>

          <form onSubmit={onSubmit} className="shrink-0 border-t border-line bg-paper/50 px-4 py-3.5">
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={onKeyDown}
                rows={2}
                maxLength={600}
                placeholder="Ask about an event, a country’s framing, the evidence or a possible intervention…"
                className="input min-h-[58px] flex-1 resize-none !bg-surface font-serif !text-[15px] leading-relaxed"
                aria-label="Ask a geopolitical question"
              />
              <button type="submit" disabled={asking || input.trim().length < 3} className="btn btn-primary h-[58px] shrink-0 px-4" aria-label="Send question">
                <Send size={15} /> <span className="hidden sm:inline">Ask</span>
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[8.5px] uppercase tracking-[0.08em] text-faint">
              <span>Enter to send · Shift+Enter for new line</span>
              <span>Answers are extracted from sourced repository records; verify before high-stakes use.</span>
            </div>
          </form>
        </section>

        <aside className="panel flex min-h-[420px] flex-col overflow-hidden xl:sticky xl:top-[96px] xl:max-h-[calc(100vh-122px)] xl:self-start" aria-label="Evidence rail">
          <div className="flex shrink-0 items-center justify-between border-b border-line px-4 py-3">
            <div>
              <p className="eyebrow flex items-center gap-1.5"><FileSearch size={11} /> Evidence &amp; grounding rail</p>
              <h2 className="mt-0.5 font-serif text-[19px] font-semibold">What the answer rests on</h2>
            </div>
            {shownPayload && <span className="font-mono text-[10px] text-amber">{shownPayload.confidenceScore}%</span>}
          </div>

          <div className="flex-1 overflow-y-auto">
            {!shownPayload ? (
              <div className="px-4 py-5">
                <p className="text-[12.5px] leading-relaxed text-muted">Ask a question to see its retrieval trace: confidence decomposition, cited provenance records, linked Peace Graph nodes and related clusters.</p>
                <div className="mt-5">
                  <p className="mono-label mb-2">Example questions</p>
                  <div className="space-y-2">
                    {STARTERS.map((starter) => (
                      <button key={starter} type="button" onClick={() => ask(starter)} className="flex w-full items-start justify-between gap-2 rounded border border-line bg-paper/45 px-3 py-2.5 text-left text-[12px] leading-snug text-muted transition-colors hover:border-amber/50 hover:text-ink">
                        <span>{starter}</span><ArrowRight size={11} className="mt-1 shrink-0 text-amber" />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-6 rounded border border-line bg-paper/40 p-3.5">
                  <p className="mono-label text-emerald">How grounding works</p>
                  <ul className="mt-2.5 space-y-2 text-[11.5px] leading-relaxed text-muted">
                    <li>• The question is tokenized and scored against all four event corpora, including perspectives, graph nodes and scenarios.</li>
                    <li>• The top cluster is selected; intent determines whether the answer compares framings, interventions, evidence, causes or scenarios.</li>
                    <li>• Confidence rises with question coverage and distance from the runner-up cluster. Unsourced questions return a low-confidence refusal.</li>
                  </ul>
                </div>
              </div>
            ) : (
              <div>
                <div className="border-b border-line px-4 py-4">
                  <div className="flex items-center justify-between">
                    <p className="mono-label">Answer confidence</p>
                    <span className="font-mono text-[11px] text-amber">{shownPayload.confidenceScore} / 100</span>
                  </div>
                  <div className="mt-2"><ScoreBar value={shownPayload.confidenceScore} color={shownPayload.confidenceScore >= 70 ? 'bg-emerald' : shownPayload.confidenceScore >= 45 ? 'bg-amber' : 'bg-amber'} height="h-1.5" /></div>
                  <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-[9px] uppercase tracking-[0.07em] text-faint">
                    <span>Intent: <span className="text-ink">{shownPayload.intent}</span></span>
                    <span>Coverage: <span className="text-ink">{Math.round((shownPayload.grounding?.coverage || 0) * 100)}%</span></span>
                    <span>Clusters scored: <span className="text-ink">{shownPayload.grounding?.eventsConsidered ?? '—'}</span></span>
                    <span>Passages: <span className="text-ink">{shownPayload.grounding?.passagesRetrieved ?? '—'}</span></span>
                  </div>
                  {shownPayload.grounding?.eventId && (
                    <Link to={`/events/${shownPayload.grounding.eventSlug}/read`} className="mt-3 flex items-center justify-between gap-2 rounded border border-line bg-paper/45 px-3 py-2 text-left transition-colors hover:border-amber/50">
                      <span className="min-w-0">
                        <span className="mono-label block">Primary cluster</span>
                        <span className="mt-0.5 block truncate font-serif text-[13px] font-semibold text-ink">{shownPayload.grounding.eventTitle}</span>
                      </span>
                      <BookOpenText size={13} className="shrink-0 text-amber" />
                    </Link>
                  )}
                </div>

                <div className="border-b border-line px-4 py-4">
                  <div className="flex items-center justify-between">
                    <p className="eyebrow">Citations</p>
                    <span className="font-mono text-[10px] text-amber">{shownPayload.citations.length}</span>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {shownPayload.citations.map((c) => (
                      <button key={c.index} type="button" onClick={() => setCitation(c)} className="flex w-full items-start gap-2.5 rounded border border-line bg-paper/45 px-3 py-2.5 text-left transition-colors hover:border-amber/50 hover:bg-raised">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] border border-amber/40 bg-amber/10 font-mono text-[9px] text-amber">{c.index}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-serif text-[13px] font-semibold leading-snug text-ink">{c.sourceName}</span>
                          <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <SourceTypeChip type={c.sourceType} compact />
                            <span className="font-mono text-[9px] text-faint">rel. {c.reliability}</span>
                          </span>
                        </span>
                        <ExternalLink size={11} className="mt-1 shrink-0 text-faint" />
                      </button>
                    ))}
                    {shownPayload.citations.length === 0 && <p className="text-[12px] text-faint">No citations were attached to this answer.</p>}
                  </div>
                </div>

                {shownPayload.graphLinks.length > 0 && (
                  <div className="border-b border-line px-4 py-4">
                    <p className="eyebrow flex items-center gap-1.5"><Network size={11} /> Peace Graph deep-links</p>
                    <div className="mt-3 space-y-1.5">
                      {shownPayload.graphLinks.map((link) => (
                        <Link key={`${link.eventId}-${link.nodeId}`} to={`/graph?event=${link.eventId}&node=${link.nodeId}`} className="flex items-center gap-2.5 rounded border border-line bg-paper/45 px-3 py-2 transition-colors hover:border-amber/50">
                          <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: NODE_META[link.type]?.color || '#38BDF8' }} />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[12px] font-medium text-ink">{link.label}</span>
                            <span className="block font-mono text-[8.5px] uppercase tracking-[0.07em] text-faint">{link.type} · {link.reason}</span>
                          </span>
                          <ArrowRight size={12} className="shrink-0 text-amber" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {shownPayload.relatedEvents.length > 0 && (
                  <div className="border-b border-line px-4 py-4">
                    <p className="eyebrow">Related clusters</p>
                    <div className="mt-3 space-y-2">
                      {shownPayload.relatedEvents.map((event) => (
                        <Link key={event.id} to={`/events/${event.slug}/perspectives`} className="block rounded border border-line bg-paper/45 px-3 py-2.5 transition-colors hover:border-amber/50">
                          <span className="block font-serif text-[13px] font-semibold leading-snug text-ink">{event.title}</span>
                          <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.07em] text-faint">{event.regionTags.join(' · ')} · confidence {event.confidenceScore}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-2 px-4 py-3.5 text-[10.5px] leading-relaxed text-faint">
                  <Sparkles size={12} className="mt-0.5 shrink-0 text-amber" />
                  Answers are composed deterministically from retrieved records. Confidence reflects retrieval match, not the truth of any stakeholder’s claim.
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      <AnimatePresence>
        {citation && <CitationDrawer citation={citation} onClose={() => setCitation(null)} />}
      </AnimatePresence>
    </div>
  );
}

export default function QAPage() {
  const [searchParams] = useSearchParams();
  const articleUrl = searchParams.get('article');
  if (articleUrl) return <ArticleAsk url={articleUrl} />;
  return <ArchiveQAPage />;
}
