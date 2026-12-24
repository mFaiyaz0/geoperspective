import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CircleDot, FlaskConical, ShieldAlert, Sparkles } from 'lucide-react';
import { ErrorPanel, LoadingBlock, PageHeader } from '../ui/Primitives.jsx';
import { useArticle, useArticleMemo, useCoverage } from './articleUtils.js';

const TONE_CHIP = { assertive: 'chip-amber', diplomatic: 'chip-amber', adaptive: 'chip-emerald' };

function buildScenarios(article, memo) {
  const actors = memo.actors.slice(0, 3);
  const actorText = actors.length > 1 ? `${actors.slice(0, -1).join(', ')} and ${actors[actors.length - 1]}` : actors[0];
  const title = article.title;
  return [
    {
      id: 'harden',
      tone: 'assertive',
      horizon: 'Next 30–90 days',
      title: 'Situation hardens',
      summary: `The dispute described in “${title}” escalates and leaves less room for compromise.`,
      approach: `${actorText} keep their current positions and respond to each new move with counter-measures.`,
      consequences: 'The concerns raised in the article become harder to settle. Costs rise for the parties closest to the dispute and for the people named in the report.',
      signals: ['New statements or threats from the main actors', 'Retaliatory steps reported by other outlets', 'A harder tone in follow-up coverage of this story'],
      questions: ['Which actor has the most to lose if this pathway continues?', 'What early step would signal that this pathway is starting?', 'Which third party could still slow it down?'],
    },
    {
      id: 'pause',
      tone: 'diplomatic',
      horizon: 'Next 3–6 months',
      title: 'Negotiated pause',
      summary: `The parties open a limited channel to manage the issue reported in “${title}”.`,
      approach: 'Third parties and institutions push for a short pause in hostile action while talks begin on the most urgent points.',
      consequences: 'Pressure drops for a time. The core dispute stays open, but both sides gain space to test the other side’s intentions.',
      signals: ['A meeting or call between the main actors', 'A temporary halt in hostile measures', 'Mediators or institutions offering a venue for talks'],
      questions: ['What would both sides need to get from a pause?', 'Who could guarantee that the pause holds?', 'Which point in the article is most likely to break the talks?'],
    },
    {
      id: 'cooperate',
      tone: 'adaptive',
      horizon: 'Next 6–24 months',
      title: 'Cooperative de-escalation',
      summary: `The underlying issue in “${title}” becomes a joint work programme with shared goals.`,
      approach: `${actorText} agree on a common mechanism with visible milestones, open monitoring and a clear route for disputes.`,
      consequences: 'The issue is managed instead of just contained. Trust grows slowly through repeated small steps, and outside parties can support the process.',
      signals: ['A joint framework or working group is announced', 'Shared data or monitoring is published', 'Follow-up coverage shifts from conflict to implementation'],
      questions: ['What shared interest could make cooperation worth the cost?', 'Which small step could build trust first?', 'How would the outcome be checked and reported?'],
    },
  ];
}

