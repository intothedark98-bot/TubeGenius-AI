// Shared by every dashboard page: login check, logout and small helpers.
window.TG = (() => {
    const client = window.supabaseClient;

    const ready = new Promise((resolve) => {
        document.addEventListener("DOMContentLoaded", async () => {
            const { data: { session } } = await client.auth.getSession();
            const logout = document.getElementById("logout-link");

            if (!session) {
                if (document.body.dataset.auth === "required") {
                    window.location.href = "login.html";
                    return;
                }
                if (logout) {
                    logout.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> Login';
                    logout.href = "login.html";
                }
                resolve(null);
                return;
            }

            if (logout) {
                logout.addEventListener("click", async (e) => {
                    e.preventDefault();
                    const { error } = await client.auth.signOut();
                    if (error) {
                        alert(error.message);
                        return;
                    }
                    window.location.href = "login.html";
                });
            }
            resolve(session.user);
        });
    });

    async function getProfile(userId) {
        const { data, error } = await client
            .from("profiles").select("*").eq("id", userId).single();
        if (error) throw error;
        return data;
    }

    async function getHistory(limit = 1000) {
        const { data, error } = await client
            .from("optimizations")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(limit);
        if (error) throw error;
        return data;
    }

    const isFree = (profile) => (profile.plan || "free").toLowerCase() === "free";

    // Creates an element with plain text (never raw HTML from users or AI).
    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    async function copy(text, button) {
        try {
            await navigator.clipboard.writeText(text);
            const old = button.textContent;
            button.textContent = "✅ Copied";
            setTimeout(() => (button.textContent = old), 1500);
        } catch (err) {
            alert("Couldn't copy. Please select the text and copy it manually.");
        }
    }

    const HISTORY_ERROR =
        "Couldn't load your history. Make sure you ran supabase.sql in the Supabase SQL Editor.";

    return { client, ready, getProfile, getHistory, isFree, el, copy, HISTORY_ERROR };
})();

// Hamburger menu (phones)
document.addEventListener("DOMContentLoaded", () => {
    const sidebar = document.querySelector(".sidebar");
    if (!sidebar) return;

    const button = TG.el("button", "menu-btn", "☰");
    button.type = "button";
    button.setAttribute("aria-label", "Open menu");
    button.setAttribute("aria-expanded", "false");
    const overlay = TG.el("div", "menu-overlay");
    document.body.append(button, overlay);

    function setMenu(open) {
        sidebar.classList.toggle("open", open);
        overlay.classList.toggle("open", open);
        button.textContent = open ? "✕" : "☰";
        button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        button.setAttribute("aria-expanded", String(open));
    }

    button.addEventListener("click", () => setMenu(!sidebar.classList.contains("open")));
    overlay.addEventListener("click", () => setMenu(false));
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") setMenu(false);
    });
});
