import React, { useState, useEffect, useCallback } from 'react';
import { WordleGame } from './functions/FindWord';

interface GuessResult {
  [key: string]: 'right' | 'partial' | 'wrong';
}

interface Guess {
  word: string;
  result: GuessResult;
}

const Game: React.FC = () => {
  const [game] = useState(() => new WordleGame());
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [currentGuess, setCurrentGuess] = useState('');
  const [gameWon, setGameWon] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);

  const maxAttempts = 6;

  const handleSubmitGuess = useCallback(async () => {
    if (currentGuess.length !== 5 || gameOver || loading) return;

    setLoading(true);
    setError(null);

    try {
      const response = await game.submitGuess(currentGuess);

      if (typeof response === 'string') {
        setShake(true);
        setTimeout(() => setShake(false), 700);
        setLoading(false);
        return;
      }

      const newGuess: Guess = {
        word: currentGuess.toUpperCase(),
        result: response.result
      };

      setGuesses(prev => {
        const next = [...prev, newGuess];

        return next;
      });

      setCurrentGuess('');

      if (response.isCorrect) {
        setGameWon(true);
        setGameOver(true);
      } else if (guesses.length + 1 >= maxAttempts) {
        setGameOver(true);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [currentGuess, game, gameOver, loading, guesses.length]);

  const normalizeInput = (s: string) => {
    if (!s) return '';
    const replaced = s
      .replace(/æ/g, 'ae')
      .replace(/Æ/g, 'ae')
      .replace(/œ/g, 'oe')
      .replace(/Œ/g, 'oe');
    const normalized = replaced.normalize('NFKD').replace(/\p{Diacritic}/gu, '');
    const ascii = normalized.replace(/[^A-Za-z]/g, '');
    return ascii.toLowerCase();
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (gameOver) return;
      const key = event.key;
      if (key === 'Enter') {
        void handleSubmitGuess();
        return;
      }
      if (key === 'Backspace') {
        setCurrentGuess(prev => prev.slice(0, -1));
        return;
      }

      if (key.length === 1 && /[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]/u.test(key)) {
        const insert = normalizeInput(key);
        if (!insert) return;
        setCurrentGuess(prev => (prev + insert).slice(0, 5));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver, handleSubmitGuess]);

  const renderGuessRow = (guess: Guess, index: number) => (
    <div key={index} className="guess-row">
      {guess.word.split('').map((letter, letterIndex) => {
        const status = guess.result[letterIndex.toString()];
        return (
          <div key={letterIndex} className={`letter-box ${status} reveal`} style={{ animationDelay: `${letterIndex * 120}ms` }}>
            {letter}
          </div>
        );
      })}
    </div>
  );

  const renderCurrentGuess = () => (
    <div className={`guess-row current ${shake ? 'shake' : ''}`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="letter-box">
          {(currentGuess[index] || '').toUpperCase()}
        </div>
      ))}
    </div>
  );

  const renderEmptyRows = () => {
    const emptyRowsCount = maxAttempts - guesses.length - (gameOver ? 0 : 1);
    return Array.from({ length: emptyRowsCount }).map((_, index) => (
      <div key={`empty-${index}`} className="guess-row">
        {Array.from({ length: 5 }).map((_, letterIndex) => (
          <div key={letterIndex} className="letter-box empty"></div>
        ))}
      </div>
    ));
  };

  return (
    <div className="wordle-game">
      <main>
        <div className="game-board disable-selection">
          {guesses.map((guess, index) => renderGuessRow(guess, index))}
          {!gameOver && renderCurrentGuess()}
          {renderEmptyRows()}
        </div>

        {error && (
          <div className="error-message disable-selection">
            {error}
          </div>
        )}

        {gameOver && (
          <div className="game-over disable-selection">
            {gameWon ? (
              <h2>Félicitations! Vous avez trouvé le mot!</h2>
            ) : (
              <h2>Dommage! Essayez encore demain!</h2>
            )}
          </div>
        )}

        <div className="game-info disable-selection">
          <p>Tentatives: {guesses.length}/{maxAttempts}</p>
        </div>
      </main>
    </div>
  );
};

export default Game;