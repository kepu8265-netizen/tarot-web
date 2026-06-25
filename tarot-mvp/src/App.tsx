import { useMemo, useReducer, useCallback, useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { DrawController } from './components/DrawController';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GlowButton } from './components/GlowButton';
import { MysticBackground } from './components/MysticBackground';
import { ReadingPanel } from './components/ReadingPanel';
import { ReadingSpread } from './components/ReadingSpread';
import { ResultPanel } from './components/ResultPanel';
import { tarotDeck } from './data/tarotDeck';
import type { TarotTopic } from './data/topics';
import {
  createInitialFlowState,
  resetAllState,
  resetForRedrawState,
  resetReadingStateState,
  type ReadingFlowState
} from './engine/readingFlow';
import type { DrawnTarotCard } from './engine/drawCards';
import { Home } from './pages/Home';
import { TopicSelect } from './pages/TopicSelect';
import { postReadingStream } from './api/reading';
import { saveHistoryEntry, loadHistory, deleteHistoryEntry, clearHistory, type HistoryEntry } from './utils/storage';
import './styles.css';

// ==================== Reducer ====================

type Action =
  | { type: 'RESET_ALL' }
  | { type: 'RESET_READING' }
  | { type: 'RESET_FOR_REDRAW' }
  | { type: 'SET_STEP'; step: ReadingFlowState['step'] }
  | { type: 'SELECT_TOPIC'; topic: TarotTopic }
  | { type: 'SELECT_CARDS'; cards: DrawnTarotCard[] }
  | { type: 'REVEAL_CARD'; positionId: string }
  | { type: 'SET_LOADING'; loading: boolean }
  | { type: 'SET_AI_RESULT'; result: string }
  | { type: 'SET_ERROR'; error: string | null };

function flowReducer(state: ReadingFlowState, action: Action): ReadingFlowState {
  switch (action.type) {
    case 'RESET_ALL':
      return resetAllState(state, tarotDeck);
    case 'RESET_READING':
      return resetReadingStateState(state, tarotDeck);
    case 'RESET_FOR_REDRAW':
      return resetForRedrawState(state, tarotDeck);
    case 'SET_STEP':
      return { ...state, step: action.step };
    case 'SELECT_TOPIC':
      return { ...resetReadingStateState(state, tarotDeck), selectedTopic: action.topic, step: 'draw' };
    case 'SELECT_CARDS':
      return { ...state, selectedCards: action.cards, revealedCards: [], aiResult: '', error: null, loading: false };
    case 'REVEAL_CARD':
      if (state.revealedCards.includes(action.positionId)) return state;
      return { ...state, revealedCards: [...state.revealedCards, action.positionId] };
    case 'SET_LOADING':
      return { ...state, loading: action.loading, error: action.loading ? null : state.error };
    case 'SET_AI_RESULT':
      return { ...state, aiResult: action.result, loading: false, error: null, step: 'result' };
    case 'SET_ERROR':
      return { ...state, error: action.error, loading: false };
    default:
      return state;
  }
}

// ==================== Confirmation Dialog ====================

function ConfirmDialog({ message, onConfirm, onCancel }: { message: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 100, display: 'grid', placeItems: 'center',
        background: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(4px)'
      }}
      onClick={onCancel}
    >
      <div
        style={{
          background: 'var(--color-bg-soft)', border: '1px solid var(--color-gold)',
          borderRadius: 12, padding: '28px 32px', textAlign: 'center', maxWidth: 380,
          boxShadow: 'var(--glow-gold)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <p style={{ margin: '0 0 20px', lineHeight: 1.7 }}>{message}</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button className="glow-button glow-button-secondary" onClick={onCancel}><span>取消</span></button>
          <button className="glow-button" onClick={onConfirm}><span>确认</span></button>
        </div>
      </div>
    </div>
  );
}

// ==================== Navigate Redirect ====================

function NavigateRedirect({ to }: { to: string }) {
  const navigate = useNavigate();
  useEffect(() => { navigate(to, { replace: true }); }, [navigate, to]);
  return null;
}

