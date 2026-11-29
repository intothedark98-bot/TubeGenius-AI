(async () => {
    const user = await TG.ready;
    if (!user) return;
    try {
        const profile = await TG.getProfile(user.id);
        const plan = (profile.plan || "free").toLowerCase();
        const badge = document.getElementById(`${plan}-badge`);
        if (badge) badge.textContent = "Your current plan";
    } catch (err) {
        console.error(err);
    }
})();
