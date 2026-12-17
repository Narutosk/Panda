import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  BirthdayConfig,
  DEFAULT_BIRTHDAY_CONFIG,
  MemoryItem,
} from '../config/birthdayConfig';

export interface CloudMemoryRecord extends MemoryItem {
  mediaId: string;
  orderIndex: number;
  createdAt?: Timestamp;
}

export interface PublishedWorldState {
  config: BirthdayConfig;
  memories: CloudMemoryRecord[];
  musicMediaId: string;
  resolvedMusicUrl: string | null;
  hasCloudSiteConfig: boolean;
}

const CHUNK_CHAR_SIZE = 480000;
const mediaUrlCache = new Map<string, string>();

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

async function compressImageFile(file: File): Promise<{
  buffer: ArrayBuffer;
  mimeType: string;
  fileName: string;
}> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to load image'));
      image.src = objectUrl;
    });

    const maxDim = 1400;
    let width = img.naturalWidth || 1200;
    let height = img.naturalHeight || 1200;
    if (width > maxDim || height > maxDim) {
      if (width >= height) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      const raw = await file.arrayBuffer();
      return { buffer: raw, mimeType: file.type || 'image/jpeg', fileName: file.name };
    }
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.85)
    );
    if (!blob) {
      const raw = await file.arrayBuffer();
      return { buffer: raw, mimeType: file.type || 'image/jpeg', fileName: file.name };
    }

    const buffer = await blob.arrayBuffer();
    return {
      buffer,
      mimeType: 'image/jpeg',
      fileName: file.name.replace(/\.[^/.]+$/, '') + '.jpg',
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function resolveMediaUrl(mediaId: string): Promise<string | null> {
  if (!mediaId) return null;
  const cached = mediaUrlCache.get(mediaId);
  if (cached) return cached;

  const assetPath = `mediaAssets/${mediaId}`;
  try {
    const metaSnap = await getDoc(doc(db, 'mediaAssets', mediaId));
    if (!metaSnap.exists()) return null;
    const meta = metaSnap.data() as {
      mimeType?: string;
      totalChunks?: number;
      isPublished?: boolean;
    };

    const chunksQuery = query(
      collection(db, 'mediaAssets', mediaId, 'chunks'),
      where('isPublished', '==', true),
      limit(32)
    );
    const chunkSnaps = await getDocs(chunksQuery);
    const sorted = chunkSnaps.docs
      .map((d) => d.data() as { index: number; data: string })
      .sort((a, b) => a.index - b.index);

    if (sorted.length === 0) return null;

    const fullBase64 = sorted.map((c) => c.data).join('');
    const blob = base64ToBlob(fullBase64, meta.mimeType || 'application/octet-stream');
    const url = URL.createObjectURL(blob);
    mediaUrlCache.set(mediaId, url);
    return url;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, assetPath);
  }
}