// ==================== Draw Page ====================

function DrawPage({
  flow, dispatch, navigate
}: {
  flow: ReadingFlowState;
  dispatch: React.Dispatch<Action>;
  navigate: ReturnType<typeof useNavigate>;
}) {
  const [showConfirm, setShowConfirm] = useState(false);
  function handleHome() { setShowConfirm(true); }
  function confirmHome() { dispatch({ type: 'RESET_ALL' }); navigate('/'); }
  function handleSelectCards(cards: DrawnTarotCard[]) { dispatch({ type: 'SELECT_CARDS', cards }); }
  function handleReveal() {
    if (flow.selectedCards.length !== 3) return;
    dispatch({ type: 'SET_STEP', step: 'reveal' });
    navigate('/reveal');
  }

  return (
    <main className="reading-page draw-page">
      <MysticBackground />
      <header className="reading-header">
        <p>当前占卜方向：{flow.selectedTopic?.label}</p>
        <h1>滑动牌池，选择三张牌</h1>
        <span className="reading-hint">请在心中默念你的问题，然后凭直觉选择牌背。</span>
      </header>
      <DrawController
        deckCards={flow.deckCards}
        selectedCards={flow.selectedCards}
        onSelectCards={handleSelectCards}
        onReveal={handleReveal}
      />
      <div className="flow-actions">
        <GlowButton variant="secondary" onClick={handleHome}>返回首页</GlowButton>
      </div>
      {showConfirm && (
        <ConfirmDialog
          message="确定要返回首页吗？当前选牌进度将丢失。"
          onConfirm={confirmHome}
          onCancel={() => setShowConfirm(false)}
        />
      )}
    </main>
  );
}

// ==================== Reveal Page ====================

function RevealPage({
  flow, dispatch, navigate
}: {
  flow: ReadingFlowState;
  dispatch: React.Dispatch<Action>;
  navigate: ReturnType<typeof useNavigate>;
}) {
  const allRevealed = useMemo(
    () => flow.selectedCards.length === 3 && flow.selectedCards.every((card) => flow.revealedCards.includes(card.position.id)),
    [flow.selectedCards, flow.revealedCards]
  );
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmAction, setConfirmAction] = useState<() => void>(() => {});

  function handleRevealCard(positionId: string) { dispatch({ type: 'REVEAL_CARD', positionId }); }
  function handleResetForRedraw() { dispatch({ type: 'RESET_FOR_REDRAW' }); navigate('/draw'); }
  function handleChangeTopic() { dispatch({ type: 'RESET_READING' }); navigate('/topic'); }

  function handleHome() {
    setConfirmAction(() => () => { dispatch({ type: 'RESET_ALL' }); navigate('/'); });
    setShowConfirm(true);
  }
  function handleRedrawConfirm() {
    setConfirmAction(() => handleResetForRedraw);
    setShowConfirm(true);
  }
  function handleTopicConfirm() {
    setConfirmAction(() => handleChangeTopic);
    setShowConfirm(true);
  }

  async function handleAskAI() {
    const { selectedTopic, selectedCards } = flow;
    if (!selectedTopic || selectedCards.length !== 3) return;

    dispatch({ type: 'SET_LOADING', loading: true });
    dispatch({ type: 'SET_ERROR', error: null });

    try {
      const aborter = new AbortController();
      const finalText = await postReadingStream(
        selectedTopic,
        selectedCards,
        (text) => {
          // Update aiResult progressively
          flow.aiResult = text;
        },
        aborter.signal
      );

      // Set final result and save to history
      dispatch({ type: 'SET_AI_RESULT', result: finalText });

      const entry: HistoryEntry = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
        timestamp: Date.now(),
        topic: { id: selectedTopic.id, label: selectedTopic.label, description: selectedTopic.description },
        cards: selectedCards.map((c) => ({
          position: { id: c.position.id, name: c.position.name, hint: c.position.hint },
          card: { id: c.card.id, name: c.card.name },
          reversed: c.reversed
        })),
        reading: finalText
      };
      saveHistoryEntry(entry);
      navigate('/result');
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err instanceof Error ? err.message : 'AI解读失败' });
    }
  }

  return (
    <main className="reading-page">
      <MysticBackground />
      <header className="reading-header">
        <p>当前占卜方向：{flow.selectedTopic?.label}</p>
        <h1>过去 / 现在 / 未来</h1>
        <span className="reading-hint">点击牌背翻开，感受牌意显现。</span>
      </header>
      <ReadingSpread cards={flow.selectedCards} flippedIds={new Set(flow.revealedCards)} onFlip={handleRevealCard} />
      <ReadingPanel loading={flow.loading} reading="" error={flow.error || ''} onRead={handleAskAI} disabled={!allRevealed} />
      <div className="flow-actions">
        <GlowButton variant="secondary" onClick={handleRedrawConfirm} disabled={flow.loading}>重新抽牌</GlowButton>
        <GlowButton variant="secondary" onClick={handleTopicConfirm} disabled={flow.loading}>更换方向</GlowButton>
        <GlowButton variant="secondary" onClick={handleHome} disabled={flow.loading}>返回首页</GlowButton>
      </div>
      {showConfirm && (
        <ConfirmDialog
          message="确定要离开当前翻牌页吗？已翻开的牌面将丢失。"
          onConfirm={confirmAction}
          onCancel={() => setShowConfirm(false)}
        />
      )}
    </main>
  );
}

