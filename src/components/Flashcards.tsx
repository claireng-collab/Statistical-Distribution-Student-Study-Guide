import React, { useState } from 'react';
import { FLASHCARD_BANK } from '../data/flashcardBank';
import { DistributionId } from '../lib/distributions';
import { RCodeCallout } from './RCodeCallout';
import {
  CheckCircle2,
  XCircle,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Award,
  Zap,
} from 'lucide-react';

export const Flashcards: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, DistributionId>>({});
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [filterReviewOnly, setFilterReviewOnly] = useState<boolean>(false);

  const activeDeck = filterReviewOnly
    ? FLASHCARD_BANK.filter((c) => favorites[c.id])
    : FLASHCARD_BANK;

  // Handle empty deck when filtering
  if (activeDeck.length === 0) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
        <Bookmark size={40} color="#94a3b8" style={{ margin: '0 auto 1rem' }} />
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
          No cards marked for review yet
        </h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          Click the bookmark icon on any card during study to review it here.
        </p>
        <button
          onClick={() => setFilterReviewOnly(false)}
          className="nav-tab-btn active"
          style={{ margin: '0 auto', border: '1px solid var(--primary-border)' }}
        >
          Return to All Cards
        </button>
      </div>
    );
  }

  const currentCard = activeDeck[currentIndex] || activeDeck[0];
  const userAnswer = selectedAnswers[currentCard.id];
  const isAnswered = userAnswer !== undefined;
  const isCorrect = userAnswer === currentCard.correctId;

  // Calculate score across all answered cards
  const answeredCardIds = Object.keys(selectedAnswers);
  const correctCount = answeredCardIds.filter(
    (id) => selectedAnswers[id] === FLASHCARD_BANK.find((c) => c.id === id)?.correctId
  ).length;

  const handleSelectOption = (optionId: DistributionId) => {
    if (isAnswered) return; // Prevent changing after submission
    setSelectedAnswers((prev) => ({ ...prev, [currentCard.id]: optionId }));
  };

  const handleToggleFavorite = () => {
    setFavorites((prev) => ({
      ...prev,
      [currentCard.id]: !prev[currentCard.id],
    }));
  };

  const handleNext = () => {
    if (currentIndex < activeDeck.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setCurrentIndex(0);
  };

  return (
    <div style={{ maxWidth: 840, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Quiz Progress & Score Bar */}
      <div className="card" style={{ padding: '0.9rem 1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Award size={20} color="#2563eb" />
            <div>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                Scenario Concept Mastery:
              </span>{' '}
              <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>
                {correctCount} / {answeredCardIds.length} correct
              </strong>
              {answeredCardIds.length > 0 && (
                <span style={{ fontSize: '0.8rem', color: 'var(--accent-emerald)', marginLeft: '0.5rem', fontWeight: 600 }}>
                  ({Math.round((correctCount / answeredCardIds.length) * 100)}%)
                </span>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => setFilterReviewOnly(!filterReviewOnly)}
              className={`nav-tab-btn ${filterReviewOnly ? 'active' : ''}`}
              style={{ border: '1px solid var(--border-light)', fontSize: '0.8rem' }}
            >
              <Bookmark size={14} color={filterReviewOnly ? '#2563eb' : '#64748b'} />
              <span>{filterReviewOnly ? 'Show All' : 'Review Marked Only'}</span>
            </button>
            <button
              onClick={handleResetQuiz}
              className="nav-tab-btn"
              style={{ border: '1px solid var(--border-light)', fontSize: '0.8rem' }}
              title="Reset all quiz responses"
            >
              <RotateCcw size={14} />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div style={{ width: '100%', height: 6, background: '#e2e8f0', borderRadius: 999, marginTop: '0.75rem', overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${((currentIndex + 1) / activeDeck.length) * 100}%`,
              background: 'linear-gradient(90deg, #2563eb, #7c3aed)',
              transition: 'width 0.2s ease',
            }}
          />
        </div>
      </div>

      {/* Main Flashcard Container */}
      <div className="card" style={{ padding: '1.75rem' }}>
        {/* Card Header: Category & Favorite Bookmark */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="badge badge-blue">
              <Zap size={12} />
              {currentCard.category}
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Card {currentIndex + 1} of {activeDeck.length}
            </span>
          </div>

          <button
            onClick={handleToggleFavorite}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: favorites[currentCard.id] ? 'var(--accent-rose)' : '#64748b',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              fontSize: '0.8rem',
              fontWeight: 500,
            }}
          >
            <Bookmark size={18} fill={favorites[currentCard.id] ? 'var(--accent-rose)' : 'none'} />
            <span>{favorites[currentCard.id] ? 'Needs Review' : 'Mark for Review'}</span>
          </button>
        </div>

        {/* Scenario Narrative */}
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.75rem' }}>
          {currentCard.title}
        </h2>
        <div
          style={{
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-sm)',
            padding: '1rem 1.25rem',
            fontSize: '0.95rem',
            lineHeight: 1.6,
            color: 'var(--text-main)',
            marginBottom: '1.5rem',
          }}
        >
          {currentCard.scenario}
        </div>

        {/* Question Prompt */}
        <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
          Which probability distribution best models this data-generating process?
        </div>

        {/* Multiple Choice Options */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
          {currentCard.options.map((opt) => {
            const isChosen = userAnswer === opt.id;
            const isThisCorrect = opt.id === currentCard.correctId;

            let buttonStyle: React.CSSProperties = {
              padding: '0.9rem 1rem',
              borderRadius: 'var(--radius-sm)',
              border: '1.5px solid var(--border-medium)',
              background: '#ffffff',
              fontSize: '0.9rem',
              fontWeight: 600,
              textAlign: 'left',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: isAnswered ? 'default' : 'pointer',
              transition: 'all 0.15s ease',
            };

            if (isAnswered) {
              if (isThisCorrect) {
                buttonStyle.background = '#f0fdf4';
                buttonStyle.borderColor = 'var(--accent-emerald)';
                buttonStyle.color = '#166534';
              } else if (isChosen && !isThisCorrect) {
                buttonStyle.background = '#fef2f2';
                buttonStyle.borderColor = 'var(--accent-rose)';
                buttonStyle.color = '#991b1b';
              } else {
                buttonStyle.opacity = 0.55;
              }
            } else if (isChosen) {
              buttonStyle.borderColor = 'var(--primary)';
              buttonStyle.background = 'var(--primary-light)';
            }

            return (
              <button
                key={opt.id}
                onClick={() => handleSelectOption(opt.id)}
                style={buttonStyle}
                disabled={isAnswered}
              >
                <span>{opt.label}</span>
                {isAnswered && isThisCorrect && <CheckCircle2 size={18} color="var(--accent-emerald)" />}
                {isAnswered && isChosen && !isThisCorrect && <XCircle size={18} color="var(--accent-rose)" />}
              </button>
            );
          })}
        </div>

        {/* Feedback & Explanation Section (Revealed after answer) */}
        {isAnswered && (
          <div
            style={{
              background: isCorrect ? '#f0fdf4' : '#fffbeb',
              border: `1px solid ${isCorrect ? '#bbf7d0' : '#fde68a'}`,
              borderRadius: 'var(--radius-md)',
              padding: '1.25rem',
              marginTop: '1rem',
              animation: 'fadeIn 0.2s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              {isCorrect ? (
                <>
                  <CheckCircle2 size={20} color="var(--accent-emerald)" />
                  <span style={{ fontSize: '1rem', fontWeight: 700, color: '#166534' }}>
                    Correct! This is a {currentCard.options.find((o) => o.id === currentCard.correctId)?.label}.
                  </span>
                </>
              ) : (
                <>
                  <XCircle size={20} color="var(--accent-rose)" />
                  <span style={{ fontSize: '1rem', fontWeight: 700, color: '#991b1b' }}>
                    Incorrect. The target distribution is{' '}
                    {currentCard.options.find((o) => o.id === currentCard.correctId)?.label}.
                  </span>
                </>
              )}
            </div>

            <p style={{ fontSize: '0.88rem', color: isCorrect ? '#14532d' : '#78350f', lineHeight: 1.5, marginBottom: '0.85rem' }}>
              {currentCard.explanation}
            </p>

            {/* Diagnostic Signals Checklist */}
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.35rem' }}>
                Key Diagnostic Signals in the Scenario:
              </div>
              <ul style={{ paddingLeft: '1.2rem', fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                {currentCard.keySignals.map((signal, i) => (
                  <li key={i}>{signal}</li>
                ))}
              </ul>
            </div>

            {/* R Simulation Generator Callout */}
            <RCodeCallout
              code={currentCard.simulationCode}
              explanation="Generates realistic simulation data and verifies theoretical properties in R based on the scenario."
              title="Applied R Simulation Syntax"
            />
          </div>
        )}

        {/* Navigation Buttons: Prev / Next */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.75rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="nav-tab-btn"
            style={{
              border: '1px solid var(--border-light)',
              opacity: currentIndex === 0 ? 0.4 : 1,
              cursor: currentIndex === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            <ChevronLeft size={16} />
            <span>Previous Card</span>
          </button>

          <button
            onClick={handleNext}
            disabled={currentIndex === activeDeck.length - 1}
            className="nav-tab-btn active"
            style={{
              opacity: currentIndex === activeDeck.length - 1 ? 0.4 : 1,
              cursor: currentIndex === activeDeck.length - 1 ? 'not-allowed' : 'pointer',
              border: '1px solid var(--primary-border)',
            }}
          >
            <span>Next Card</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