export async function uploadMediaToCloud(
  file: File,
  kind: 'image' | 'audio',
  ownerUid: string
): Promise<{ mediaId: string; previewUrl: string; fileName: string }> {
  let buffer: ArrayBuffer;
  let mimeType = file.type || (kind === 'image' ? 'image/jpeg' : 'audio/mpeg');
  let fileName = file.name.slice(0, 175);

  if (kind === 'image') {
    const compressed = await compressImageFile(file);
    buffer = compressed.buffer;
    mimeType = compressed.mimeType;
    fileName = compressed.fileName.slice(0, 175);
  } else {
    if (file.size > 14_000_000) {
      throw new Error('Audio file must be 14 MB or smaller for cloud storage.');
    }
    buffer = await file.arrayBuffer();
  }

  const base64 = arrayBufferToBase64(buffer);
  const chunks: string[] = [];
  for (let i = 0; i < base64.length; i += CHUNK_CHAR_SIZE) {
    chunks.push(base64.slice(i, i + CHUNK_CHAR_SIZE));
  }

  if (chunks.length === 0 || chunks.length > 32) {
    throw new Error('File exceeds cloud chunk capacity.');
  }

  const mediaId = `${kind}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  try {
    await setDoc(doc(db, 'mediaAssets', mediaId), {
      id: mediaId,
      kind,
      mimeType,
      fileName,
      totalChunks: chunks.length,
      totalBytes: buffer.byteLength,
      isPublished: true,
      ownerUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `mediaAssets/${mediaId}`);
  }

  for (let i = 0; i < chunks.length; i++) {
    const chunkId = `chunk_${String(i).padStart(2, '0')}`;
    try {
      await setDoc(doc(db, 'mediaAssets', mediaId, 'chunks', chunkId), {
        index: i,
        data: chunks[i],
        isPublished: true,
        ownerUid,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.CREATE,
        `mediaAssets/${mediaId}/chunks/${chunkId}`
      );
    }
  }

  const blob = new Blob([buffer], { type: mimeType });
  const previewUrl = URL.createObjectURL(blob);
  mediaUrlCache.set(mediaId, previewUrl);

  return { mediaId, previewUrl, fileName };
}

export async function deleteMediaFromCloud(mediaId: string): Promise<void> {
  if (!mediaId) return;
  try {
    const chunksSnap = await getDocs(
      query(collection(db, 'mediaAssets', mediaId, 'chunks'), limit(32))
    );
    const batch = writeBatch(db);
    chunksSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'mediaAssets', mediaId));
    await batch.commit();
    const cached = mediaUrlCache.get(mediaId);
    if (cached) {
      URL.revokeObjectURL(cached);
      mediaUrlCache.delete(mediaId);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `mediaAssets/${mediaId}`);
  }
}

export async function fetchPublishedBirthdayWorld(): Promise<PublishedWorldState> {
  let config: BirthdayConfig = DEFAULT_BIRTHDAY_CONFIG;
  let musicMediaId = '';
  let hasCloudSiteConfig = false;

  // 1. Fetch siteConfig/public
  try {
    const siteSnap = await getDoc(doc(db, 'siteConfig', 'public'));
    if (siteSnap.exists()) {
      hasCloudSiteConfig = true;
      const d = siteSnap.data();
      musicMediaId = typeof d.musicMediaId === 'string' ? d.musicMediaId : '';
      const wishTexts = Array.isArray(d.wishesTexts)
        ? (d.wishesTexts as string[])
        : DEFAULT_BIRTHDAY_CONFIG.wishes.items.map((w) => w.text);

      config = {
        ...DEFAULT_BIRTHDAY_CONFIG,
        nickname: d.nickname || DEFAULT_BIRTHDAY_CONFIG.nickname,
        birthdayDate: d.birthdayDate || DEFAULT_BIRTHDAY_CONFIG.birthdayDate,
        siteTitle: d.siteTitle || DEFAULT_BIRTHDAY_CONFIG.siteTitle,
        music: {
          filePath: d.musicFilePath || DEFAULT_BIRTHDAY_CONFIG.music.filePath,
          trackTitle: d.musicTrackTitle || DEFAULT_BIRTHDAY_CONFIG.music.trackTitle,
          artistSubtitle:
            d.musicArtistSubtitle || DEFAULT_BIRTHDAY_CONFIG.music.artistSubtitle,
        },
        opening: {
          title: d.openingTitle || DEFAULT_BIRTHDAY_CONFIG.opening.title,
          subtitle: d.openingSubtitle || DEFAULT_BIRTHDAY_CONFIG.opening.subtitle,
          buttonLabel:
            d.openingButtonLabel || DEFAULT_BIRTHDAY_CONFIG.opening.buttonLabel,
          envelopeHint:
            d.openingEnvelopeHint || DEFAULT_BIRTHDAY_CONFIG.opening.envelopeHint,
        },
        hero: {
          kicker: d.heroKicker || DEFAULT_BIRTHDAY_CONFIG.hero.kicker,
          heading: d.heroHeading || DEFAULT_BIRTHDAY_CONFIG.hero.heading,
          subtitle: d.heroSubtitle || DEFAULT_BIRTHDAY_CONFIG.hero.subtitle,
          ctaLabel: d.heroCtaLabel || DEFAULT_BIRTHDAY_CONFIG.hero.ctaLabel,
        },
        memories: {
          ...DEFAULT_BIRTHDAY_CONFIG.memories,
          kicker: d.memoriesKicker || DEFAULT_BIRTHDAY_CONFIG.memories.kicker,
          heading: d.memoriesHeading || DEFAULT_BIRTHDAY_CONFIG.memories.heading,
          subheading:
            d.memoriesSubheading || DEFAULT_BIRTHDAY_CONFIG.memories.subheading,
        },
        wishes: {
          kicker: d.wishesKicker || DEFAULT_BIRTHDAY_CONFIG.wishes.kicker,
          heading: d.wishesHeading || DEFAULT_BIRTHDAY_CONFIG.wishes.heading,
          subheading:
            d.wishesSubheading || DEFAULT_BIRTHDAY_CONFIG.wishes.subheading,
          items: wishTexts.map((text, idx) => ({
            id: `wish-${idx + 1}`,
            number: String(idx + 1).padStart(2, '0'),
            text,
            accentNote:
              DEFAULT_BIRTHDAY_CONFIG.wishes.items[idx]?.accentNote ||
              'Warm wish',
          })),
        },
        letter: {
          kicker: d.letterKicker || DEFAULT_BIRTHDAY_CONFIG.letter.kicker,
          heading: d.letterHeading || DEFAULT_BIRTHDAY_CONFIG.letter.heading,
          salutation:
            d.letterSalutation || DEFAULT_BIRTHDAY_CONFIG.letter.salutation,
          message: d.letterMessage || DEFAULT_BIRTHDAY_CONFIG.letter.message,
          signOff: d.letterSignOff || DEFAULT_BIRTHDAY_CONFIG.letter.signOff,
        },
        blessings: {
          kicker: d.blessingsKicker || DEFAULT_BIRTHDAY_CONFIG.blessings.kicker,
          heading:
            d.blessingsHeading || DEFAULT_BIRTHDAY_CONFIG.blessings.heading,
          message:
            d.blessingsMessage || DEFAULT_BIRTHDAY_CONFIG.blessings.message,
          closingNote:
            d.blessingsClosingNote ||
            DEFAULT_BIRTHDAY_CONFIG.blessings.closingNote,
        },
        finale: {
          heading: d.finaleHeading || DEFAULT_BIRTHDAY_CONFIG.finale.heading,
          message: d.finaleMessage || DEFAULT_BIRTHDAY_CONFIG.finale.message,
          finalLine:
            d.finaleFinalLine || DEFAULT_BIRTHDAY_CONFIG.finale.finalLine,
        },
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'siteConfig/public');
  }

  // 2. Fetch memories
  let memories: CloudMemoryRecord[] = DEFAULT_BIRTHDAY_CONFIG.memories.items.map(
    (item, idx) => ({
      ...item,
      mediaId: '',
      orderIndex: idx,
    })
  );

  try {
    const memSnap = await getDocs(
      query(
        collection(db, 'memories'),
        where('isPublished', '==', true),
        limit(100)
      )
    );
    if (!memSnap.empty) {
      const docs = memSnap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: String(data.id || d.id),
            mediaId: String(data.mediaId || ''),
            imageUrl: '',
            caption: String(data.caption || ''),
            dateLabel: String(data.dateLabel || ''),
            placeholderTone: (data.placeholderTone ||
              'blush') as MemoryItem['placeholderTone'],
            tiltDeg: typeof data.tiltDeg === 'number' ? data.tiltDeg : 0,
            orderIndex:
              typeof data.orderIndex === 'number' ? data.orderIndex : 0,
            createdAt: data.createdAt as Timestamp | undefined,
          };
        })
        .sort((a, b) => a.orderIndex - b.orderIndex);

      // Resolve all image media URLs in parallel
      const resolvedUrls = await Promise.all(
        docs.map((m) => (m.mediaId ? resolveMediaUrl(m.mediaId) : Promise.resolve(null)))
      );

      memories = docs.map((m, idx) => ({
        ...m,
        imageUrl: resolvedUrls[idx] || '',
      }));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'memories');
  }

  // 3. Resolve cloud audio if uploaded
  const resolvedMusicUrl = musicMediaId
    ? await resolveMediaUrl(musicMediaId).catch(() => null)
    : null;

  return {
    config: {
      ...config,
      memories: {
        ...config.memories,
        items: memories,
      },
    },
    memories,
    musicMediaId,
    resolvedMusicUrl,
    hasCloudSiteConfig,
  };
}

export async function publishSiteAndMemories(params: {
  config: BirthdayConfig;
  memories: CloudMemoryRecord[];
  removedMemoryIds: string[];
  musicMediaId: string;
  ownerUid: string;
}): Promise<void> {
  const { config, memories, removedMemoryIds, musicMediaId, ownerUid } = params;

  const sitePayload = {
    nickname: config.nickname.slice(0, 60),
    birthdayDate: config.birthdayDate.slice(0, 80),
    siteTitle: config.siteTitle.slice(0, 100),
    musicFilePath: config.music.filePath.slice(0, 300),
    musicMediaId: musicMediaId.slice(0, 128),
    musicTrackTitle: config.music.trackTitle.slice(0, 120),
    musicArtistSubtitle: config.music.artistSubtitle.slice(0, 160),
    openingTitle: config.opening.title.slice(0, 160),
    openingSubtitle: config.opening.subtitle.slice(0, 240),
    openingButtonLabel: config.opening.buttonLabel.slice(0, 80),
    openingEnvelopeHint: config.opening.envelopeHint.slice(0, 120),
    heroKicker: config.hero.kicker.slice(0, 80),
    heroHeading: config.hero.heading.slice(0, 160),
    heroSubtitle: config.hero.subtitle.slice(0, 320),
    heroCtaLabel: config.hero.ctaLabel.slice(0, 80),
    memoriesKicker: config.memories.kicker.slice(0, 80),
    memoriesHeading: config.memories.heading.slice(0, 160),
    memoriesSubheading: config.memories.subheading.slice(0, 320),
    wishesKicker: config.wishes.kicker.slice(0, 80),
    wishesHeading: config.wishes.heading.slice(0, 160),
    wishesSubheading: config.wishes.subheading.slice(0, 320),
    wishesTexts: config.wishes.items
      .slice(0, 12)
      .map((w) => (w.text.trim() || 'Best wishes').slice(0, 240)),
    letterKicker: config.letter.kicker.slice(0, 80),
    letterHeading: config.letter.heading.slice(0, 160),
    letterSalutation: config.letter.salutation.slice(0, 100),
    letterMessage: config.letter.message.slice(0, 4000),
    letterSignOff: config.letter.signOff.slice(0, 120),
    blessingsKicker: config.blessings.kicker.slice(0, 80),
    blessingsHeading: config.blessings.heading.slice(0, 160),
    blessingsMessage: config.blessings.message.slice(0, 600),
    blessingsClosingNote: config.blessings.closingNote.slice(0, 120),
    finaleHeading: config.finale.heading.slice(0, 160),
    finaleMessage: config.finale.message.slice(0, 400),
    finaleFinalLine: config.finale.finalLine.slice(0, 200),
    isPublished: true,
    ownerUid,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'siteConfig', 'public'), sitePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteConfig/public');
  }

  // Upsert memories & delete removed ones
  const existingSnap = await getDocs(
    query(collection(db, 'memories'), limit(100))
  ).catch((error) => {
    handleFirestoreError(error, OperationType.LIST, 'memories');
  });
  const existingIds = new Set(existingSnap.docs.map((d) => d.id));
  const existingCreatedMap = new Map<string, Timestamp>();
  existingSnap.docs.forEach((d) => {
    const c = d.data().createdAt;
    if (c) existingCreatedMap.set(d.id, c as Timestamp);
  });

  const batch = writeBatch(db);

  removedMemoryIds.forEach((id) => {
    if (existingIds.has(id)) {
      batch.delete(doc(db, 'memories', id));
    }
  });

  memories.forEach((mem, idx) => {
    const cleanId = mem.id.replace(/[^a-zA-Z0-9_-]/g, '_');
    const ref = doc(db, 'memories', cleanId);
    const prevCreated = existingCreatedMap.get(cleanId);
    if (prevCreated) {
      batch.update(ref, {
        mediaId: mem.mediaId || '',
        caption: (mem.caption.trim() || 'A cherished memory').slice(0, 240),
        dateLabel: (mem.dateLabel.trim() || `Chapter ${idx + 1}`).slice(0, 80),
        placeholderTone: mem.placeholderTone,
        tiltDeg: Math.max(-10, Math.min(10, mem.tiltDeg)),
        orderIndex: idx,
        isPublished: true,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(ref, {
        id: cleanId,
        mediaId: mem.mediaId || '',
        caption: (mem.caption.trim() || 'A cherished memory').slice(0, 240),
        dateLabel: (mem.dateLabel.trim() || `Chapter ${idx + 1}`).slice(0, 80),
        placeholderTone: mem.placeholderTone,
        tiltDeg: Math.max(-10, Math.min(10, mem.tiltDeg)),
        orderIndex: idx,
        isPublished: true,
        ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'memories');
  }

  // Delete removed memory doc if not already handled
  for (const id of removedMemoryIds) {
    if (!existingIds.has(id)) {
      try {
        await deleteDoc(doc(db, 'memories', id));
      } catch {
        // ignore missing
      }
    }
  }
}