// ==================== Result Page ====================

function ResultPage({
  flow, dispatch, navigate
}: {
  flow: ReadingFlowState;
  dispatch: React.Dispatch<Action>;
  navigate: ReturnType<typeof useNavigate>;
}) {
  async function handleAskAI() {
    const { selectedTopic, selectedCards } = flow;
    if (!selectedTopic || selectedCards.length !== 3) return;

    dispatch({ type: 'SET_LOADING', loading: true });
    dispatch({ type: 'SET_ERROR', error: null });
    dispatch({ type: 'SET_AI_RESULT', result: '' });

    try {
      const aborter = new AbortController();
      const finalText = await postReadingStream(
        selectedTopic,
        selectedCards,
        (text) => {
          dispatch({ type: 'SET_AI_RESULT', result: text });
        },
        aborter.signal
      );
      dispatch({ type: 'SET_AI_RESULT', result: finalText });

      const entry: HistoryEntry = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
        timestamp: Date.now(),
        topic: { id: selectedTopic.id, label: selectedTopic.label, description: selectedTopic.description },
        cards: selectedCards.map((c) => ({
          position: { id: c.position.id, name: c.position.name, hint: c.position.hint },
          card: { id: c.card.id, name: c.card.name },
          reversed: c.reversed
        })),
        reading: finalText
      };
      saveHistoryEntry(entry);
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err instanceof Error ? err.message : 'AI解读失败' });
    }
  }

  function handleRedraw() { dispatch({ type: 'RESET_FOR_REDRAW' }); navigate('/draw'); }
  function handleChangeTopic() { dispatch({ type: 'RESET_READING' }); navigate('/topic'); }
  function handleHome() { dispatch({ type: 'RESET_ALL' }); navigate('/'); }

  return (
    <main className="reading-page">
      <MysticBackground />
      <ResultPanel
        selectedTopic={flow.selectedTopic!}
        cards={flow.selectedCards}
        aiResult={flow.aiResult}
        error={flow.error}
        loading={flow.loading}
        onAskAI={handleAskAI}
        onRedraw={handleRedraw}
        onChangeTopic={handleChangeTopic}
        onHome={handleHome}
      />
    </main>
  );
}

// ==================== History Page ====================

