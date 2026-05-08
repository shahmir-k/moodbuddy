// localStorage persistence for moodbuddy.
// Single-user, anon UUID stored on first run. No server, no auth in v1.

const STORAGE_KEY = 'moodbuddy.v1';

const DEFAULT_STATE = {
    userId: null,
    buddy: null,           // { lookId } | null until character creation done
    onboarded: false,      // true after the post-creator tutorial finishes
    moodEntries: [],       // [{ id, date: 'YYYY-MM-DD', mood, intensity, ts }]
    journalEntries: [],    // [{ id, moodEntryId, text, ts }]
    unlocks: [],           // [ruleId | starterLookId, ...]
    equippedDecor: [],     // [decorId, ...] — decor items currently placed in the room
};

function uuid() {
    if (crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'u-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

const Storage = {
    load() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return { ...DEFAULT_STATE };
            const parsed = JSON.parse(raw);
            return { ...DEFAULT_STATE, ...parsed };
        } catch (e) {
            console.error('Failed to load state, resetting', e);
            return { ...DEFAULT_STATE };
        }
    },
    save(state) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    },
    init() {
        const state = this.load();
        if (!state.userId) {
            state.userId = uuid();
            this.save(state);
        }
        return state;
    },
    setBuddy(lookId) {
        const s = this.load();
        s.buddy = { lookId };
        if (!s.unlocks.includes(lookId)) s.unlocks.push(lookId);
        this.save(s);
        return s;
    },
    setOnboarded() {
        const s = this.load();
        s.onboarded = true;
        this.save(s);
        return s;
    },
    equipLook(lookId) {
        const s = this.load();
        if (!s.unlocks.includes(lookId)) return s;
        s.buddy = { lookId };
        this.save(s);
        return s;
    },
    addMoodEntry(mood, intensity) {
        const s = this.load();
        const entry = {
            id: uuid(),
            date: todayStr(),
            mood,
            intensity,
            ts: Date.now(),
        };
        s.moodEntries.push(entry);
        this.save(s);
        return { state: s, entry };
    },
    addJournalEntry(moodEntryId, text) {
        const s = this.load();
        const entry = {
            id: uuid(),
            moodEntryId,
            text,
            ts: Date.now(),
        };
        s.journalEntries.push(entry);
        this.save(s);
        return { state: s, entry };
    },
    addUnlock(lookId) {
        const s = this.load();
        if (!s.unlocks.includes(lookId)) {
            s.unlocks.push(lookId);
            this.save(s);
        }
        return s;
    },
    toggleDecor(decorId) {
        const s = this.load();
        if (!s.unlocks.includes(decorId)) return s;
        const i = s.equippedDecor.indexOf(decorId);
        if (i >= 0) s.equippedDecor.splice(i, 1);
        else s.equippedDecor.push(decorId);
        this.save(s);
        return s;
    },
    // Compute live stats from entries (so we never store derived data).
    stats() {
        const s = this.load();
        const entries = s.moodEntries;
        const dates = [...new Set(entries.map(e => e.date))].sort();
        let currentStreak = 0;
        if (dates.length) {
            const today = todayStr();
            const last = dates[dates.length - 1];
            const gap = daysBetween(last, today);
            if (gap <= 1) {
                currentStreak = 1;
                for (let i = dates.length - 2; i >= 0; i--) {
                    if (daysBetween(dates[i], dates[i + 1]) === 1) currentStreak++;
                    else break;
                }
            }
        }
        const uniqueMoods = new Set(entries.map(e => e.mood));
        const NEGATIVE = new Set(['sad', 'anxious', 'angry', 'tired']);
        const negativeLogged = entries.filter(e => NEGATIVE.has(e.mood)).length;

        // Longest historical streak: walk sorted distinct dates, find the
        // longest consecutive run.
        let longestStreak = 0, run = 0;
        for (let i = 0; i < dates.length; i++) {
            if (i === 0 || daysBetween(dates[i - 1], dates[i]) === 1) run++;
            else run = 1;
            if (run > longestStreak) longestStreak = run;
        }

        // Mood counts for the bar chart.
        const moodCounts = {};
        for (const e of entries) moodCounts[e.mood] = (moodCounts[e.mood] ?? 0) + 1;

        // Last 7 days strip: today and the 6 previous days, with the most
        // intense mood entry of that day (or null if no entry).
        // Use a fresh local-time Date and walk back; parsing a YYYY-MM-DD
        // string goes through the UTC parser and shifts in non-zero timezones.
        const today = todayStr();
        const last7 = [];
        const byDate = {};
        for (const e of entries) {
            const cur = byDate[e.date];
            if (!cur || e.intensity > cur.intensity) byDate[e.date] = e;
        }
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            last7.push({ date: ds, entry: byDate[ds] ?? null });
        }

        return {
            totalLogs: entries.length,
            currentStreak,
            longestStreak,
            uniqueMoodCount: uniqueMoods.size,
            uniqueMoods,
            negativeLogged,
            loggedToday: entries.some(e => e.date === today),
            moodCounts,
            last7,
        };
    },

    // Most recent mood entry's mood id, or null.
    lastMood() {
        const s = this.load();
        if (!s.moodEntries.length) return null;
        let latest = s.moodEntries[0];
        for (const e of s.moodEntries) if (e.ts > latest.ts) latest = e;
        return latest.mood;
    },

    // Latest N journal entries, newest first, with their mood entry attached.
    recentJournal(n = 3) {
        const s = this.load();
        const moodById = Object.fromEntries(s.moodEntries.map(m => [m.id, m]));
        return [...s.journalEntries]
            .sort((a, b) => b.ts - a.ts)
            .slice(0, n)
            .map(j => ({ ...j, moodEntry: moodById[j.moodEntryId] ?? null }));
    },
};
