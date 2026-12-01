const form = document.getElementById("optimize-form");
const loadingBox = document.getElementById("loading-box");

const titleResult = document.getElementById("title-result");
const descriptionResult = document.getElementById("description-result");
const tagsResult = document.getElementById("tags-result");
const thumbnailImage = document.getElementById("thumbnail-image");

const loadingItems = document.querySelectorAll(".loading-box li");

let currentStep = 0;

const submitButton = form.querySelector('button[type="submit"]');
const thumbnailStatus = document.getElementById("thumbnail-status");

document.querySelectorAll(".copy-btn").forEach((button) => {
    button.addEventListener("click", () => {
        const text = button.closest(".result-card").querySelector("p").textContent;
        TG.copy(text.trim(), button);
    });
});

thumbnailImage.addEventListener("load", () => {
    thumbnailImage.style.display = "block";
    thumbnailStatus.textContent = "";
});

thumbnailImage.addEventListener("error", () => {
    thumbnailImage.style.display = "none";
    thumbnailStatus.textContent = "Thumbnail isn't available right now.";
});

setInterval(() => {
    loadingItems.forEach(item => item.classList.remove("active"));
    loadingItems[currentStep].classList.add("active");

    currentStep++;
    if (currentStep >= loadingItems.length) {
        currentStep = 0;
    }
}, 700);

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const { data: { user } } = await supabaseClient.auth.getUser();

    if (!user) {
        alert("Please log in first.");
        return;
    }

    const { data: profile, error } = await supabaseClient
        .from("profiles")
        .select("plan, videos_used")
        .eq("id", user.id)
        .single();

    if (error) {
        alert("Couldn't load your profile.");
        return;
    }

    if (TG.isFree(profile) && profile.videos_used >= 3) {
         showUpgradePopup();
        return;
    }

    loadingBox.style.display = "block";
    submitButton.disabled = true;

    const topic = document.getElementById("topic").value;
    const category = document.getElementById("category").value;
    const audience = document.getElementById("audience").value;
    const language = document.getElementById("language").value;

    try {
                const { data: { session } } = await supabaseClient.auth.getSession();

        const response = await fetch("/api/generate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session?.access_token}`
            },
            body: JSON.stringify({ topic, category, audience, language })
        });

        const data = await response.json();

                loadingBox.style.display = "none";

        if (data.code === "free_limit") {
            showUpgradePopup();
            return;
        }

        if (!response.ok || data.error) {
            alert(data.error?.message || data.error || "Generation failed. Please try again.");
            return;
        }

        const tags = Array.isArray(data.tags) ? data.tags.join(" ") : data.tags;

        document.querySelector(".workspace-empty").style.display = "none";
        document.querySelector(".workspace-results").style.display = "block";

        titleResult.textContent = data.title;
        descriptionResult.textContent = data.description;
        tagsResult.textContent = tags;

        thumbnailImage.style.display = "none";
        thumbnailStatus.textContent = "Loading thumbnail...";
        thumbnailImage.src = data.thumbnail;


        const { error: historyError } = await supabaseClient
            .from("optimizations")
            .insert({
                user_id: user.id,
                topic,
                category,
                audience,
                language,
                title: data.title,
                description: data.description,
                tags,
                thumbnail: data.thumbnail
            });
        if (historyError) {
            console.error(historyError);
            alert("Your result is ready, but it couldn't be saved to History.");
        }

    } catch (err) {
        loadingBox.style.display = "none";
        alert("Something went wrong.");
        console.error(err);
    } finally {
        submitButton.disabled = false;
    }
});

// Upgrade popup shown when the free limit is reached
function showUpgradePopup() {
    const dialog = TG.el("dialog", "upgrade-dialog");
    const plans = TG.el("div", "upgrade-plans");

    [
        ["Pro", "₹99 / month", "50 optimizations per month"],
        ["Ultra", "₹299 / month", "Unlimited optimizations"]
    ].forEach(([name, price, benefit]) => {
        const card = TG.el("div", "upgrade-plan");
        const link = TG.el("a", "upgrade-button", `Continue with ${name}`);
        link.href = "pricing.html";
        card.append(
            TG.el("h3", "", name),
            TG.el("p", "upgrade-price", price),
            TG.el("p", "", benefit),
            link
        );
        plans.append(card);
    });

    const close = TG.el("button", "upgrade-close", "Maybe later");
    close.type = "button";
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => dialog.remove());

    dialog.append(
        TG.el("h2", "", "🚀 You've used all 3 free optimizations"),
        TG.el("p", "", "Upgrade to continue. Payments are coming soon."),
        plans,
        close
    );
    document.body.append(dialog);
    dialog.showModal();
}