function HistoryPage({ onClose }: { onClose: () => void }) {
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());

  function handleDelete(id: string) {
    deleteHistoryEntry(id);
    setHistory(loadHistory());
  }

  function handleClear() {
    clearHistory();
    setHistory([]);
  }

  return (
    <main className="reading-page">
      <MysticBackground />
      <div style={{ maxWidth: 860, margin: '0 auto', position: 'relative', zIndex: 10 }}>
        <header style={{ textAlign: 'center', marginBottom: 28 }}>
          <h1 style={{ color: 'var(--color-gold)', textShadow: 'var(--glow-gold)' }}>历史解读</h1>
          <p style={{ color: 'var(--color-muted)' }}>过往的牌阵与解读，供你回顾。</p>
        </header>
        {history.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--color-muted)' }}>暂无历史记录。</p>
        ) : (
          <>
            <div style={{ display: 'grid', gap: 16 }}>
              {history.map((entry) => (
                <article
                  key={entry.id}
                  style={{
                    padding: 20,
                    border: '1px solid rgba(244,198,107,0.22)',
                    borderRadius: 8,
                    background: 'rgba(7,7,20,0.66)',
                    backdropFilter: 'blur(10px)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <strong style={{ color: 'var(--color-gold)' }}>{entry.topic.label}</strong>
                    <small style={{ color: 'var(--color-muted)' }}>
                      {new Date(entry.timestamp).toLocaleDateString('zh-CN', {
                        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </small>
                  </div>
                  <div style={{ display: 'flex', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
                    {entry.cards.map((c, i) => (
                      <span key={i} style={{ color: 'var(--color-muted)', fontSize: 14 }}>
                        {c.position.name}: {c.card.name}（{c.reversed ? '逆位' : '正位'}）
                      </span>
                    ))}
                  </div>
                  <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, color: 'var(--color-text)', fontSize: 14 }}>
                    {entry.reading.slice(0, 200)}{entry.reading.length > 200 ? '...' : ''}
                  </div>
                  <div style={{ marginTop: 12, textAlign: 'right' }}>
                    <GlowButton variant="secondary" onClick={() => handleDelete(entry.id)}>删除</GlowButton>
                  </div>
                </article>
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: 20 }}>
              <GlowButton variant="secondary" onClick={handleClear}>清空全部历史</GlowButton>
            </div>
          </>
        )}
        <div className="flow-actions">
          <GlowButton variant="secondary" onClick={onClose}>返回首页</GlowButton>
        </div>
      </div>
    </main>
  );
}

// ==================== App ====================

function AppRoutes() {
  const [flow, dispatch] = useReducer(flowReducer, tarotDeck, (deck) => createInitialFlowState(deck));
  const navigate = useNavigate();

  return (
    <ErrorBoundary>
      <Routes>
        <Route
          path="/"
          element={
            <Home
              onStart={() => { dispatch({ type: 'RESET_ALL' }); navigate('/topic'); }}
              onHistory={() => navigate('/history')}
            />
          }
        />
        <Route
          path="/topic"
          element={
            <TopicSelect
              selectedTopic={flow.selectedTopic}
              onTopicSelect={(topic) => { dispatch({ type: 'SELECT_TOPIC', topic }); navigate('/draw'); }}
              onHome={() => { dispatch({ type: 'RESET_ALL' }); navigate('/'); }}
            />
          }
        />
        <Route
          path="/draw"
          element={
            flow.selectedTopic
              ? <DrawPage flow={flow} dispatch={dispatch} navigate={navigate} />
              : <NavigateRedirect to="/topic" />
          }
        />
        <Route
          path="/reveal"
          element={
            flow.selectedCards.length === 3
              ? <RevealPage flow={flow} dispatch={dispatch} navigate={navigate} />
              : <NavigateRedirect to="/draw" />
          }
        />
        <Route
          path="/result"
          element={
            flow.selectedTopic
              ? <ResultPage flow={flow} dispatch={dispatch} navigate={navigate} />
              : <NavigateRedirect to="/" />
          }
        />
        <Route
          path="/history"
          element={<HistoryPage onClose={() => navigate('/')} />}
        />
        <Route path="*" element={<NavigateRedirect to="/" />} />
      </Routes>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
