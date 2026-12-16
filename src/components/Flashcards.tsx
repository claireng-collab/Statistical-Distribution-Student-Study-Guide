import React, { useMemo, useState } from 'react';
import {
  Bar,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, Bookmark, ChevronLeft, ChevronRight, RotateCcw, Zap } from 'lucide-react';
import { FLASHCARD_BANK, Flashcard } from '../data/flashcardBank';
import { DistributionId, computePdf, computeQuantile, ParamValues } from '../lib/distributions';
import { RCodeCallout } from './RCodeCallout';

const discreteIds = new Set<DistributionId>([
  'bernoulli',
  'binomial',
  'poisson',
  'negative_binomial',
  'geometric',
  'uniform_discrete',
]);

function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function defaultParameters(id: DistributionId): ParamValues {
  const defaults: Record<DistributionId, ParamValues> = {
    bernoulli: { p: 0.5 },
    binomial: { n: 20, p: 0.5 },
    poisson: { lambda: 4 },
    negative_binomial: { r: 5, p: 0.5 },
    geometric: { p: 0.3 },
    normal: { mean: 0, sd: 1 },
    exponential: { rate: 1 },
    uniform_continuous: { a: 0, b: 10 },
    uniform_discrete: { a: 1, b: 6 },
    gamma: { shape: 2, rate: 1 },
  };
  return defaults[id];
}

function makeSimulationData(card: Flashcard) {
  const params = card.parameters ?? defaultParameters(card.correctId);
  const sampleSize = 300;
  let seed = [...card.id].reduce((value, char) => (value * 31 + char.charCodeAt(0)) >>> 0, 17);
  const random = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const values = Array.from({ length: sampleSize }, () =>
    computeQuantile(card.correctId, random(), params),
  );

  if (discreteIds.has(card.correctId)) {
    const counts = new Map<number, number>();
    values.forEach((value) => {
      const x = Math.round(value);
      counts.set(x, (counts.get(x) ?? 0) + 1);
    });
    const min = Math.max(0, Math.min(...counts.keys()) - 1);
    const max = Math.max(...counts.keys()) + 1;
    return Array.from({ length: max - min + 1 }, (_, index) => {
      const x = min + index;
      return {
        x,
        simulated: counts.get(x) ?? 0,
        theoretical: sampleSize * computePdf(card.correctId, x, params),
      };
    });
  }

  let min = Math.min(...values);
  let max = Math.max(...values);
  if (card.correctId === 'uniform_continuous') {
    min = params.a ?? 0;
    max = params.b ?? 10;
  }
  if (card.correctId === 'exponential') max = Math.max(max, (params.rate ?? 1) > 0 ? 5 / (params.rate ?? 1) : 5);
  if (card.correctId === 'gamma') max = Math.max(max, (params.shape ?? 2) * 2.5 / (params.rate ?? 1));
  const binCount = 24;
  const width = (max - min) / binCount;
  const bins = Array.from({ length: binCount }, (_, index) => {
    const start = min + index * width;
    const center = start + width / 2;
    return {
      x: Number(center.toFixed(2)),
      start,
      end: start + width,
      simulated: 0,
      theoretical: sampleSize * width * computePdf(card.correctId, center, params),
    };
  });
  values.forEach((value) => {
    const index = Math.min(binCount - 1, Math.max(0, Math.floor((value - min) / width)));
    bins[index].simulated += 1;
  });
  return bins;
}

