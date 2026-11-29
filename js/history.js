(async () => {
    await TG.ready;
    const list = document.getElementById("history-list");
    const search = document.getElementById("history-search");
    let items = [];

    function block(label, text) {
        const box = TG.el("div", "history-block");
        const top = TG.el("div", "result-top");
        const button = TG.el("button", "copy-btn", "📋 Copy");
        button.type = "button";
        button.addEventListener("click", () => TG.copy(text, button));
        top.append(TG.el("h4", "", label), button);
        box.append(top, TG.el("p", "pre", text));
        return box;
    }

    function card(item) {
        const details = TG.el("details", "result-card history-card");
        const summary = TG.el("summary");
        const info = [item.category, item.language, new Date(item.created_at).toLocaleString()];
        summary.append(
            TG.el("strong", "", item.title || item.topic),
            TG.el("span", "muted", info.filter(Boolean).join(" • "))
        );

        const remove = TG.el("button", "danger-btn", "Delete");
        remove.type = "button";
        remove.addEventListener("click", async () => {
            if (!confirm("Delete this optimization?")) return;
            const { error } = await TG.client.from("optimizations").delete().eq("id", item.id);
            if (error) {
                alert(error.message);
                return;
            }
            items = items.filter((i) => i.id !== item.id);
            render();
        });

        details.append(
            summary,
            TG.el("p", "muted", `Topic: ${item.topic}`),
            block("Title", item.title || ""),
            block("Description", item.description || ""),
            block("Tags", item.tags || ""),
            remove
        );
        return details;
    }

    function render() {
        const term = search.value.trim().toLowerCase();
        const shown = items.filter((i) =>
            `${i.topic} ${i.title}`.toLowerCase().includes(term));
        if (!shown.length) {
            const message = items.length ? "No matches found." : "No optimizations yet.";
            list.replaceChildren(TG.el("p", "muted", message));
            return;
        }
        list.replaceChildren(...shown.map(card));
    }

    try {
        items = await TG.getHistory();
        search.addEventListener("input", render);
        render();
    } catch (err) {
        console.error(err);
        list.replaceChildren(TG.el("p", "muted", TG.HISTORY_ERROR));
    }
})();
