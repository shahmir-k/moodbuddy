// Insight messages — short therapeutic notes shown after a mood log when
// the history reveals something noteworthy. Picks the highest-priority match.
//
// Each rule receives the post-log stats plus { mood, entryCount, sameMoodRun }.
// Returns { emoji, title, body } or null. Rules are checked in order; first
// match wins. Keep messages short (~12 words body) and warm.

const INSIGHT_RULES = [
    {
        id: 'first_ever',
        match: (ctx) => ctx.stats.totalLogs === 1,
        message: () => ({
            emoji: '👋',
            title: 'First check-in',
            body: 'Welcome. Even one log a day grows into a habit.',
        }),
    },
    {
        id: 'streak_7',
        match: (ctx) => ctx.stats.currentStreak === 7,
        message: () => ({
            emoji: '🔥',
            title: 'A whole week',
            body: 'Seven days in a row. That\'s a real habit, not a fluke.',
        }),
    },
    {
        id: 'streak_3',
        match: (ctx) => ctx.stats.currentStreak === 3,
        message: () => ({
            emoji: '✨',
            title: 'Three in a row',
            body: 'You showed up three days running. Keep going.',
        }),
    },
    {
        id: 'first_negative',
        match: (ctx) =>
            ctx.stats.negativeLogged === 1 &&
            new Set(['sad', 'anxious', 'angry', 'tired']).has(ctx.mood),
        message: () => ({
            emoji: '💛',
            title: 'Honesty matters',
            body: 'Hard moods deserve to be logged too. You\'ve got this.',
        }),
    },
    {
        id: 'negative_run_3',
        match: (ctx) => ctx.sameMoodRun >= 3 &&
            new Set(['sad', 'anxious', 'angry', 'tired']).has(ctx.mood),
        message: (ctx) => ({
            emoji: '🤍',
            title: `${ctx.sameMoodRun} ${MOODS_BY_ID[ctx.mood].label.toLowerCase()} days`,
            body: 'It\'s okay to have a stretch. Tomorrow doesn\'t have to match.',
        }),
    },
    {
        id: 'logged_twice_today',
        match: (ctx) => {
            const today = ctx.stats.last7?.[6];
            const todaysCount = today
                ? // count entries on today's date
                  Storage.load().moodEntries.filter(e => e.date === today.date).length
                : 0;
            return todaysCount === 2;
        },
        message: () => ({
            emoji: '🔁',
            title: 'Two check-ins today',
            body: 'Feelings shift. Logging both is more honest than averaging.',
        }),
    },
    // Time-of-day insights — gentle awareness of when the user is logging.
    // Lower priority than milestone rules above; higher than no-message at all.
    {
        id: 'late_night',
        match: (ctx) => ctx.hour >= 22 || ctx.hour < 5,
        message: () => ({
            emoji: '🌙',
            title: 'Late check-in',
            body: 'It\'s late. Whatever today held, you can put it down now.',
        }),
    },
    {
        id: 'early_morning',
        match: (ctx) => ctx.hour >= 5 && ctx.hour < 8,
        message: () => ({
            emoji: '🌅',
            title: 'Early start',
            body: 'A check-in before the day begins. Set the tone gently.',
        }),
    },
    {
        id: 'midday',
        match: (ctx) => ctx.hour >= 12 && ctx.hour < 14,
        message: () => ({
            emoji: '☀️',
            title: 'Mid-day pause',
            body: 'Halfway through. Good time to notice how the morning landed.',
        }),
    },
    {
        id: 'evening_winddown',
        match: (ctx) => ctx.hour >= 19 && ctx.hour < 22,
        message: () => ({
            emoji: '🕯️',
            title: 'Evening check-in',
            body: 'Today has its shape now. Honoring it counts.',
        }),
    },
];

// Compute "consecutive same-mood streak ending today" for context.
function sameMoodRun(state, mood) {
    const days = [...new Set(state.moodEntries.map(e => e.date))].sort();
    if (!days.length) return 0;
    // For each day, the most-intense entry's mood (matching stats.last7 logic).
    const byDate = {};
    for (const e of state.moodEntries) {
        const cur = byDate[e.date];
        if (!cur || e.intensity > cur.intensity) byDate[e.date] = e;
    }
    let run = 0;
    for (let i = days.length - 1; i >= 0; i--) {
        if (byDate[days[i]].mood === mood) run++;
        else break;
    }
    return run;
}

function pickInsight(mood) {
    const state = Storage.load();
    const stats = Storage.stats();
    const ctx = {
        mood,
        stats,
        entryCount: state.moodEntries.length,
        sameMoodRun: sameMoodRun(state, mood),
        hour: new Date().getHours(),
    };
    for (const rule of INSIGHT_RULES) {
        if (rule.match(ctx)) return { id: rule.id, ...rule.message(ctx) };
    }
    return null;
}
