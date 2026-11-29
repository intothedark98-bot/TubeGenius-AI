(async () => {
    const user = await TG.ready;
    const set = (id, text) => (document.getElementById(id).textContent = text);

    try {
        const profile = await TG.getProfile(user.id);
        const name = profile.full_name || "Creator";
        set("welcome-name", `Welcome Back, ${name} 👋`);
        set("profile-name", name);
        set("plan", profile.plan || "Free");
        set("usage", `${profile.videos_used} / ${TG.isFree(profile) ? 3 : "∞"} Optimizations`);
    } catch (err) {
        console.error(err);
        ["profile-name", "plan", "usage"].forEach((id) => set(id, "Unavailable"));
    }

    const list = document.getElementById("recent-list");
    try {
        const items = await TG.getHistory(5);
        if (!items.length) {
            list.replaceChildren(TG.el("p", "", "No optimizations yet."));
            return;
        }
        list.replaceChildren(...items.map((item) => {
            const row = TG.el("a", "recent-row");
            row.href = "history.html";
            row.append(
                TG.el("strong", "", item.title || item.topic),
                TG.el("span", "", new Date(item.created_at).toLocaleDateString())
            );
            return row;
        }));
    } catch (err) {
        console.error(err);
        list.replaceChildren(TG.el("p", "", TG.HISTORY_ERROR));
    }
})();
