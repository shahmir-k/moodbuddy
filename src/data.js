// Static catalog: looks, moods, unlock rules, rooms.

// Room backgrounds keyed by atmosphere. Picked automatically based on the
// most recent mood — see roomKeyForMood().
const ROOMS = {
    default: { key: 'room_default', file: 'assets/rooms/bedroom_default.png' },
    sunny:   { key: 'room_sunny',   file: 'assets/rooms/bedroom_sunny.png'   },
    rainy:   { key: 'room_rainy',   file: 'assets/rooms/bedroom_rainy.png'   },
    sunset:  { key: 'room_sunset',  file: 'assets/rooms/bedroom_sunset.png'  },
};

// Map a mood id to a room atmosphere. Anything not listed falls back to default.
const MOOD_TO_ROOM = {
    happy:   'sunny',
    excited: 'sunny',
    calm:    'sunset',
    tired:   'sunset',
    sad:     'rainy',
    anxious: 'rainy',
    angry:   'default',
};

function roomKeyForMood(moodId) {
    const atmos = MOOD_TO_ROOM[moodId] ?? 'default';
    return ROOMS[atmos].key;
}


// Each look = one full-character sprite generated via nano-banana.
// `key` is the Phaser texture key (post chroma-key), `file` is the source PNG.
// `starter: true` means the look is offered in the character creator.
const LOOKS = {
    brown_hoodie: {
        id: 'brown_hoodie',
        name: 'Cozy Hoodie',
        file: 'assets/buddy/look_brown_hoodie.png',
        key: 'look_brown_hoodie',
        starter: true,
    },
    blonde_dress: {
        id: 'blonde_dress',
        name: 'Daisy Dress',
        file: 'assets/buddy/look_blonde_dress.png',
        key: 'look_blonde_dress',
        starter: true,
    },
    black_casual: {
        id: 'black_casual',
        name: 'Casual Tee',
        file: 'assets/buddy/look_black_casual.png',
        key: 'look_black_casual',
        starter: true,
    },
    dark_cardigan: {
        id: 'dark_cardigan',
        name: 'Soft Cardigan',
        file: 'assets/buddy/look_dark_cardigan.png',
        key: 'look_dark_cardigan',
        starter: true,
    },
    // Underwear-only base sprites; not starters but kept for future
    // wardrobe items / variant generation.
    bald_basic: {
        id: 'bald_basic',
        name: 'Just Out of Bed',
        file: 'assets/buddy/look_bald_basic.png',
        key: 'look_bald_basic',
        starter: false,
    },
    brown_hair_basic: {
        id: 'brown_hair_basic',
        name: 'Bedhead',
        file: 'assets/buddy/look_brown_hair_basic.png',
        key: 'look_brown_hair_basic',
        starter: false,
    },
};

const STARTER_LOOK_IDS = Object.values(LOOKS).filter(l => l.starter).map(l => l.id);

// Mood definitions. Emoji shown in thought-bubble reaction.
const MOODS = [
    { id: 'happy',   label: 'Happy',   emoji: '😊', color: '#f6c945', positive: true  },
    { id: 'excited', label: 'Excited', emoji: '🤩', color: '#ff7eb6', positive: true  },
    { id: 'calm',    label: 'Calm',    emoji: '😌', color: '#7fc6a4', positive: true  },
    { id: 'tired',   label: 'Tired',   emoji: '😴', color: '#a4a4d6', positive: false },
    { id: 'anxious', label: 'Anxious', emoji: '😰', color: '#9ec5e0', positive: false },
    { id: 'sad',     label: 'Sad',     emoji: '😢', color: '#7daee0', positive: false },
    { id: 'angry',   label: 'Angry',   emoji: '😠', color: '#e07a7a', positive: false },
];

const MOODS_BY_ID = Object.fromEntries(MOODS.map(m => [m.id, m]));

// Unlockable looks/decor beyond the starters. Each rule has a condition over
// Storage.stats(). `type` is 'outfit' (replaces the buddy sprite) or 'decor'
// (overlays the room at a fixed position). When art exists, the wardrobe
// shows it; otherwise a placeholder gift icon is shown.
const UNLOCK_RULES = [
    {
        id: 'streak3_tracksuit',
        type: 'outfit',
        name: 'Streak Tracksuit',
        hint: 'Log your mood 3 days in a row',
        file: 'assets/buddy/look_tracksuit.png',
        condition: (stats) => stats.currentStreak >= 3,
    },
    {
        id: 'variety_sweater',
        type: 'outfit',
        name: 'Self-Awareness Sweater',
        hint: 'Log 5 different moods',
        file: 'assets/buddy/look_sweater.png',
        condition: (stats) => stats.uniqueMoodCount >= 5,
    },
    {
        id: 'comfort_pajamas',
        type: 'outfit',
        name: 'Comfort Pajamas',
        hint: 'Be honest about a hard day',
        file: 'assets/buddy/look_pajamas.png',
        condition: (stats) => stats.negativeLogged >= 1,
    },
    {
        id: 'volume10_jacket',
        type: 'outfit',
        name: 'Veteran Jacket',
        hint: 'Log your mood 10 times',
        file: 'assets/buddy/look_jacket.png',
        condition: (stats) => stats.totalLogs >= 10,
    },
    {
        id: 'calm_cushion',
        type: 'decor',
        name: 'Meditation Cushion',
        hint: 'Log "calm" 3 times',
        file: 'assets/decor/cushion.png',
        // Anchored at the bottom-center of the sprite so it sits on the floor.
        place: { x: 230, y: 560, height: 80, origin: [0.5, 1] },
        condition: (stats) => (stats.moodCounts?.calm ?? 0) >= 3,
    },
    {
        id: 'positive_poster',
        type: 'decor',
        name: 'Sunshine Poster',
        hint: 'Log 3 positive moods',
        file: 'assets/decor/poster_sunshine.png',
        // High on the left wall between the window and bookshelf, clear of UI.
        place: { x: 320, y: 140, height: 110, origin: [0.5, 0.5] },
        condition: (stats) => {
            const c = stats.moodCounts ?? {};
            return (c.happy ?? 0) + (c.excited ?? 0) + (c.calm ?? 0) >= 3;
        },
    },
];

// Convenience accessors split by type.
const OUTFIT_RULES = UNLOCK_RULES.filter(r => r.type !== 'decor');
const DECOR_RULES  = UNLOCK_RULES.filter(r => r.type === 'decor');

// Unified lookup: a "look" can be a starter (LOOKS) or an unlock-rule reward
// (UNLOCK_RULES). Texture key conventions: LOOKS use `look.key`, rule rewards
// are keyed by their rule id after chroma-key.
function getLookTextureKey(lookId) {
    if (LOOKS[lookId]) return LOOKS[lookId].key;
    const rule = UNLOCK_RULES.find(r => r.id === lookId);
    if (rule) return rule.id;
    return LOOKS[Object.keys(LOOKS)[0]].key;
}

function getLookName(lookId) {
    if (LOOKS[lookId]) return LOOKS[lookId].name;
    const rule = UNLOCK_RULES.find(r => r.id === lookId);
    return rule?.name ?? 'Unknown';
}

// Evaluate rules and return any new unlocks (not already in s.unlocks).
function evaluateUnlocks() {
    const s = Storage.load();
    const stats = Storage.stats();
    const fresh = [];
    for (const rule of UNLOCK_RULES) {
        if (s.unlocks.includes(rule.id)) continue;
        if (rule.condition(stats)) fresh.push(rule);
    }
    for (const rule of fresh) Storage.addUnlock(rule.id);
    return fresh;
}
