import { useRef, useState, type PointerEvent } from 'react';
import { Card } from './Card';
import type { TarotCardInfo } from '../data/tarotDeck';

type SwipeDeckProps = {
  cards: TarotCardInfo[];
  selectedIds: Set<number>;
  disabled: boolean;
  onSelect: (card: TarotCardInfo) => void;
};

export function SwipeDeck({ cards, selectedIds, disabled, onSelect }: SwipeDeckProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const hasDraggedRef = useRef(false);
  const [dragging, setDragging] = useState(false);
  const DRAG_THRESHOLD = 5;

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    const container = scrollRef.current;

    if (!container || disabled || (event.pointerType === 'mouse' && event.button !== 0)) {
      return;
    }

    hasDraggedRef.current = false;
    isDraggingRef.current = true;
    startXRef.current = event.clientX;
    scrollLeftRef.current = container.scrollLeft;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const container = scrollRef.current;

    if (!container || !isDraggingRef.current) {
      return;
    }

    const dx = event.clientX - startXRef.current;

    if (Math.abs(dx) > DRAG_THRESHOLD) {
      hasDraggedRef.current = true;
      container.scrollLeft = scrollLeftRef.current - dx;
    }
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    isDraggingRef.current = false;
    setDragging(false);
  }

  function handleSelectCard(card: TarotCardInfo) {
    if (hasDraggedRef.current) return;
    if (disabled || selectedIds.size >= 3 || selectedIds.has(card.id)) {
      return;
    }

    onSelect(card);
  }

  return (
    <section className="swipe-deck-section" aria-label="滑动牌池">
      <div className="swipe-deck-copy">
        <span>滑动牌池</span>
        <p>左右拖动浏览牌阵，点击卡牌下方的“选择此牌”。</p>
      </div>
      <div
        className={`swipe-deck deck-scroll ${dragging ? 'dragging' : ''}`}
        role="list"
        ref={scrollRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
      >
        {cards.map((card, index) => (
          <Card
            key={card.id}
            card={card}
            selected={selectedIds.has(card.id)}
            disabled={disabled}
            index={index}
            onSelect={handleSelectCard}
          />
        ))}
      </div>
    </section>
  );
}
