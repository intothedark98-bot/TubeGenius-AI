const SUPABASE_URL = "https://krshcdpeagskvthblcua.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtyc2hjZHBlYWdza3Z0aGJsY3VhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQyODMwNDYsImV4cCI6MjA5OTg1OTA0Nn0.X3M4sLfkMbO1ahr9k7-qO80gh0OUQxRdDWNs3mj4_yY";

const { createClient } = supabase;

const supabaseClient = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

window.supabaseClient = supabaseClient;


// Google sign-in (login and signup pages)
document.querySelectorAll(".google-btn").forEach((button) => {
    button.addEventListener("click", async () => {
        button.disabled = true;

        const { error } = await supabaseClient.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: new URL("dashboard.html", window.location.href).href
            }
        });

        if (error) {
            alert(error.message);
            button.disabled = false;
        }
    });
});
