(async () => {
    const user = await TG.ready;
    const nameInput = document.getElementById("settings-name");
    document.getElementById("settings-email").value = user.email;

    try {
        nameInput.value = (await TG.getProfile(user.id)).full_name || "";
    } catch (err) {
        console.error(err);
    }

    document.getElementById("profile-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const fullName = nameInput.value.trim();
        if (!fullName) return alert("Please enter your name.");
        const { data, error } = await TG.client
            .from("profiles").update({ full_name: fullName }).eq("id", user.id).select();
        if (error) return alert(error.message);
        if (!data.length) return alert("Name wasn't saved. Check the update policy on profiles.");
        alert("Name updated.");
    });

    document.getElementById("password-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const password = document.getElementById("new-password").value;
        if (password !== document.getElementById("confirm-password").value) {
            return alert("Passwords do not match.");
        }
        const { error } = await TG.client.auth.updateUser({ password });
        if (error) return alert(error.message);
        e.target.reset();
        alert("Password updated.");
    });
})();
