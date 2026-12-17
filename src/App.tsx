import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BirthdayConfig,
  DEFAULT_BIRTHDAY_CONFIG,
} from './config/birthdayConfig';
import { SparkleCanvas } from './components/SparkleCanvas';
import { OpeningSurprise } from './components/OpeningSurprise';
import { FloatingNav } from './components/FloatingNav';
import { HeroSection } from './components/HeroSection';
import { MemoryScrapbook } from './components/MemoryScrapbook';
import { WishesSection } from './components/WishesSection';
import { SpecialLetter } from './components/SpecialLetter';
import { KrishnaBlessings } from './components/KrishnaBlessings';
import { FinalSurprise } from './components/FinalSurprise';
import { MusicPlayer } from './components/MusicPlayer';
import { MusicBoxPlayer } from './utils/musicBoxFallback';
import { fetchPublishedBirthdayWorld } from './services/birthdayCloudService';

export default function App() {
  const [config, setConfig] = useState<BirthdayConfig>(DEFAULT_BIRTHDAY_CONFIG);
  const [cloudMusicUrl, setCloudMusicUrl] = useState<string | null>(null);

  const [surpriseOpened, setSurpriseOpened] = useState(false);
  const [burstTrigger, setBurstTrigger] = useState(0);
  const [activeSection, setActiveSection] = useState('home');

  // Persistent Audio State (for public birthday experience)
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const musicBoxRef = useRef<MusicBoxPlayer | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [usingFallbackChime, setUsingFallbackChime] = useState(false);

  const activeAudioSrc = cloudMusicUrl || config.music.filePath;

  // Load published birthday data from Firestore cloud database
  useEffect(() => {
    let cancelled = false;
    fetchPublishedBirthdayWorld()
      .then((world) => {
        if (cancelled) return;
        setConfig(world.config);
        setCloudMusicUrl(world.resolvedMusicUrl);
      })
      .catch(() => {
        // Keep defaults gracefully if offline or before first publish
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Cleanup music-box on unmount
  useEffect(() => {
    return () => {
      musicBoxRef.current?.dispose();
    };
  }, []);

  // Track active section smoothly via IntersectionObserver
  useEffect(() => {
    if (!surpriseOpened) return;
    const ids = config.navigation.map((n) => n.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -45% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [surpriseOpened, config.navigation]);

  const startMusicBoxFallback = useCallback((muted: boolean) => {
    if (!musicBoxRef.current) {
      musicBoxRef.current = new MusicBoxPlayer();
    }
    musicBoxRef.current.setMuted(muted);
    musicBoxRef.current.start();
    setUsingFallbackChime(true);
    setIsPlaying(true);
  }, []);

  const handleStartMusic = useCallback(() => {
    setBurstTrigger((n) => n + 1);

    const audio = audioRef.current;
    if (!audio) {
      startMusicBoxFallback(isMuted);
      return;
    }

    audio.muted = isMuted;
    audio
      .play()
      .then(() => {
        musicBoxRef.current?.stop();
        setUsingFallbackChime(false);
        setIsPlaying(true);
      })
      .catch(() => {
        startMusicBoxFallback(isMuted);
      });
  }, [isMuted, startMusicBoxFallback]);

  const handleTogglePlay = useCallback(() => {
    if (usingFallbackChime) {
      if (isPlaying) {
        musicBoxRef.current?.stop();
        setIsPlaying(false);
      } else {
        musicBoxRef.current?.start();
        setIsPlaying(true);
      }
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          startMusicBoxFallback(isMuted);
        });
    }
  }, [isMuted, isPlaying, startMusicBoxFallback, usingFallbackChime]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (audioRef.current) {
      audioRef.current.muted = nextMuted;
    }
    musicBoxRef.current?.setMuted(nextMuted);
  }, [isMuted]);

  const handleAudioLoadError = () => {
    if (isPlaying && !usingFallbackChime) {
      startMusicBoxFallback(isMuted);
    }
  };

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(id);
    }
  }, []);

  const handleReplayOpening = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSurpriseOpened(false);
  }, []);

  return (
    <div className="min-h-screen bg-[#FFFBF7] text-[#2D2129] relative overflow-x-hidden">
      {/* Persistent Audio Element */}
      <audio
        ref={audioRef}
        src={activeAudioSrc}
        loop
        preload="none"
        onError={handleAudioLoadError}
      />

      {/* Ambient Twinkling Particles & Celebratory Burst */}
      <SparkleCanvas burstTrigger={burstTrigger} />

      {/* Opening Screen */}
      {!surpriseOpened && (
        <OpeningSurprise
          title={config.opening.title}
          subtitle={config.opening.subtitle}
          buttonLabel={config.opening.buttonLabel}
          envelopeHint={config.opening.envelopeHint}
          nickname={config.nickname}
          onStartMusic={handleStartMusic}
          onOpenComplete={() => {
            setSurpriseOpened(true);
            setBurstTrigger((n) => n + 1);
          }}
        />
      )}

      {/* Main Birthday Experience */}
      {surpriseOpened && (
        <div className="animate-fade-in-up">
          <FloatingNav
            nickname={config.nickname}
            items={config.navigation}
            activeSection={activeSection}
            onNavigate={scrollToSection}
            onReplayOpening={handleReplayOpening}
          />

          <main>
            <HeroSection
              kicker={config.hero.kicker}
              heading={config.hero.heading}
              subtitle={config.hero.subtitle}
              ctaLabel={config.hero.ctaLabel}
              birthdayDate={config.birthdayDate}
              onExplore={() => scrollToSection('memories')}
            />

            <MemoryScrapbook
              kicker={config.memories.kicker}
              heading={config.memories.heading}
              subheading={config.memories.subheading}
              memories={config.memories.items}
            />

            <WishesSection
              kicker={config.wishes.kicker}
              heading={config.wishes.heading}
              subheading={config.wishes.subheading}
              wishes={config.wishes.items}
            />

            <SpecialLetter
              kicker={config.letter.kicker}
              heading={config.letter.heading}
              salutation={config.letter.salutation}
              message={config.letter.message}
              signOff={config.letter.signOff}
            />

            <KrishnaBlessings
              kicker={config.blessings.kicker}
              heading={config.blessings.heading}
              message={config.blessings.message}
              closingNote={config.blessings.closingNote}
            />
          </main>

          <FinalSurprise
            heading={config.finale.heading}
            message={config.finale.message}
            finalLine={config.finale.finalLine}
            onReplayOpening={handleReplayOpening}
          />

          {/* Floating Persistent Music Player (Read-Only) */}
          <MusicPlayer
            trackTitle={config.music.trackTitle}
            artistSubtitle={config.music.artistSubtitle}
            isPlaying={isPlaying}
            isMuted={isMuted}
            onTogglePlay={handleTogglePlay}
            onToggleMute={handleToggleMute}
          />
        </div>
      )}
    </div>
  );
}