export default function ArticleScenarios({ url }) {
  const { article, loading, error, retry } = useArticle(url);
  const memo = useArticleMemo(article);
  const coverage = useCoverage(article, url);
  const [selectedId, setSelectedId] = useState('harden');

  const scenarios = useMemo(() => (article && memo ? buildScenarios(article, memo) : []), [article, memo]);

  if (loading) return <LoadingBlock label="Loading the selected article and its pathways…" rows={5} />;
  if (error) return <ErrorPanel message={error} onRetry={retry} title="Article unavailable" />;
  if (!article || !memo) return null;

  const selected = scenarios.find((item) => item.id === selectedId) || scenarios[0];
  const baseline = memo.depth.layers.brief.slice(0, 4);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={`Scenarios · what-if pathways for this report · ${article.source}`}
        title={article.title}
        subtitle="Three possible pathways framed from the article you selected. Use them to test how the story could develop. They are structured discussion aids, not predictions."
        actions={
          <Link to={`/news/read?url=${encodeURIComponent(url)}`} className="btn">
            <ArrowLeft size={13} /> Back to article
          </Link>
        }
      />

      <section className="panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <div>
            <p className="eyebrow">Baseline from the article</p>
            <h3 className="mt-0.5 font-serif text-[19px] font-semibold">What the report says now</h3>
          </div>
          <span className="font-mono text-[10px] text-faint">{coverage.items.length} related sources</span>
        </div>
        <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_280px]">
          <ul className="space-y-2.5">
            {baseline.map((line, i) => (
              <li key={i} className="flex gap-2.5 font-serif text-[14px] leading-relaxed text-ink/90">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-amber" />{line}
              </li>
            ))}
          </ul>
          <div className="border-t border-line pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
            <p className="mono-label">Actors in this report</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {memo.actors.map((actor) => <span key={actor} className="chip chip-amber">{actor}</span>)}
            </div>
            <p className="mt-4 text-[11.5px] leading-snug text-faint">
              All pathway text is framed from this article’s headline, summary and detected actors. No external forecast is used.
            </p>
          </div>
        </div>
      </section>

      <section aria-label="Alternative pathways">
        <div className="mb-2 flex items-center justify-between">
          <p className="mono-label">Alternative pathways · {scenarios.length} for this article</p>
          <p className="hidden font-mono text-[9px] uppercase tracking-[0.08em] text-faint sm:block">Select a pathway to inspect it</p>
        </div>
        <div className="grid gap-3 lg:grid-cols-3">
          {scenarios.map((scenario) => {
            const active = scenario.id === selected?.id;
            return (
              <button
                key={scenario.id}
                type="button"
                onClick={() => setSelectedId(scenario.id)}
                aria-pressed={active}
                className={`relative overflow-hidden rounded border p-4 text-left transition-colors ${active ? 'border-amber bg-amber/[0.06]' : 'border-line bg-surface hover:border-amber/40'}`}
              >
                <span className={`absolute inset-x-0 top-0 h-[2px] ${active ? 'bg-amber' : 'bg-transparent'}`} />
                <div className="flex flex-wrap gap-1.5">
                  <span className={`chip ${TONE_CHIP[scenario.tone] || ''}`}>{scenario.tone}</span>
                  <span className="chip">{scenario.horizon}</span>
                </div>
                <h2 className="mt-2.5 font-serif text-[20px] font-semibold leading-tight">{scenario.title}</h2>
                <p className="mt-1.5 line-clamp-3 text-[12px] leading-relaxed text-muted">{scenario.summary}</p>
              </button>
            );
          })}
        </div>
      </section>

      {selected && (
        <section className="panel overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <p className="eyebrow flex items-center gap-1.5"><FlaskConical size={11} /> Selected pathway · {selected.horizon}</p>
            <h2 className="mt-1.5 font-serif text-[25px] font-semibold leading-tight">{selected.title}</h2>
            <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-muted">{selected.summary}</p>
          </div>
          <div className="flex items-start gap-2.5 bg-raised/60 px-5 py-3">
            <Sparkles size={14} className="mt-0.5 shrink-0 text-amber" />
            <p className="text-[12.5px] leading-relaxed text-ink/90"><span className="font-semibold">How it unfolds.</span> {selected.approach}</p>
          </div>
          <div className="grid gap-px bg-line md:grid-cols-2 xl:grid-cols-3">
            <div className="bg-surface px-5 py-4">
              <p className="eyebrow flex items-center gap-1.5"><ShieldAlert size={11} /> Likely consequences</p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-ink/90">{selected.consequences}</p>
            </div>
            <div className="bg-surface px-5 py-4">
              <p className="eyebrow flex items-center gap-1.5"><CircleDot size={11} /> Signals to watch</p>
              <ul className="mt-2.5 space-y-2">
                {selected.signals.map((signal) => (
                  <li key={signal} className="flex gap-2 text-[12.5px] leading-snug text-ink/85"><span className="mt-[7px] h-1 w-1 shrink-0 bg-amber" />{signal}</li>
                ))}
              </ul>
            </div>
            <div className="bg-surface px-5 py-4">
              <p className="eyebrow">Questions to ask</p>
              <ul className="mt-2.5 space-y-2">
                {selected.questions.map((question, i) => (
                  <li key={question} className="flex gap-2 text-[12.5px] leading-snug text-ink/85">
                    <span className="mt-[2px] font-mono text-[9px] text-faint">{String(i + 1).padStart(2, '0')}</span>{question}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
