export interface MemoryItem {
  id: string;
  imageUrl: string;
  caption: string;
  dateLabel: string;
  placeholderTone: 'blush' | 'lavender' | 'champagne' | 'sage' | 'twilight' | 'peach';
  tiltDeg: number;
}

export interface WishItem {
  id: string;
  number: string;
  text: string;
  accentNote: string;
}

export interface BirthdayConfig {
  nickname: string;
  birthdayDate: string;
  siteTitle: string;
  music: {
    filePath: string;
    trackTitle: string;
    artistSubtitle: string;
  };
  colors: {
    cream: string;
    pastelPink: string;
    lavender: string;
    roseGold: string;
    ink: string;
  };
  opening: {
    title: string;
    subtitle: string;
    buttonLabel: string;
    envelopeHint: string;
  };
  hero: {
    kicker: string;
    heading: string;
    subtitle: string;
    ctaLabel: string;
  };
  memories: {
    kicker: string;
    heading: string;
    subheading: string;
    items: MemoryItem[];
  };
  wishes: {
    kicker: string;
    heading: string;
    subheading: string;
    items: WishItem[];
  };
  letter: {
    kicker: string;
    heading: string;
    salutation: string;
    message: string;
    signOff: string;
  };
  blessings: {
    kicker: string;
    heading: string;
    message: string;
    closingNote: string;
  };
  finale: {
    heading: string;
    message: string;
    finalLine: string;
  };
  navigation: Array<{
    id: string;
    label: string;
  }>;
}

/**
 * ============================================================================
 * PERSONALIZATION CONFIGURATION
 * Edit any text, nickname, date, music path, photo URL, or message below
 * to customize this birthday surprise for Panda.
 * ============================================================================
 */
export const DEFAULT_BIRTHDAY_CONFIG: BirthdayConfig = {
  nickname: 'Panda',
  birthdayDate: 'A Very Special Day',
  siteTitle: 'A Little World For Panda',
  music: {
    // Place your MP3 file in public/assets/birthday-song.mp3
    // or upload a track directly in the floating player.
    filePath: '/assets/birthday-song.mp3',
    trackTitle: 'Birthday Melody',
    artistSubtitle: 'Playing softly for Panda',
  },
  colors: {
    cream: '#FFFBF7',
    pastelPink: '#FBE8EE',
    lavender: '#EFE8F7',
    roseGold: '#B8736A',
    ink: '#2D2129',
  },
  opening: {
    title: 'A Little Surprise For You, Panda 🐼',
    subtitle: 'Someone made a little corner of happiness just for you.',
    buttonLabel: 'Open Your Surprise 💌',
    envelopeHint: 'Tap to unseal your birthday surprise',
  },
  hero: {
    kicker: 'Celebration Journal',
    heading: 'Happy Birthday, Panda! 🎀',
    subtitle:
      'Today is all about you, your happiness, and all the beautiful things waiting for you.',
    ctaLabel: 'Explore Your Little World ✨',
  },
  memories: {
    kicker: 'Memory Scrapbook',
    heading: 'Pages Filled With Favorite Moments',
    subheading:
      'A quiet collection of Polaroid memories, captured and kept close. Tap any frame to take a closer look.',
    items: [
      {
        id: 'mem-1',
        imageUrl: '',
        caption: 'Add a favorite photograph here ✨',
        dateLabel: 'Chapter 01',
        placeholderTone: 'blush',
        tiltDeg: -2.2,
      },
      {
        id: 'mem-2',
        imageUrl: '',
        caption: 'A moment worth keeping forever',
        dateLabel: 'Chapter 02',
        placeholderTone: 'lavender',
        tiltDeg: 1.8,
      },
      {
        id: 'mem-3',
        imageUrl: '',
        caption: 'Smiles, laughter, and sunlit days',
        dateLabel: 'Chapter 03',
        placeholderTone: 'champagne',
        tiltDeg: -1.4,
      },
      {
        id: 'mem-4',
        imageUrl: '',
        caption: 'A quiet little memory to cherish',
        dateLabel: 'Chapter 04',
        placeholderTone: 'peach',
        tiltDeg: 2.1,
      },
      {
        id: 'mem-5',
        imageUrl: '',
        caption: 'Golden hour & happy conversations',
        dateLabel: 'Chapter 05',
        placeholderTone: 'twilight',
        tiltDeg: -1.9,
      },
      {
        id: 'mem-6',
        imageUrl: '',
        caption: 'Here is to many more memories ahead',
        dateLabel: 'Chapter 06',
        placeholderTone: 'sage',
        tiltDeg: 1.5,
      },
    ],
  },
  wishes: {
    kicker: 'Wishes For Your Dreams',
    heading: 'Little Wishes For Your Beautiful Future',
    subheading:
      'Five quiet hopes folded like paper butterflies, sent your way for the year ahead.',
    items: [
      {
        id: 'wish-1',
        number: '01',
        text: 'May all your dreams come true.',
        accentNote: 'Dream deeply',
      },
      {
        id: 'wish-2',
        number: '02',
        text: 'May happiness always find its way to you.',
        accentNote: 'Pure joy',
      },
      {
        id: 'wish-3',
        number: '03',
        text: 'May your hard work bring you beautiful success.',
        accentNote: 'Bright milestones',
      },
      {
        id: 'wish-4',
        number: '04',
        text: 'May you always find reasons to smile.',
        accentNote: 'Warmth every day',
      },
      {
        id: 'wish-5',
        number: '05',
        text: 'May your life be filled with peace, love, and beautiful surprises.',
        accentNote: 'Endless grace',
      },
    ],
  },
  letter: {
    kicker: 'A Special Letter',
    heading: 'A Little Message For You',
    salutation: 'Dear Panda,',
    message: `Happy Birthday, Panda! ❤️

I hope this new chapter of your life brings you endless happiness, beautiful opportunities, and everything your heart has been wishing for.

May all your dreams come true. Keep smiling, keep growing, and never stop believing in yourself.

May Lord Krishna always bless you, guide you, and protect you throughout your journey.

You deserve all the beautiful things life has to offer.

Have the most wonderful birthday! 🦋`,
    signOff: 'With warmth & brightest wishes',
  },
  blessings: {
    kicker: 'Sacred Blessings',
    heading: 'May Krishna Always Guide Your Path',
    message:
      'May Lord Krishna bless your journey, fulfill your dreams, and fill your life with peace, strength, and happiness.',
    closingNote: 'Peace · Grace · Light',
  },
  finale: {
    heading: 'One Last Little Wish...',
    message:
      'No matter where life takes you, I genuinely hope it takes you somewhere beautiful.',
    finalLine: 'Stay happy, Panda. Always keep smiling. ❤️',
  },
  navigation: [
    { id: 'home', label: 'Home' },
    { id: 'memories', label: 'Memories' },
    { id: 'wishes', label: 'Wishes' },
    { id: 'letter', label: 'Letter' },
    { id: 'blessings', label: 'Blessings' },
  ],
};
