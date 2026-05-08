// Mood history view: streaks, mood breakdown, last 7 days, recent journal entries.

class StatsScene extends Phaser.Scene {
    constructor() { super('Stats'); }

    create() {
        this.add.rectangle(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, 0xfaf3e7).setOrigin(0);
        this.add.text(CANVAS_WIDTH / 2, 32, 'Your mood history', {
            fontFamily: 'Arial', fontSize: '26px', fontStyle: 'bold', color: '#333',
        }).setOrigin(0.5);

        const stats = Storage.stats();

        if (stats.totalLogs === 0) {
            this.add.text(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, 'Log a mood to start your history.', {
                fontFamily: 'Arial', fontSize: '18px', color: '#777',
            }).setOrigin(0.5);
        } else {
            this.drawStreakRow(stats, 76);
            this.drawHeatmap(140);
            this.drawMoodBreakdown(stats, 320);
            this.drawJournalList(490);
        }

        makeButton(this, CANVAS_WIDTH / 2, CANVAS_HEIGHT - 40, '← Back', {
            width: 200, fill: 0x999999, fillHover: 0xbbbbbb,
            onClick: () => this.scene.start('Home'),
        });
    }

    drawStreakRow(stats, y) {
        const cellW = 200;
        const totalW = cellW * 3;
        const x0 = (CANVAS_WIDTH - totalW) / 2 + cellW / 2;
        const cells = [
            { label: 'Current streak', value: `${stats.currentStreak} 🔥` },
            { label: 'Longest streak', value: `${stats.longestStreak}` },
            { label: 'Total logs',     value: `${stats.totalLogs}` },
        ];
        cells.forEach((c, i) => {
            const cx = x0 + i * cellW;
            this.add.rectangle(cx, y, cellW - 16, 56, 0xffffff)
                .setStrokeStyle(2, 0xddd2bf);
            this.add.text(cx, y - 10, c.value, {
                fontFamily: 'Arial', fontSize: '22px', fontStyle: 'bold', color: '#333',
            }).setOrigin(0.5);
            this.add.text(cx, y + 14, c.label, {
                fontFamily: 'Arial', fontSize: '11px', color: '#666',
            }).setOrigin(0.5);
        });
    }

    // 30-day heatmap: 6 cols × 5 rows. Each cell colored by that day's
    // dominant mood (most-intense entry), gray if no entry. Most recent day
    // is bottom-right (col 5, row 4).
    drawHeatmap(y) {
        this.add.text(40, y - 4, 'Last 30 days', {
            fontFamily: 'Arial', fontSize: '14px', fontStyle: 'bold', color: '#444',
        });

        const state = Storage.load();
        const byDate = {};
        for (const e of state.moodEntries) {
            const cur = byDate[e.date];
            if (!cur || e.intensity > cur.intensity) byDate[e.date] = e;
        }

        const days = [];
        for (let i = 29; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            days.push({ date: ds, entry: byDate[ds] ?? null, dayNum: d.getDate() });
        }

        const cellSize = 30;
        const gap = 4;
        const cols = 6, rows = 5;
        const totalW = cols * cellSize + (cols - 1) * gap;
        const startX = (CANVAS_WIDTH - totalW) / 2;
        const startY = y + 18;

        days.forEach((d, i) => {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const x = startX + col * (cellSize + gap);
            const cy = startY + row * (cellSize + gap);
            const mood = d.entry ? MOODS_BY_ID[d.entry.mood] : null;
            const fill = mood
                ? Phaser.Display.Color.HexStringToColor(mood.color).color
                : 0xeeeeee;
            const isToday = i === days.length - 1;
            this.add.rectangle(x, cy, cellSize, cellSize, fill)
                .setOrigin(0)
                .setStrokeStyle(isToday ? 2 : 1, isToday ? 0x333333 : 0xbbbbbb);
            if (mood) {
                this.add.text(x + cellSize / 2, cy + cellSize / 2, mood.emoji, {
                    fontSize: '14px', fontFamily: 'Apple Color Emoji, Segoe UI Emoji, Arial',
                }).setOrigin(0.5);
            } else {
                this.add.text(x + cellSize / 2, cy + cellSize / 2, String(d.dayNum), {
                    fontFamily: 'Arial', fontSize: '10px', color: '#aaa',
                }).setOrigin(0.5);
            }
        });

        // Subtle range labels
        this.add.text(startX, startY + rows * (cellSize + gap), '30 days ago', {
            fontFamily: 'Arial', fontSize: '10px', color: '#888',
        });
        this.add.text(startX + totalW, startY + rows * (cellSize + gap), 'today', {
            fontFamily: 'Arial', fontSize: '10px', color: '#888',
        }).setOrigin(1, 0);
    }

    drawMoodBreakdown(stats, y) {
        this.add.text(40, y - 4, 'Mood breakdown', {
            fontFamily: 'Arial', fontSize: '14px', fontStyle: 'bold', color: '#444',
        });
        const max = Math.max(1, ...Object.values(stats.moodCounts));
        const rowH = 22;
        const barX = 180;
        const barMaxW = 480;
        let row = 0;
        for (const mood of MOODS) {
            const count = stats.moodCounts[mood.id] ?? 0;
            const cy = y + 26 + row * rowH;
            this.add.text(48, cy, `${mood.emoji}  ${mood.label}`, {
                fontSize: '14px', fontFamily: 'Apple Color Emoji, Segoe UI Emoji, Arial', color: '#333',
            }).setOrigin(0, 0.5);
            const barW = barMaxW * (count / max);
            this.add.rectangle(barX, cy, barMaxW, 14, 0xeeeeee).setOrigin(0, 0.5);
            if (count > 0) {
                const fill = Phaser.Display.Color.HexStringToColor(mood.color).color;
                this.add.rectangle(barX, cy, Math.max(2, barW), 14, fill).setOrigin(0, 0.5);
            }
            this.add.text(barX + barMaxW + 12, cy, String(count), {
                fontFamily: 'Arial', fontSize: '12px', color: '#444',
            }).setOrigin(0, 0.5);
            row++;
        }
    }

    drawJournalList(y) {
        const recent = Storage.recentJournal(3);
        this.add.text(40, y - 4, 'Recent journal', {
            fontFamily: 'Arial', fontSize: '14px', fontStyle: 'bold', color: '#444',
        });
        if (!recent.length) {
            this.add.text(40, y + 24, 'No journal entries yet.', {
                fontFamily: 'Arial', fontSize: '12px', color: '#999',
            });
            return;
        }
        recent.forEach((j, i) => {
            const cy = y + 24 + i * 38;
            const mood = j.moodEntry ? MOODS_BY_ID[j.moodEntry.mood] : null;
            const emoji = mood ? mood.emoji : '📝';
            const date = j.moodEntry ? j.moodEntry.date : '';
            const preview = j.text.length > 90 ? j.text.slice(0, 87) + '…' : j.text;
            this.add.text(48, cy, emoji, {
                fontSize: '18px', fontFamily: 'Apple Color Emoji, Segoe UI Emoji, Arial',
            });
            this.add.text(80, cy - 6, `${date}`, {
                fontFamily: 'Arial', fontSize: '11px', color: '#888',
            });
            this.add.text(80, cy + 8, preview, {
                fontFamily: 'Arial', fontSize: '12px', color: '#333',
                wordWrap: { width: CANVAS_WIDTH - 120 },
            });
        });
    }
}
