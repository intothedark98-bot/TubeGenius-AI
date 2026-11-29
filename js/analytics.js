(async () => {
    await TG.ready;
    const status = document.getElementById("analytics-status");

    function bars(id, rows) {
        const max = Math.max(1, ...rows.map((r) => r[1]));
        document.getElementById(id).replaceChildren(...rows.map(([label, count]) => {
            const row = TG.el("div", "bar-row");
            const track = TG.el("div", "bar-track");
            const fill = TG.el("div", "bar-fill");
            fill.style.width = `${(count / max) * 100}%`;
            track.append(fill);
            row.append(TG.el("span", "", label), track, TG.el("strong", "", String(count)));
            return row;
        }));
    }

    function countBy(items, key) {
        const counts = new Map();
        items.forEach((i) => {
            const value = i[key] || "Other";
            counts.set(value, (counts.get(value) || 0) + 1);
        });
        return [...counts].sort((a, b) => b[1] - a[1]);
    }

    try {
        const items = await TG.getHistory();
        const days = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            const count = items.filter(
                (x) => new Date(x.created_at).toDateString() === d.toDateString()).length;
            return [d.toLocaleDateString(undefined, { weekday: "short", day: "numeric" }), count];
        });
        const categories = countBy(items, "category");

        document.getElementById("stat-total").textContent = items.length;
        document.getElementById("stat-week").textContent = days.reduce((s, d) => s + d[1], 0);
        document.getElementById("stat-category").textContent = categories[0]?.[0] || "—";

        if (!items.length) {
            status.textContent = "Generate your first optimization to see charts here.";
            return;
        }
        status.textContent = "";
        bars("chart-days", days);
        bars("chart-category", categories);
        bars("chart-language", countBy(items, "language"));
    } catch (err) {
        console.error(err);
        status.textContent = TG.HISTORY_ERROR;
    }
})();
