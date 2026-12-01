const SUPABASE_URL = "https://krshcdpeagskvthblcua.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_KS1210Okib8yhB1VTP_7Ag_MgwIG-Lj";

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
