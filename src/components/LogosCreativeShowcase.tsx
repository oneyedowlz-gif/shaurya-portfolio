import { useCallback, useEffect, useRef, useState } from 'react';
import type { GraphicItem } from '../data/portfolio';
import type { LightboxImage } from './Lightbox';
import { OpheliaBentoModal } from './OpheliaBentoCard';
import { SilkPosterRow } from './SilkPosterRow';

interface LogosCreativeShowcaseProps {
  logos: GraphicItem[];
  onPreviewImage: (item: LightboxImage) => void;
}

export function LogosCreativeShowcase({ logos, onPreviewImage }: LogosCreativeShowcaseProps) {
  const [bentoOpen, setBentoOpen] = useState(false);
  const [bentoClosing, setBentoClosing] = useState(false);

  const openTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const enteredBoardRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (openTimerRef.current !== undefined) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = undefined;
    }
    if (closeTimerRef.current !== undefined) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = undefined;
    }
  }, []);

  const openBentoNow = useCallback(() => {
    clearTimers();
    setBentoClosing(false);
    setBentoOpen(true);
  }, [clearTimers]);

  const closeBento = useCallback(() => {
    clearTimers();
    setBentoClosing(true);
    closeTimerRef.current = setTimeout(() => {
      setBentoOpen(false);
      setBentoClosing(false);
      enteredBoardRef.current = false;
    }, 220);
  }, [clearTimers]);

  useEffect(() => clearTimers, [clearTimers]);

  const handleHoverLogo = useCallback(
    (item: GraphicItem | null) => {
      if (item?.id === 'logo-ophelia') {
        clearTimers();
        setBentoClosing(false);
        // Smoothly let Ophelia's silk poster unfurl & rise forward, then bloom the 8-tile Ophelia Brand Bento!
        openTimerRef.current = setTimeout(() => {
          setBentoOpen(true);
        }, 280);
      } else {
        if (openTimerRef.current !== undefined) {
          clearTimeout(openTimerRef.current);
          openTimerRef.current = undefined;
        }
      }
    },
    [clearTimers],
  );

  const handleSelectItem = useCallback(
    (item: GraphicItem) => {
      if (item.id === 'logo-ophelia') {
        openBentoNow();
        return;
      }
      onPreviewImage({
        src: item.image,
        title: item.title,
        subtitle: `${item.category} · ${item.subtitle}`,
      });
    },
    [onPreviewImage, openBentoNow],
  );

  return (
    <div className="relative bg-[#fefefe]">
      {/* ALL 8 Floating Billowing Silk Logos in 1 Single Horizontal Line (starting with Ophelia) */}
      <SilkPosterRow
        eyebrow="Logos collection"
        scriptTitle="Selected brand identities"
        items={logos}
        seedOffset={0}
        onSelectItem={handleSelectItem}
        onHoverItem={handleHoverLogo}
      />

      {/* Choreographed 8-Tile Ophelia Brand Bento Modal (blooms on hover or click of Ophelia) */}
      <OpheliaBentoModal
        open={bentoOpen}
        closing={bentoClosing}
        onClose={closeBento}
        onBoardEnter={() => {
          enteredBoardRef.current = true;
          clearTimers();
          setBentoClosing(false);
        }}
        onBoardLeave={() => {
          enteredBoardRef.current = false;
          clearTimers();
          closeTimerRef.current = setTimeout(() => {
            closeBento();
          }, 240);
        }}
        onPreviewImage={onPreviewImage}
      />
    </div>
  );
}
