import React, { useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  ArrowDown,
  ArrowUp,
  Camera,
  Check,
  ExternalLink,
  ImagePlus,
  Loader2,
  Lock,
  LogOut,
  Music,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  auth,
  checkIsVerifiedOwner,
  googleProvider,
} from '../lib/firebase';
import {
  BirthdayConfig,
  DEFAULT_BIRTHDAY_CONFIG,
  MemoryItem,
} from '../config/birthdayConfig';
import {
  CloudMemoryRecord,
  deleteMediaFromCloud,
  fetchPublishedBirthdayWorld,
  publishSiteAndMemories,
  uploadMediaToCloud,
} from '../services/birthdayCloudService';

interface AdminDashboardProps {
  onNavigatePublic: () => void;
  onPublishedUpdate: () => void;
}

type AdminTab = 'photos' | 'music' | 'letter' | 'text';

const TONES: MemoryItem['placeholderTone'][] = [
  'blush',
  'lavender',
  'champagne',
  'peach',
  'twilight',
  'sage',
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onNavigatePublic,
  onPublishedUpdate,
}) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('photos');
  const [loadingData, setLoadingData] = useState(true);
  const [draftConfig, setDraftConfig] = useState<BirthdayConfig>(
    DEFAULT_BIRTHDAY_CONFIG
  );
  const [draftMemories, setDraftMemories] = useState<CloudMemoryRecord[]>([]);
  const [removedMemoryIds, setRemovedMemoryIds] = useState<string[]>([]);
  const [pendingDeleteMediaIds, setPendingDeleteMediaIds] = useState<string[]>([]);

  const [musicMediaId, setMusicMediaId] = useState<string>('');
  const [musicPreviewUrl, setMusicPreviewUrl] = useState<string | null>(null);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);

  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const multiPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const singlePhotoInputRef = useRef<HTMLInputElement | null>(null);
  const audioUploadInputRef = useRef<HTMLInputElement | null>(null);
  const [replaceTargetId, setReplaceTargetId] = useState<string | null>(null);

  // Monitor Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const ownerOk = await checkIsVerifiedOwner(currentUser);
        setIsOwner(ownerOk);
      } else {
        setIsOwner(false);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Load published world state once owner is authenticated
  useEffect(() => {
    if (!authReady || !isOwner) {
      setLoadingData(false);
      return;
    }

    let cancelled = false;
    setLoadingData(true);
    fetchPublishedBirthdayWorld()
      .then((world) => {
        if (cancelled) return;
        setDraftConfig(world.config);
        setDraftMemories(world.memories);
        setMusicMediaId(world.musicMediaId);
        setMusicPreviewUrl(world.resolvedMusicUrl);
        setRemovedMemoryIds([]);
        setPendingDeleteMediaIds([]);
        setHasUnsavedChanges(false);
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMessage(
            err instanceof Error ? err.message : 'Failed to load published data.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingData(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, isOwner]);

  const handleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Sign-in was cancelled or failed.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    previewAudioRef.current?.pause();
    setIsPreviewPlaying(false);
    await signOut(auth);
  };

  const showTransientStatus = (msg: string) => {
    setStatusMessage(msg);
    setErrorMessage(null);
    window.setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? null : curr));
    }, 4000);
  };

  // Multi-photo upload to Firestore mediaAssets
  const handleMultiPhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0 || !user) return;

    setUploadingPhotos(true);
    setErrorMessage(null);
    try {
      const uploaded: Array<{ mediaId: string; previewUrl: string }> = [];
      for (const file of files) {
        const res = await uploadMediaToCloud(file, 'image', user.uid);
        uploaded.push({ mediaId: res.mediaId, previewUrl: res.previewUrl });
      }

      setDraftMemories((prev) => {
        const next = [...prev];
        let remainingIdx = 0;

        // Fill empty placeholder slots first
        for (let i = 0; i < next.length && remainingIdx < uploaded.length; i++) {
          if (!next[i].imageUrl && !next[i].mediaId) {
            next[i] = {
              ...next[i],
              mediaId: uploaded[remainingIdx].mediaId,
              imageUrl: uploaded[remainingIdx].previewUrl,
            };
            remainingIdx++;
          }
        }

        // Append extra cards for any remaining uploaded photos
        while (remainingIdx < uploaded.length) {
          const idx = next.length;
          next.push({
            id: `mem_${Date.now()}_${idx}`,
            mediaId: uploaded[remainingIdx].mediaId,
            imageUrl: uploaded[remainingIdx].previewUrl,
            caption: 'A cherished memory ✨',
            dateLabel: `Chapter ${String(idx + 1).padStart(2, '0')}`,
            placeholderTone: TONES[idx % TONES.length],
            tiltDeg: idx % 2 === 0 ? -1.8 : 1.8,
            orderIndex: idx,
          });
          remainingIdx++;
        }

        return next;
      });

      setHasUnsavedChanges(true);
      showTransientStatus(
        `${uploaded.length} photo${uploaded.length > 1 ? 's' : ''} uploaded to cloud. Click "Save & Publish" to go live.`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to upload photos.'
      );
    } finally {
      setUploadingPhotos(false);
    }
  };

  // Replace single Polaroid photo
  const handleReplacePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !replaceTargetId || !user) return;

    setUploadingPhotos(true);
    setErrorMessage(null);
    try {
      const res = await uploadMediaToCloud(file, 'image', user.uid);
      setDraftMemories((prev) =>
        prev.map((m) => {
          if (m.id !== replaceTargetId) return m;
          if (m.mediaId) {
            setPendingDeleteMediaIds((d) => [...d, m.mediaId]);
          }
          return {
            ...m,
            mediaId: res.mediaId,
            imageUrl: res.previewUrl,
          };
        })
      );
      setHasUnsavedChanges(true);
      showTransientStatus('Photo replaced. Click "Save & Publish" to go live.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to replace photo.'
      );
    } finally {
      setReplaceTargetId(null);
      setUploadingPhotos(false);
    }
  };

  const handleClearPhoto = (mem: CloudMemoryRecord) => {
    if (mem.mediaId) {
      setPendingDeleteMediaIds((prev) => [...prev, mem.mediaId]);
    }
    setDraftMemories((prev) =>
      prev.map((m) =>
        m.id === mem.id ? { ...m, mediaId: '', imageUrl: '' } : m
      )
    );
    setHasUnsavedChanges(true);
  };

  const handleDeleteMemoryCard = (mem: CloudMemoryRecord) => {
    if (mem.mediaId) {
      setPendingDeleteMediaIds((prev) => [...prev, mem.mediaId]);
    }
    setRemovedMemoryIds((prev) => [...prev, mem.id]);
    setDraftMemories((prev) =>
      prev
        .filter((m) => m.id !== mem.id)
        .map((m, i) => ({ ...m, orderIndex: i }))
    );
    setHasUnsavedChanges(true);
  };

  const handleAddMemoryCard = () => {
    const idx = draftMemories.length;
    setDraftMemories((prev) => [
      ...prev,
      {
        id: `mem_${Date.now()}_${idx}`,
        mediaId: '',
        imageUrl: '',
        caption: 'Add a caption here ✨',
        dateLabel: `Chapter ${String(idx + 1).padStart(2, '0')}`,
        placeholderTone: TONES[idx % TONES.length],
        tiltDeg: idx % 2 === 0 ? -1.8 : 1.8,
        orderIndex: idx,
      },
    ]);
    setHasUnsavedChanges(true);
  };

  const moveMemory = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= draftMemories.length) return;
    setDraftMemories((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next.map((m, i) => ({ ...m, orderIndex: i }));
    });
    setHasUnsavedChanges(true);
  };

  // Upload MP3 to Firestore cloud storage
  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !user) return;

    setUploadingAudio(true);
    setErrorMessage(null);
    try {
      const res = await uploadMediaToCloud(file, 'audio', user.uid);
      if (musicMediaId) {
        setPendingDeleteMediaIds((prev) => [...prev, musicMediaId]);
      }
      setMusicMediaId(res.mediaId);
      setMusicPreviewUrl(res.previewUrl);
      setDraftConfig((prev) => ({
        ...prev,
        music: {
          ...prev.music,
          trackTitle: file.name.replace(/\.[^/.]+$/, '').slice(0, 80) || prev.music.trackTitle,
        },
      }));
      setIsPreviewPlaying(false);
      setHasUnsavedChanges(true);
      showTransientStatus(
        'MP3 uploaded to cloud! Preview it below and click "Save & Publish" when ready.'
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to upload audio file.'
      );
    } finally {
      setUploadingAudio(false);
    }
  };

  const handleClearCustomAudio = () => {
    if (musicMediaId) {
      setPendingDeleteMediaIds((prev) => [...prev, musicMediaId]);
    }
    previewAudioRef.current?.pause();
    setIsPreviewPlaying(false);
    setMusicMediaId('');
    setMusicPreviewUrl(null);
    setHasUnsavedChanges(true);
  };

  const toggleAudioPreview = () => {
    const audio = previewAudioRef.current;
    if (!audio) return;
    if (isPreviewPlaying) {
      audio.pause();
      setIsPreviewPlaying(false);
    } else {
      audio
        .play()
        .then(() => setIsPreviewPlaying(true))
        .catch(() =>
          setErrorMessage('No playable MP3 loaded yet. Upload an MP3 file above.')
        );
    }
  };

  // Publish all changes to Firestore
  const handlePublish = async () => {
    if (!user) return;
    setPublishing(true);
    setErrorMessage(null);
    try {
      await publishSiteAndMemories({
        config: draftConfig,
        memories: draftMemories,
        removedMemoryIds,
        musicMediaId,
        ownerUid: user.uid,
      });

      // Clean up replaced/deleted media assets
      for (const oldId of pendingDeleteMediaIds) {
        if (oldId && oldId !== musicMediaId) {
          await deleteMediaFromCloud(oldId).catch(() => undefined);
        }
      }

      setRemovedMemoryIds([]);
      setPendingDeleteMediaIds([]);
      setHasUnsavedChanges(false);
      onPublishedUpdate();
      showTransientStatus('All changes saved and published to the live website!');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to publish changes.'
      );
    } finally {
      setPublishing(false);
    }
  };

  // 1. Auth Loading Gate
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FFFBF7] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm text-[#5C4B56]">
          <Loader2 className="w-4 h-4 animate-spin text-[#B8736A]" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated Sign-In Screen
  if (!user) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-4 py-12"
        style={{
          background:
            'radial-gradient(circle at 20% 20%, #FBE8EE 0%, #FFFBF7 45%, #EFE8F7 100%)',
        }}
      >
        <div className="max-w-md w-full rounded-3xl bg-[#FFFDFB] border border-[#EAD8D4] shadow-[0_24px_60px_rgba(45,33,41,0.08)] p-8 sm:p-10 text-center">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#FBE8EE] text-[#96524B] flex items-center justify-center mb-5">
            <Lock className="w-5 h-5" />
          </div>

          <p className="text-xs tracking-[0.2em] uppercase text-[#96524B] font-medium">
            Private Owner Studio
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#2D2129]">
            Owner Sign In
          </h1>
          <p className="mt-3 text-sm text-[#5C4B56] leading-relaxed">
            Sign in with the verified owner Google account to manage photographs,
            music, letters, wishes, and published text.
          </p>

          {authError && (
            <p className="mt-4 text-xs text-[#96524B] bg-[#FBE8EE] border border-[#E7C5D0] rounded-xl p-3">
              {authError}
            </p>
          )}

          <button
            type="button"
            onClick={handleSignIn}
            disabled={signingIn}
            className="mt-7 w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-[#B8736A] hover:bg-[#A35E55] text-[#FFFBF7] text-sm font-medium shadow-[0_10px_28px_rgba(184,115,106,0.28)] transition-colors cursor-pointer disabled:opacity-60"
          >
            {signingIn ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing In...
              </>
            ) : (
              'Sign In With Google'
            )}
          </button>

          <button
            type="button"
            onClick={onNavigatePublic}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#867480] hover:text-[#2D2129] transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Return to Public Birthday Website
          </button>
        </div>
      </div>
    );
  }

  // 3. Authenticated Non-Owner Access Denied Gate
  if (!isOwner) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-4 py-12"
        style={{
          background:
            'radial-gradient(circle at 20% 20%, #FBE8EE 0%, #FFFBF7 45%, #EFE8F7 100%)',
        }}
      >
        <div className="max-w-md w-full rounded-3xl bg-[#FFFDFB] border border-[#EAD8D4] shadow-[0_24px_60px_rgba(45,33,41,0.08)] p-8 sm:p-10 text-center">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#FBE8EE] text-[#96524B] flex items-center justify-center mb-5">
            <ShieldAlert className="w-5 h-5" />
          </div>

          <h1 className="font-display text-3xl font-semibold text-[#2D2129]">
            Owner Access Required
          </h1>
          <p className="mt-3 text-sm text-[#5C4B56] leading-relaxed">
            Signed in as <span className="font-medium text-[#2D2129]">{user.email}</span>.
            This dashboard is restricted strictly to the website owner.
          </p>

          <div className="mt-7 flex flex-col gap-3">
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#B8736A] hover:bg-[#A35E55] text-white text-sm font-medium cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out & Switch Account
            </button>

            <button
              type="button"
              onClick={onNavigatePublic}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#FBE8EE] hover:bg-[#F3D2DC] text-[#783B35] text-sm font-medium cursor-pointer"
            >
              View Public Birthday Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 4. Verified Owner Dashboard
  return (
    <div className="min-h-screen bg-[#FFFBF7] text-[#2D2129] pb-20">
      {/* Top Sticky Admin Header */}
      <header className="sticky top-0 z-30 bg-[#FFFBF7]/92 backdrop-blur-md border-b border-[#EAD8D4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#96524B] font-medium">
              Owner Studio
            </p>
            <h1 className="font-display text-2xl font-semibold text-[#2D2129] truncate">
              A Little World For {draftConfig.nickname}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onNavigatePublic}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-medium bg-[#FBE8EE] hover:bg-[#F3D2DC] text-[#783B35] transition-colors cursor-pointer whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Preview Public Site
            </button>

            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing || uploadingPhotos || uploadingAudio}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs sm:text-sm font-medium bg-[#B8736A] hover:bg-[#A35E55] text-white shadow-sm transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              {publishing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Publishing...
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  {hasUnsavedChanges ? 'Save & Publish*' : 'Save & Publish'}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium text-[#5C4B56] hover:bg-[#F4ECE9] transition-colors cursor-pointer whitespace-nowrap"
              title={`Signed in as ${user.email}`}
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="max-w-6xl mx-auto px-4 sm:px-8 flex items-center gap-1 overflow-x-auto border-t border-[#F4EAE6] py-2">
          {(
            [
              { id: 'photos', label: 'Photos & Scrapbook' },
              { id: 'music', label: 'Music & Audio' },
              { id: 'letter', label: 'Letter & Wishes' },
              { id: 'text', label: 'Website Text' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#FBE8EE] text-[#96524B]'
                  : 'text-[#5C4B56] hover:text-[#2D2129] hover:bg-[#FAF2EF]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 pt-8">
        {/* Status / Error Notifications */}
        {statusMessage && (
          <div className="mb-6 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#EEF5EE] border border-[#C9DEC9] text-sm text-[#2E5434]">
            <Check className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div className="mb-6 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#FBE8EE] border border-[#E5BAC6] text-sm text-[#8F3D46]">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {loadingData ? (
          <div className="py-20 flex items-center justify-center gap-3 text-sm text-[#5C4B56]">
            <Loader2 className="w-4 h-4 animate-spin text-[#B8736A]" />
            <span>Loading cloud content...</span>
          </div>
        ) : (
          <>
            {/* TAB 1: PHOTOS & SCRAPBOOK */}
            {activeTab === 'photos' && (
              <section className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-3xl font-semibold text-[#2D2129]">
                      Memory Scrapbook Photos
                    </h2>
                    <p className="text-sm text-[#5C4B56] mt-1">
                      Upload multiple photographs, replace or delete frames, and edit captions.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      ref={multiPhotoInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleMultiPhotoUpload}
                      className="hidden"
                    />
                    <input
                      ref={singlePhotoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleReplacePhoto}
                      className="hidden"
                    />

                    <button
                      type="button"
                      onClick={() => multiPhotoInputRef.current?.click()}
                      disabled={uploadingPhotos}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#B8736A] hover:bg-[#A35E55] text-white text-sm font-medium cursor-pointer disabled:opacity-60"
                    >
                      {uploadingPhotos ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <ImagePlus className="w-4 h-4" />
                      )}
                      {uploadingPhotos ? 'Uploading...' : 'Upload Multiple Photos'}
                    </button>

                    <button
                      type="button"
                      onClick={handleAddMemoryCard}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#FBE8EE] hover:bg-[#F3D2DC] text-[#783B35] text-sm font-medium cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Add Frame
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {draftMemories.map((mem, idx) => (
                    <div
                      key={mem.id}
                      className="rounded-2xl bg-white border border-[#EAD8D4] p-4 shadow-sm flex flex-col gap-3"
                    >
                      <div className="relative aspect-[4/3.6] rounded-xl overflow-hidden bg-[#F9F2F4] flex items-center justify-center">
                        {mem.imageUrl ? (
                          <img
                            src={mem.imageUrl}
                            alt={mem.caption}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-center p-4">
                            <Camera className="w-6 h-6 mx-auto text-[#96524B] mb-1.5" />
                            <p className="text-xs text-[#6E5B66]">Empty sample frame</p>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setReplaceTargetId(mem.id);
                              singlePhotoInputRef.current?.click();
                            }}
                            disabled={uploadingPhotos}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FBE8EE] hover:bg-[#F3D2DC] text-[#783B35] text-xs font-medium cursor-pointer"
                          >
                            <Camera className="w-3.5 h-3.5" />
                            {mem.imageUrl ? 'Replace' : 'Upload'}
                          </button>

                          {mem.imageUrl && (
                            <button
                              type="button"
                              onClick={() => handleClearPhoto(mem)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FAF2EF] hover:bg-[#EFE1DC] text-[#5C4B56] text-xs font-medium cursor-pointer"
                            >
                              Clear Photo
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveMemory(idx, -1)}
                            disabled={idx === 0}
                            className="p-1.5 rounded-lg text-[#5C4B56] hover:bg-[#FAF2EF] disabled:opacity-35 cursor-pointer"
                            aria-label="Move frame earlier"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveMemory(idx, 1)}
                            disabled={idx === draftMemories.length - 1}
                            className="p-1.5 rounded-lg text-[#5C4B56] hover:bg-[#FAF2EF] disabled:opacity-35 cursor-pointer"
                            aria-label="Move frame later"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMemoryCard(mem)}
                            className="p-1.5 rounded-lg text-[#96524B] hover:bg-[#FBE8EE] cursor-pointer"
                            aria-label="Delete memory frame"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2.5 pt-1">
                        <div>
                          <label className="block text-[11px] font-medium text-[#867480] mb-1">
                            Chapter / Date Label
                          </label>
                          <input
                            type="text"
                            value={mem.dateLabel}
                            maxLength={80}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDraftMemories((prev) =>
                                prev.map((m) =>
                                  m.id === mem.id ? { ...m, dateLabel: val } : m
                                )
                              );
                              setHasUnsavedChanges(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-[#E5D2CD] text-xs text-[#2D2129] focus:outline-none focus:ring-2 focus:ring-[#B8736A]"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-[#867480] mb-1">
                            Caption
                          </label>
                          <input
                            type="text"
                            value={mem.caption}
                            maxLength={240}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDraftMemories((prev) =>
                                prev.map((m) =>
                                  m.id === mem.id ? { ...m, caption: val } : m
                                )
                              );
                              setHasUnsavedChanges(true);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-[#E5D2CD] text-sm text-[#2D2129] focus:outline-none focus:ring-2 focus:ring-[#B8736A]"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* TAB 2: MUSIC & AUDIO */}
            {activeTab === 'music' && (
              <section className="max-w-2xl space-y-6">
                <div>
                  <h2 className="font-display text-3xl font-semibold text-[#2D2129]">
                    Background Music
                  </h2>
                  <p className="text-sm text-[#5C4B56] mt-1">
                    Upload an MP3 audio track to cloud storage, preview it here, and publish.
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-[#EAD8D4] p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#F3E8E5]">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-full bg-[#FBE8EE] text-[#96524B] flex items-center justify-center">
                        <Music className="w-5 h-5" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#2D2129]">
                          {musicMediaId
                            ? 'Cloud MP3 Ready'
                            : 'Default Track / Music-Box Chime'}
                        </p>
                        <p className="text-xs text-[#867480]">
                          {musicMediaId
                            ? 'Stored persistently in cloud database'
                            : `Fallback path: ${draftConfig.music.filePath}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        ref={audioUploadInputRef}
                        type="file"
                        accept="audio/*"
                        onChange={handleAudioUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => audioUploadInputRef.current?.click()}
                        disabled={uploadingAudio}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#B8736A] hover:bg-[#A35E55] text-white text-xs sm:text-sm font-medium cursor-pointer disabled:opacity-60"
                      >
                        {uploadingAudio ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Upload className="w-4 h-4" />
                        )}
                        {uploadingAudio ? 'Uploading MP3...' : 'Upload / Replace MP3'}
                      </button>

                      {musicMediaId && (
                        <button
                          type="button"
                          onClick={handleClearCustomAudio}
                          className="px-3.5 py-2 rounded-full bg-[#FAF2EF] hover:bg-[#EFE1DC] text-[#5C4B56] text-xs font-medium cursor-pointer"
                        >
                          Remove MP3
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Audio Preview Player */}
                  <div className="rounded-xl bg-[#FFFBF7] border border-[#EFE2DE] p-4 flex items-center justify-between gap-4">
                    <audio
                      ref={previewAudioRef}
                      src={musicPreviewUrl || draftConfig.music.filePath}
                      onEnded={() => setIsPreviewPlaying(false)}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#2D2129] truncate">
                        {draftConfig.music.trackTitle}
                      </p>
                      <p className="text-xs text-[#867480] truncate">
                        {draftConfig.music.artistSubtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={toggleAudioPreview}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FBE8EE] hover:bg-[#F3D2DC] text-[#783B35] text-xs font-medium cursor-pointer shrink-0"
                    >
                      {isPreviewPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          Pause Preview
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" />
                          Preview Audio
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#5C4B56] mb-1.5">
                        Display Track Title
                      </label>
                      <input
                        type="text"
                        value={draftConfig.music.trackTitle}
                        maxLength={120}
                        onChange={(e) => {
                          setDraftConfig((p) => ({
                            ...p,
                            music: { ...p.music, trackTitle: e.target.value },
                          }));
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#DFC9C3] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#5C4B56] mb-1.5">
                        Display Subtitle
                      </label>
                      <input
                        type="text"
                        value={draftConfig.music.artistSubtitle}
                        maxLength={160}
                        onChange={(e) => {
                          setDraftConfig((p) => ({
                            ...p,
                            music: { ...p.music, artistSubtitle: e.target.value },
                          }));
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#DFC9C3] text-sm"
                      />
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* TAB 3: LETTER & WISHES */}
            {activeTab === 'letter' && (
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Special Letter Editor */}
                <div className="rounded-2xl bg-white border border-[#EAD8D4] p-6 space-y-4">
                  <h2 className="font-display text-2xl font-semibold text-[#2D2129]">
                    Special Birthday Letter
                  </h2>

                  <div>
                    <label className="block text-xs font-medium text-[#5C4B56] mb-1">
                      Section Heading
                    </label>
                    <input
                      type="text"
                      value={draftConfig.letter.heading}
                      onChange={(e) => {
                        setDraftConfig((p) => ({
                          ...p,
                          letter: { ...p.letter, heading: e.target.value },
                        }));
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DFC9C3] text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#5C4B56] mb-1">
                        Salutation
                      </label>
                      <input
                        type="text"
                        value={draftConfig.letter.salutation}
                        onChange={(e) => {
                          setDraftConfig((p) => ({
                            ...p,
                            letter: { ...p.letter, salutation: e.target.value },
                          }));
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#DFC9C3] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#5C4B56] mb-1">
                        Sign-Off
                      </label>
                      <input
                        type="text"
                        value={draftConfig.letter.signOff}
                        onChange={(e) => {
                          setDraftConfig((p) => ({
                            ...p,
                            letter: { ...p.letter, signOff: e.target.value },
                          }));
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#DFC9C3] text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#5C4B56] mb-1">
                      Letter Body
                    </label>
                    <textarea
                      rows={11}
                      value={draftConfig.letter.message}
                      onChange={(e) => {
                        setDraftConfig((p) => ({
                          ...p,
                          letter: { ...p.letter, message: e.target.value },
                        }));
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFC9C3] text-sm leading-relaxed"
                    />
                  </div>
                </div>

                {/* Wishes Editor */}
                <div className="rounded-2xl bg-white border border-[#EAD8D4] p-6 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-display text-2xl font-semibold text-[#2D2129]">
                      Wishes For Your Dreams
                    </h2>
                    {draftConfig.wishes.items.length < 12 && (
                      <button
                        type="button"
                        onClick={() => {
                          setDraftConfig((p) => ({
                            ...p,
                            wishes: {
                              ...p.wishes,
                              items: [
                                ...p.wishes.items,
                                {
                                  id: `wish-${Date.now()}`,
                                  number: String(p.wishes.items.length + 1).padStart(2, '0'),
                                  text: 'May every sunrise bring you quiet joy.',
                                  accentNote: 'Warm wish',
                                },
                              ],
                            },
                          }));
                          setHasUnsavedChanges(true);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FBE8EE] text-[#783B35] text-xs font-medium cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Wish
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#5C4B56] mb-1">
                      Wishes Section Heading
                    </label>
                    <input
                      type="text"
                      value={draftConfig.wishes.heading}
                      onChange={(e) => {
                        setDraftConfig((p) => ({
                          ...p,
                          wishes: { ...p.wishes, heading: e.target.value },
                        }));
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DFC9C3] text-sm"
                    />
                  </div>

                  <div className="space-y-3 pt-2">
                    {draftConfig.wishes.items.map((wish, idx) => (
                      <div key={wish.id} className="flex items-center gap-2">
                        <span className="text-xs font-mono text-[#96524B] w-6 shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <input
                          type="text"
                          value={wish.text}
                          maxLength={240}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftConfig((p) => ({
                              ...p,
                              wishes: {
                                ...p.wishes,
                                items: p.wishes.items.map((item, i) =>
                                  i === idx ? { ...item, text: val } : item
                                ),
                              },
                            }));
                            setHasUnsavedChanges(true);
                          }}
                          className="flex-1 px-3.5 py-2 rounded-xl border border-[#DFC9C3] text-sm"
                        />
                        {draftConfig.wishes.items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              setDraftConfig((p) => ({
                                ...p,
                                wishes: {
                                  ...p.wishes,
                                  items: p.wishes.items
                                    .filter((_, i) => i !== idx)
                                    .map((w, i) => ({
                                      ...w,
                                      number: String(i + 1).padStart(2, '0'),
                                    })),
                                },
                              }));
                              setHasUnsavedChanges(true);
                            }}
                            className="p-2 rounded-lg text-[#96524B] hover:bg-[#FBE8EE] cursor-pointer"
                            aria-label="Delete wish"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* TAB 4: WEBSITE TEXT & SETTINGS */}
            {activeTab === 'text' && (
              <section className="max-w-4xl space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-3xl font-semibold text-[#2D2129]">
                      Website Text & Settings
                    </h2>
                    <p className="text-sm text-[#5C4B56] mt-1">
                      Personalize headings, nicknames, dates, blessings, and finale lines.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setDraftConfig(DEFAULT_BIRTHDAY_CONFIG);
                      setHasUnsavedChanges(true);
                      showTransientStatus(
                        'Default copy restored in editor. Click "Save & Publish" to apply.'
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF2EF] hover:bg-[#EFE1DC] text-[#5C4B56] text-xs font-medium cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restore Default Copy
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Identity & Opening */}
                  <div className="rounded-2xl bg-white border border-[#EAD8D4] p-6 space-y-4">
                    <h3 className="font-display text-xl font-semibold text-[#2D2129]">
                      Identity & Opening Screen
                    </h3>
                    <div>
                      <label className="block text-xs font-medium text-[#5C4B56] mb-1">
                        Nickname
                      </label>
                      <input
                        type="text"
                        value={draftConfig.nickname}
                        onChange={(e) => {
                          setDraftConfig((p) => ({ ...p, nickname: e.target.value }));
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#DFC9C3] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#5C4B56] mb-1">
                        Birthday Date Label
                      </label>
                      <input
                        type="text"
                        value={draftConfig.birthdayDate}
                        onChange={(e) => {
                          setDraftConfig((p) => ({ ...p, birthdayDate: e.target.value }));
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#DFC9C3] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#5C4B56] mb-1">
                        Opening Title
                      </label>
                      <input
                        type="text"
                        value={draftConfig.opening.title}
                        onChange={(e) => {
                          setDraftConfig((p) => ({
                            ...p,
                            opening: { ...p.opening, title: e.target.value },
                          }));
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#DFC9C3] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#5C4B56] mb-1">
                        Opening Subtitle
                      </label>
                      <input
                        type="text"
                        value={draftConfig.opening.subtitle}
                        onChange={(e) => {
                          setDraftConfig((p) => ({
                            ...p,
                            opening: { ...p.opening, subtitle: e.target.value },
                          }));
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#DFC9C3] text-sm"
                      />
                    </div>
                  </div>

                  {/* Hero Section */}
                  <div className="rounded-2xl bg-white border border-[#EAD8D4] p-6 space-y-4">
                    <h3 className="font-display text-xl font-semibold text-[#2D2129]">
                      Homepage & Scrapbook Header
                    </h3>
                    <div>
                      <label className="block text-xs font-medium text-[#5C4B56] mb-1">
                        Homepage Heading
                      </label>
                      <input
                        type="text"
                        value={draftConfig.hero.heading}
                        onChange={(e) => {
                          setDraftConfig((p) => ({
                            ...p,
                            hero: { ...p.hero, heading: e.target.value },
                          }));
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#DFC9C3] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#5C4B56] mb-1">
                        Homepage Subtitle
                      </label>
                      <textarea
                        rows={2}
                        value={draftConfig.hero.subtitle}
                        onChange={(e) => {
                          setDraftConfig((p) => ({
                            ...p,
                            hero: { ...p.hero, subtitle: e.target.value },
                          }));
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#DFC9C3] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#5C4B56] mb-1">
                        Scrapbook Heading
                      </label>
                      <input
                        type="text"
                        value={draftConfig.memories.heading}
                        onChange={(e) => {
                          setDraftConfig((p) => ({
                            ...p,
                            memories: { ...p.memories, heading: e.target.value },
                          }));
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#DFC9C3] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#5C4B56] mb-1">
                        Scrapbook Subheading
                      </label>
                      <input
                        type="text"
                        value={draftConfig.memories.subheading}
                        onChange={(e) => {
                          setDraftConfig((p) => ({
                            ...p,
                            memories: { ...p.memories, subheading: e.target.value },
                          }));
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#DFC9C3] text-sm"
                      />
                    </div>
                  </div>

                  {/* Krishna Blessings */}
                  <div className="rounded-2xl bg-white border border-[#EAD8D4] p-6 space-y-4">
                    <h3 className="font-display text-xl font-semibold text-[#2D2129]">
                      Krishna Blessings Section
                    </h3>
                    <div>
                      <label className="block text-xs font-medium text-[#5C4B56] mb-1">
                        Blessings Heading
                      </label>
                      <input
                        type="text"
                        value={draftConfig.blessings.heading}
                        onChange={(e) => {
                          setDraftConfig((p) => ({
                            ...p,
                            blessings: { ...p.blessings, heading: e.target.value },
                          }));
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#DFC9C3] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#5C4B56] mb-1">
                        Blessings Message
                      </label>
                      <textarea
                        rows={3}
                        value={draftConfig.blessings.message}
                        onChange={(e) => {
                          setDraftConfig((p) => ({
                            ...p,
                            blessings: { ...p.blessings, message: e.target.value },
                          }));
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#DFC9C3] text-sm"
                      />
                    </div>
                  </div>

                  {/* Finale Section */}
                  <div className="rounded-2xl bg-white border border-[#EAD8D4] p-6 space-y-4">
                    <h3 className="font-display text-xl font-semibold text-[#2D2129]">
                      Final Surprise Screen
                    </h3>
                    <div>
                      <label className="block text-xs font-medium text-[#5C4B56] mb-1">
                        Finale Heading
                      </label>
                      <input
                        type="text"
                        value={draftConfig.finale.heading}
                        onChange={(e) => {
                          setDraftConfig((p) => ({
                            ...p,
                            finale: { ...p.finale, heading: e.target.value },
                          }));
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#DFC9C3] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#5C4B56] mb-1">
                        Finale Message
                      </label>
                      <textarea
                        rows={2}
                        value={draftConfig.finale.message}
                        onChange={(e) => {
                          setDraftConfig((p) => ({
                            ...p,
                            finale: { ...p.finale, message: e.target.value },
                          }));
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#DFC9C3] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#5C4B56] mb-1">
                        Final Closing Line
                      </label>
                      <input
                        type="text"
                        value={draftConfig.finale.finalLine}
                        onChange={(e) => {
                          setDraftConfig((p) => ({
                            ...p,
                            finale: { ...p.finale, finalLine: e.target.value },
                          }));
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#DFC9C3] text-sm"
                      />
                    </div>
                  </div>
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
};
