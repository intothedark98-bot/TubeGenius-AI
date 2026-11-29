document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("signup-form");

    if (!form) {
        alert("Signup form not found.");
        return;
    }

    const button = form.querySelector('button[type="submit"]');

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const fullName = document.getElementById("fullname").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (password !== confirmPassword) {
            alert("Passwords do not match.");
            return;
        }

        button.disabled = true;

        try {

            const { data, error } = await window.supabaseClient.auth.signUp({
                email,
                password,
                options: {
                    // Saved with the account; the database trigger creates the profile.
                    data: { full_name: fullName },
                    // Where the link in the verification email brings the user.
                    emailRedirectTo: new URL("login.html", window.location.href).href
                }
            });

            if (error) {
                alert(error.message);
                return;
            }

            if (data.session) {
                alert("🎉 Account created successfully!");
            } else {
                alert("📧 Check your email and click the verification link, then log in.");
            }

            window.location.href = "login.html";

        } catch (err) {
            console.error(err);
            alert("Unexpected Error: " + err.message);
        } finally {
            button.disabled = false;
        }

    });

});
