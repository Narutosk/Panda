import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Music,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface MusicPlayerProps {
  trackTitle: string;
  artistSubtitle: string;
  isPlaying: boolean;
  isMuted: boolean;
  onTogglePlay: () => void;
  onToggleMute: () => void;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({
  trackTitle,
  artistSubtitle,
  isPlaying,
  isMuted,
  onTogglePlay,
  onToggleMute,
}) => {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2 max-w-[calc(100vw-2rem)]">
      {expanded && (
        <div className="w-68 sm:w-72 rounded-2xl bg-[#FFFBF7]/95 backdrop-blur-md border border-[#E7D4CF] shadow-[0_18px_40px_rgba(45,33,41,0.12)] p-4 text-left animate-fade-in-up">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#96524B]">Now Playing</p>
              <p className="text-sm font-semibold text-[#2D2129] truncate mt-0.5">
                {trackTitle}
              </p>
              <p className="text-xs text-[#867480] truncate">{artistSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="p-1.5 rounded-lg text-[#867480] hover:text-[#2D2129] hover:bg-[#FBE8EE] transition-colors cursor-pointer"
              aria-label="Collapse music details"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
          <p className="mt-3 pt-2.5 border-t border-[#EFE2DE] text-[11px] text-[#867480]">
            {isMuted ? 'Muted' : isPlaying ? 'Playing softly' : 'Paused'}
          </p>
        </div>
      )}

      {/* Compact Floating Music Bar */}
      <div className="flex items-center gap-2 pl-3 pr-2 py-2 rounded-full bg-[#FFFBF7]/92 backdrop-blur-md border border-[#E7D4CF] shadow-[0_10px_30px_rgba(45,33,41,0.1)]">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-2.5 pr-1 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8736A] rounded-full"
          aria-label="Toggle music track details"
        >
          <span className="w-7 h-7 rounded-full bg-[#FBE8EE] text-[#96524B] flex items-center justify-center shrink-0">
            <Music className="w-3.5 h-3.5" />
          </span>

          {/* Subtle Animated Equalizer */}
          <div className="flex items-end gap-[2.5px] h-3.5 w-4 shrink-0" aria-hidden="true">
            {[0, 1, 2, 3].map((bar) => (
              <span
                key={bar}
                className="w-[2.5px] rounded-full bg-[#B8736A] origin-bottom transition-transform duration-200"
                style={{
                  height: '100%',
                  transform: isPlaying && !isMuted ? undefined : 'scaleY(0.28)',
                  animation:
                    isPlaying && !isMuted
                      ? `eqBar ${0.65 + bar * 0.16}s ease-in-out infinite`
                      : 'none',
                  animationDelay: `${bar * 0.1}s`,
                }}
              />
            ))}
          </div>

          <span className="hidden sm:inline text-xs font-medium text-[#2D2129] max-w-[120px] truncate">
            {trackTitle}
          </span>
          <ChevronUp
            className={`w-3.5 h-3.5 text-[#867480] transition-transform duration-200 ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* Play / Pause Button */}
        <button
          type="button"
          onClick={onTogglePlay}
          className="w-9 h-9 rounded-full bg-[#B8736A] hover:bg-[#A35E55] text-[#FFFBF7] flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8736A]"
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
          title={isPlaying ? 'Pause music' : 'Play music'}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>

        {/* Mute / Unmute Button */}
        <button
          type="button"
          onClick={onToggleMute}
          className="w-9 h-9 rounded-full bg-[#FBE8EE]/75 hover:bg-[#FBE8EE] text-[#5C4B56] hover:text-[#2D2129] flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8736A]"
          aria-label={isMuted ? 'Unmute music' : 'Mute music'}
          title={isMuted ? 'Unmute music' : 'Mute music'}
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};