export const Flashcards: React.FC = () => {
  const [initialDeck] = useState(() => shuffled(FLASHCARD_BANK).slice(0, 10));
  const [activeDeck, setActiveDeck] = useState<Flashcard[]>(initialDeck);
  const [usedCardIds, setUsedCardIds] = useState<Set<string>>(
    () => new Set(initialDeck.map((card) => card.id)),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, DistributionId>>({});
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [filterReviewOnly, setFilterReviewOnly] = useState(false);
  const [setNumber, setSetNumber] = useState(1);
  const [showCompletionDialog, setShowCompletionDialog] = useState(false);

  const reviewDeck = useMemo(
    () => FLASHCARD_BANK.filter((card) => flags[card.id]),
    [flags],
  );
  const deck = filterReviewOnly ? reviewDeck : activeDeck;
  const currentCard = deck[currentIndex] ?? deck[0];
  const isComplete = activeDeck.every((card) => selectedAnswers[card.id] !== undefined);

  if (!currentCard) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
        <Bookmark size={40} color="#94a3b8" style={{ margin: '0 auto 1rem' }} />
        <h3 style={{ marginBottom: '0.5rem' }}>No cards marked for review yet</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          Mark a card that you want to study again.
        </p>
        <button
          className="nav-tab-btn active"
          onClick={() => setFilterReviewOnly(false)}
          style={{ margin: '0 auto' }}
        >
          Return to Set
        </button>
      </div>
    );
  }

  const userAnswer = selectedAnswers[currentCard.id];
  const isAnswered = userAnswer !== undefined;
  const isCorrect = userAnswer === currentCard.correctId;
  const setCorrectCount = activeDeck.filter(
    (card) => selectedAnswers[card.id] === card.correctId,
  ).length;
  const setAnsweredCount = activeDeck.filter(
    (card) => selectedAnswers[card.id] !== undefined,
  ).length;
  const graphData = useMemo(() => makeSimulationData(currentCard), [currentCard]);

  const startNextSet = () => {
    if (!isComplete) return;
    const unseen = FLASHCARD_BANK.filter((card) => !usedCardIds.has(card.id));
    const source = unseen.length >= 10
      ? unseen
      : FLASHCARD_BANK;
    const nextDeck = shuffled(source).slice(0, 10);
    setActiveDeck(nextDeck);
    setUsedCardIds(
      unseen.length >= 10
        ? new Set([...usedCardIds, ...nextDeck.map((card) => card.id)])
        : new Set(nextDeck.map((card) => card.id)),
    );
    setCurrentIndex(0);
    setFilterReviewOnly(false);
    setShowCompletionDialog(false);
    setSetNumber((number) => number + 1);
  };

  const resetSet = () => {
    const nextAnswers = { ...selectedAnswers };
    activeDeck.forEach((card) => delete nextAnswers[card.id]);
    setSelectedAnswers(nextAnswers);
    setCurrentIndex(0);
    setShowCompletionDialog(false);
  };

  const handleAnswer = (answer: DistributionId) => {
    const nextAnswers = { ...selectedAnswers, [currentCard.id]: answer };
    setSelectedAnswers(nextAnswers);
    if (!filterReviewOnly && activeDeck.every((card) => nextAnswers[card.id] !== undefined)) {
      setShowCompletionDialog(true);
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.55rem', marginBottom: '0.35rem' }}>Concept Flashcards</h1>
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>
          Try It! Practice identifying which distribution should be used for each scenario described.
        </p>
      </div>

      <div className="card" style={{ padding: '0.9rem 1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
              <Award size={18} color="#2563eb" />
              <strong>Set {setNumber}</strong>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                {setCorrectCount} correct / {setAnsweredCount} answered
              </span>
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              {isComplete ? 'Set complete. You can start the next set.' : 'Answer all 10 cards to unlock the next set.'}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              className={`nav-tab-btn ${filterReviewOnly ? 'active' : ''}`}
              onClick={() => {
                setFilterReviewOnly((value) => !value);
                setCurrentIndex(0);
              }}
            >
              <Bookmark size={14} />
              {filterReviewOnly ? 'Back to Set' : `Review Marked (${Object.values(flags).filter(Boolean).length})`}
            </button>
            <button className="nav-tab-btn" onClick={resetSet} title="Reset responses in the current set">
              <RotateCcw size={14} />
              Reset Set
            </button>
          </div>
        </div>
        <div style={{ height: 6, background: '#e2e8f0', borderRadius: 999, marginTop: '0.75rem', overflow: 'hidden' }}>
          <div style={{
            height: '100%',
            width: `${((currentIndex + 1) / deck.length) * 100}%`,
            background: 'linear-gradient(90deg, #2563eb, #7c3aed)',
            transition: 'width 0.2s ease',
          }} />
        </div>
      </div>

      <div className="card" style={{ padding: '1.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="badge badge-blue"><Zap size={12} />{currentCard.category}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              Card {currentIndex + 1} of {deck.length}
            </span>
          </div>
          <button
            onClick={() => setFlags((prev) => ({ ...prev, [currentCard.id]: !prev[currentCard.id] }))}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: flags[currentCard.id] ? '#e11d48' : '#64748b' }}
          >
            <Bookmark size={18} fill={flags[currentCard.id] ? '#e11d48' : 'none'} />
          </button>
        </div>

        <h2 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>{currentCard.title}</h2>
        <div style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', padding: '1rem', marginBottom: '1.5rem', lineHeight: 1.6 }}>
          {currentCard.scenario}
        </div>
        <div style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.75rem' }}>
          Which probability distribution best models this random variable?
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
          {currentCard.options.map((option) => {
            const chosen = userAnswer === option.id;
            const correctOption = option.id === currentCard.correctId;
            let style: React.CSSProperties = {
              padding: '0.9rem 1rem',
              borderRadius: 'var(--radius-sm)',
              border: '1.5px solid var(--border-medium)',
              background: '#fff',
              fontWeight: 600,
              textAlign: 'left',
              cursor: isAnswered ? 'default' : 'pointer',
            };
            if (isAnswered && correctOption) style = { ...style, background: '#f0fdf4', borderColor: '#10b981', color: '#166534' };
            if (isAnswered && chosen && !correctOption) style = { ...style, background: '#fef2f2', borderColor: '#e11d48', color: '#991b1b' };
            if (isAnswered && !chosen && !correctOption) style = { ...style, opacity: 0.55 };
            return (
              <button
                key={option.id}
                disabled={isAnswered}
                onClick={() => handleAnswer(option.id)}
                style={style}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div style={{ background: isCorrect ? '#f0fdf4' : '#fffbeb', border: `1px solid ${isCorrect ? '#bbf7d0' : '#fde68a'}`, borderRadius: 'var(--radius-md)', padding: '1.25rem' }}>
            <strong style={{ color: isCorrect ? '#166534' : '#991b1b' }}>
              {isCorrect ? 'Correct!' : 'Incorrect.'} The target is{' '}
              {currentCard.options.find((option) => option.id === currentCard.correctId)?.label}.
            </strong>
            <p style={{ lineHeight: 1.5, margin: '0.75rem 0' }}>{currentCard.explanation}</p>
            <div style={{ fontSize: '0.85rem', marginBottom: '0.75rem' }}>
              <strong>Diagnostic signals:</strong>
              <ul style={{ margin: '0.35rem 0 0', paddingLeft: '1.25rem' }}>
                {currentCard.keySignals.map((signal) => <li key={signal}>{signal}</li>)}
              </ul>
            </div>

            <div style={{ height: 240, background: '#fff', borderRadius: 8, border: '1px solid var(--border-light)', padding: '0.5rem' }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={graphData} margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
                  <XAxis dataKey="x" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="simulated" fill="#93c5fd" name="Simulated values" />
                  <Line type="monotone" dataKey="theoretical" stroke="#7c3aed" strokeWidth={2} dot={false} name="Theoretical distribution" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <RCodeCallout
              code={currentCard.simulationCode}
              explanation="This R code parameterizes the distribution and generates realistic scenario data."
              title="Applied R Simulation Syntax"
            />
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', marginTop: '1.75rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
          <button
            className="nav-tab-btn"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))}
          >
            <ChevronLeft size={16} /> Previous Card
          </button>
          {filterReviewOnly ? (
            <button
              className="nav-tab-btn active"
              disabled={currentIndex === deck.length - 1}
              onClick={() => setCurrentIndex((index) => Math.min(deck.length - 1, index + 1))}
            >
              Next Card <ChevronRight size={16} />
            </button>
          ) : currentIndex === activeDeck.length - 1 ? (
            <button className="nav-tab-btn active" disabled={!isComplete} onClick={startNextSet}>
              {isComplete ? 'Start Next Set' : 'Answer All 10'} <ChevronRight size={16} />
            </button>
          ) : (
            <button
              className="nav-tab-btn active"
              onClick={() => setCurrentIndex((index) => index + 1)}
            >
              Next Card <ChevronRight size={16} />
            </button>
          )}
        </div>
      </div>

      {showCompletionDialog && isComplete && (
        <div
          role="presentation"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            display: 'grid',
            placeItems: 'center',
            padding: '1rem',
            background: 'rgba(15, 23, 42, 0.55)',
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="flashcard-completion-title"
            className="card"
            style={{
              width: 'min(100%, 480px)',
              padding: '2rem',
              textAlign: 'center',
              boxShadow: '0 24px 60px rgba(15, 23, 42, 0.25)',
            }}
          >
            <Award size={38} color="#2563eb" style={{ margin: '0 auto 0.75rem' }} />
            <h2 id="flashcard-completion-title" style={{ margin: '0 0 0.5rem' }}>
              Congratulations!
            </h2>
            <p style={{ color: 'var(--text-muted)', margin: '0 0 1.5rem' }}>
              You finished Set {setNumber}.
            </p>
            <div style={{ fontSize: '1.2rem', marginBottom: '1.5rem' }}>
              Your score: <strong>{setCorrectCount} / {activeDeck.length}</strong>
              <span style={{ color: 'var(--text-muted)', marginLeft: '0.4rem' }}>
                ({Math.round((setCorrectCount / activeDeck.length) * 100)}%)
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                className="nav-tab-btn"
                onClick={() => {
                  setShowCompletionDialog(false);
                  setFilterReviewOnly(false);
                  setCurrentIndex(0);
                }}
                style={{ border: '1px solid var(--border-light)' }}
              >
                Review This Set
              </button>
              <button
                className="nav-tab-btn active"
                onClick={startNextSet}
                style={{ border: '1px solid var(--primary-border)' }}
              >
                Move to Next Set <ChevronRight size={16} />
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
