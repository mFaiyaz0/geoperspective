import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Bot, ExternalLink, FileSearch, Globe2, MessageSquareText, Send, ShieldCheck, Sparkles, UserRound } from 'lucide-react';
import { CitationDrawer, ErrorPanel, InlineText, LoadingBlock, PageHeader, ScoreBar, SourceTypeChip } from '../ui/Primitives.jsx';
import { answerFromArticle, useArticle, useArticleMemo } from './articleUtils.js';

const STARTERS = [
  'What are the main facts in this article?',
  'Who are the main actors in this report?',
  'What causes or background does the article give?',
  'What consequences does the article describe?',
  'What evidence or sources does the article cite?',
];

let messageId = 0;
const nextId = () => `article-msg-${++messageId}`;

export default function ArticleAsk({ url }) {
  const { article, loading, error, retry } = useArticle(url);
  const memo = useArticleMemo(article);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [activePayload, setActivePayload] = useState(null);
  const [citation, setCitation] = useState(null);
  const [asking, setAsking] = useState(false);
  const threadRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!article) return;
    setMessages([
      {
        id: nextId(),
        role: 'assistant',
        text: `This desk answers from the article you selected: “${article.title}” (${article.source}). Every answer quotes the article text and cites it. Ask a question below, or use one of the starters.`,
        payload: null,
      },
    ]);
    setActivePayload(null);
  }, [article?.url, article?.title, article?.source]);

  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages, asking]);

  const ask = (rawQuestion) => {
    const question = (rawQuestion ?? input).trim();
    if (question.length < 3 || asking || !article) return;
    setInput('');
    setMessages((prev) => [...prev, { id: nextId(), role: 'user', text: question }]);
    setAsking(true);
    setTimeout(() => {
      const local = answerFromArticle(article, question);
      const payload = {
        intent: question.toLowerCase().includes('evidence') || question.toLowerCase().includes('source') ? 'evidence' : 'article summary',
        confidenceScore: local.confidenceScore,
        citations: local.citations,
        answer: local.answer,
        followUps: [],
        graphLinks: [],
        relatedEvents: [],
        grounding: {
          coverage: Math.min(1, local.matched / 3),
          eventsConsidered: 1,
          passagesRetrieved: local.matched,
        },
      };
      setMessages((prev) => [...prev, { id: nextId(), role: 'assistant', text: local.answer, payload, question }]);
      setActivePayload(payload);
      setAsking(false);
      inputRef.current?.focus();
    }, 220);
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

  if (loading) return <LoadingBlock label="Opening the selected article…" rows={5} />;
  if (error) return <ErrorPanel message={error} onRetry={retry} title="Article unavailable" />;
  if (!article || !memo) return null;

  const lastPayload = [...messages].reverse().find((message) => message.payload)?.payload || null;
  const shownPayload = activePayload || lastPayload;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={`Ask the Archive · grounded in this article · ${article.source}`}
        title={article.title}
        subtitle="Ask questions about the article you selected. Answers are extracted from the article text you opened and cite it directly."
        actions={
          <Link to={`/news/read?url=${encodeURIComponent(url)}`} className="btn">
            <ArrowLeft size={13} /> Back to article
          </Link>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_370px]">
        <section className="panel flex min-h-[560px] flex-col overflow-hidden xl:h-[calc(100vh-190px)] xl:max-h-[780px]" aria-label="Article Q&A thread">
          <div className="flex shrink-0 items-center justify-between border-b border-line px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded border border-amber/40 bg-amber/10 text-amber"><MessageSquareText size={14} /></span>
              <div>
                <p className="text-[12.5px] font-medium text-ink">Article desk</p>
                <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-faint">Extractive answers · grounded in this article</p>
              </div>
            </div>
            <span className="hidden items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-emerald sm:flex"><span className="h-1.5 w-1.5 animate-blink rounded-full bg-emerald" /> Article loaded</span>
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
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded border border-line bg-raised text-amber"><Bot size={14} /></span>
                  <div className="min-w-0 flex-1">
                    <button type="button" disabled={!payload} onClick={() => payload && setActivePayload(payload)} className={`block w-full rounded border px-4 py-3.5 text-left transition-colors ${!payload ? 'border-line bg-paper/50' : isShown ? 'border-amber/40 bg-paper/70' : 'border-line bg-paper/50 hover:border-amber/40'}`}>
                      {payload && (
                        <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                          <span className="chip chip-amber">intent · {payload.intent}</span>
                          <span className={`chip ${payload.confidenceScore >= 70 ? 'chip-emerald' : 'chip-amber'}`}>confidence {payload.confidenceScore}%</span>
                        </div>
                      )}
                      <div className="space-y-3">
                        {String(message.text).split(/\n\n+/).map((paragraph, index) => (
                          <p key={index} className="font-serif text-[16px] leading-[1.72] text-ink/90">
                            <InlineText text={paragraph} citations={payload?.citations || []} onCite={setCitation} />
                          </p>
                        ))}
                      </div>
                      {payload && payload.citations.length > 0 && (
                        <p className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-line pt-2.5 font-mono text-[9px] uppercase tracking-[0.07em] text-faint">
                          <ShieldCheck size={11} className="text-emerald" /> Grounded in {payload.citations.length} cited passage{payload.citations.length === 1 ? '' : 's'} from this article
                        </p>
                      )}
                    </button>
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
                  <p className="flex items-center gap-2 text-[12.5px] text-ink"><span className="h-1.5 w-1.5 animate-blink rounded-full bg-amber" /> Matching your question to passages in this article…</p>
                </div>
              </div>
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
                placeholder="Ask a question about this article…"
                className="input min-h-[58px] flex-1 resize-none !bg-surface font-serif !text-[15px] leading-relaxed"
                aria-label="Ask a question about this article"
              />
              <button type="submit" disabled={asking || input.trim().length < 3} className="btn btn-primary h-[58px] shrink-0 px-4" aria-label="Send question">
                <Send size={15} /> <span className="hidden sm:inline">Ask</span>
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[8.5px] uppercase tracking-[0.08em] text-faint">
              <span>Enter to send · Shift+Enter for new line</span>
              <span>Answers are quoted from this article; verify with the original source.</span>
            </div>
          </form>
        </section>

        <aside className="panel flex min-h-[420px] flex-col overflow-hidden xl:sticky xl:top-[96px] xl:max-h-[calc(100vh-122px)] xl:self-start" aria-label="Article evidence rail">
          <div className="flex shrink-0 items-center justify-between border-b border-line px-4 py-3">
            <div>
              <p className="eyebrow flex items-center gap-1.5"><FileSearch size={11} /> Article &amp; grounding rail</p>
              <h2 className="mt-0.5 font-serif text-[19px] font-semibold">What the answer rests on</h2>
            </div>
            {shownPayload && <span className="font-mono text-[10px] text-amber">{shownPayload.confidenceScore}%</span>}
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="border-b border-line px-4 py-4">
              <p className="mono-label">Selected article</p>
              <p className="mt-1.5 font-serif text-[14px] font-semibold leading-snug text-ink">{article.title}</p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.07em] text-faint">{article.source}</p>
              <a href={article.url} target="_blank" rel="noreferrer noopener" className="btn mt-3 w-full justify-center">
                <Globe2 size={12} /> Open original <ExternalLink size={11} />
              </a>
            </div>

            {!shownPayload ? (
              <div className="px-4 py-4">
                <p className="text-[12.5px] leading-relaxed text-muted">Ask a question to see the cited passages from this article. Each answer uses the article text you already opened.</p>
                <div className="mt-4">
                  <p className="mono-label mb-2">Example questions</p>
                  <div className="space-y-2">
                    {STARTERS.map((starter) => (
                      <button key={starter} type="button" onClick={() => ask(starter)} className="flex w-full items-start justify-between gap-2 rounded border border-line bg-paper/45 px-3 py-2 text-left text-[12px] text-muted transition-colors hover:border-amber/50 hover:text-ink">
                        <span>{starter}</span><ArrowRight size={11} className="mt-0.5 shrink-0 text-amber" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="border-b border-line px-4 py-4">
                  <div className="flex items-center justify-between">
                    <p className="mono-label">Answer confidence</p>
                    <span className="font-mono text-[11px] text-amber">{shownPayload.confidenceScore} / 100</span>
                  </div>
                  <div className="mt-2"><ScoreBar value={shownPayload.confidenceScore} color={shownPayload.confidenceScore >= 70 ? 'bg-emerald' : 'bg-amber'} height="h-1.5" /></div>
                  <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-[9px] uppercase tracking-[0.07em] text-faint">
                    <span>Intent: <span className="text-ink">{shownPayload.intent}</span></span>
                    <span>Passages: <span className="text-ink">{shownPayload.grounding.passagesRetrieved}</span></span>
                  </div>
                </div>

                <div className="border-b border-line px-4 py-4">
                  <div className="flex items-center justify-between">
                    <p className="eyebrow">Cited passages</p>
                    <span className="font-mono text-[10px] text-amber">{shownPayload.citations.length}</span>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {shownPayload.citations.map((c) => (
                      <button key={c.index} type="button" onClick={() => setCitation(c)} className="flex w-full items-start gap-2.5 rounded border border-line bg-paper/45 px-3 py-2.5 text-left transition-colors hover:border-amber/50 hover:bg-raised">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] border border-amber/40 bg-amber/10 font-mono text-[9px] text-amber">{c.index}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-serif text-[13px] font-semibold leading-snug text-ink">{c.sourceName}</span>
                          <span className="mt-1 line-clamp-2 block text-[11px] leading-snug text-muted">{c.excerpt}</span>
                          <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <SourceTypeChip type={c.sourceType} compact />
                          </span>
                        </span>
                        <ExternalLink size={11} className="mt-1 shrink-0 text-faint" />
                      </button>
                    ))}
                    {shownPayload.citations.length === 0 && <p className="text-[12px] text-faint">No cited passage was attached to this answer.</p>}
                  </div>
                </div>

                <div className="flex items-start gap-2 px-4 py-3.5 text-[10.5px] leading-relaxed text-faint">
                  <Sparkles size={12} className="mt-0.5 shrink-0 text-amber" />
                  Answers are extracted from the selected article text. Confidence reflects keyword match strength, not the truth of the article.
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
