/* CivicFix — browser-native interactions. No framework or external JS required. */
"use strict";
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const resolved = (value) => String(value).trim().toLowerCase() === "resolved";
const messagePaths = {
    success: '<path d="m8 12 3 3 5-6"/>',
    error: '<path d="M12 8v4m0 4h.01"/>',
    info: '<path d="M12 11v5m0-8h.01"/>',
};
function showMessage(region, state, text) {
    if (!region) return;
    region.replaceChildren();
    if (!text) return;
    const p = document.createElement("p");
    p.dataset.state = state;
    p.className =
        "animate-pop flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium " +
        {
            success: "border-success/30 bg-success/10 text-success",
            error: "border-destructive/30 bg-destructive/10 text-destructive",
            info: "border-border bg-muted text-muted-foreground",
        }[state];
    p.innerHTML = `<svg class="mt-0.5 size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/>${messagePaths[state]}</svg><span class="min-w-0"></span>`;
    p.lastElementChild.textContent = text;
    region.append(p);
}
// Sticky header, mobile navigation, scroll reveals.
const header = $("header"),
    menu = $("#mobile-nav"),
    menuButton = $('[aria-controls="mobile-nav"]');
let lastHeaderScrolled;
let lastHeaderActive;
let headerSyncScheduled = false;
function syncHeader() {
    const scrolled = window.scrollY > 8;
    const active = scrolled || !menu.hidden;
    if (scrolled === lastHeaderScrolled && active === lastHeaderActive) return;
    lastHeaderScrolled = scrolled;
    lastHeaderActive = active;
    header.classList.toggle("is-scrolled", scrolled);
    header.classList.toggle("border-transparent", !active);
    header.classList.toggle("bg-background", !active);
    for (const name of ["border-border", "bg-background/85", "shadow-soft", "backdrop-blur-xl"])
        header.classList.toggle(name, active);
}
function scheduleHeaderSync() {
    if (headerSyncScheduled) return;
    headerSyncScheduled = true;
    requestAnimationFrame(() => {
        headerSyncScheduled = false;
        syncHeader();
    });
}
function setMenu(open) {
    menu.hidden = !open;
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    $("path", menuButton).setAttribute(
        "d",
        open ? "m18 6-12 12M6 6l12 12" : "M4 6h16M4 12h16M4 18h16",
    );
    syncHeader();
}
if (menuButton && menu) {
    menuButton.addEventListener("click", () => setMenu(menu.hidden));
    $$("#mobile-nav a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !menu.hidden) {
            setMenu(false);
            menuButton.focus();
        }
    });
    window.addEventListener("scroll", scheduleHeaderSync, { passive: true });
    window.matchMedia("(min-width:1280px)").addEventListener("change", (e) => {
        if (e.matches) setMenu(false);
    });
    syncHeader();
}
const revealTargets = $$(".reveal");
const heroSection = $("main > section:first-child");
$$("main section").forEach((section) => {
    if (section === heroSection || section.closest(".reveal") || section.querySelector(".reveal"))
        return;
    section.classList.add("reveal");
    revealTargets.push(section);
});
document.documentElement.classList.add("js-ready");
if (
    "IntersectionObserver" in window &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
    const observer = new IntersectionObserver(
        (entries) =>
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            }),
        { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    revealTargets.forEach((el) => observer.observe(el));
} else revealTargets.forEach((el) => el.classList.add("is-visible"));
// File validation and image previews, never uploaded or stored.
$$("[data-file-field]").forEach((field) => {
    const input = $("input[type=file]", field),
        preview = $("[data-preview]", field),
        remove = $("[data-remove-file]", field),
        region = $("[role=status]", field);
    let url = null;
    function clearPreview() {
        if (url) URL.revokeObjectURL(url);
        url = null;
        preview.hidden = true;
        preview.removeAttribute("src");
    }
    function reset() {
        clearPreview();
        input.value = "";
        input.setCustomValidity("");
        remove.hidden = true;
        showMessage(region);
    }
    input.addEventListener("change", () => {
        clearPreview();
        input.setCustomValidity("");
        showMessage(region);
        const file = input.files[0];
        remove.hidden = !file;
        if (!file) return;
        const image = file.type.startsWith("image/");
        const pdf =
            field.dataset.allowPdf === "true" &&
            (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));
        const max = Number(field.dataset.maxBytes || 0);
        const error =
            !image && !pdf
                ? field.dataset.allowPdf === "true"
                    ? "Choose an image or PDF file."
                    : "Choose an image file."
                : image && max && file.size > max
                  ? "Choose an image smaller than 5 MB."
                  : "";
        if (error) {
            input.setCustomValidity(error);
            showMessage(region, "error", error);
            input.reportValidity();
            return;
        }
        if (image && !pdf) {
            url = URL.createObjectURL(file);
            preview.src = url;
            preview.hidden = false;
        }
        showMessage(
            region,
            "success",
            pdf ? `PDF selected: ${file.name}` : `Preview ready: ${file.name}`,
        );
    });
    remove.addEventListener("click", () => {
        reset();
        input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    input.form.addEventListener("reset", reset);
    window.addEventListener("pagehide", clearPreview);
});
// Character count and geolocation.
const report = $("#reportForm");
if (report) {
    const desc = $("#description", report),
        count = $("#description-count"),
        loc = $("#location", report),
        locate = $("[data-locate]", report),
        region = $("#location-message");
    let request = 0;
    const updateCount = () => (count.textContent = `${desc.value.length}/1000 characters`);
    desc.addEventListener("input", updateCount);
    report.addEventListener("reset", () => {
        request++;
        locate.disabled = false;
        showMessage(region);
        setTimeout(updateCount, 0);
    });
    locate.addEventListener("click", () => {
        if (!window.isSecureContext || !navigator.geolocation) {
            showMessage(
                region,
                "error",
                "Location access requires a secure page. Open this site on localhost or HTTPS.",
            );
            return;
        }
        const token = ++request;
        locate.disabled = true;
        showMessage(region, "info", "Getting your location...");
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                if (token !== request) return;
                loc.value = `${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`;
                locate.disabled = false;
                showMessage(
                    region,
                    "success",
                    "Coordinates added. Add a street or ward if needed.",
                );
            },
            (error) => {
                if (token !== request) return;
                locate.disabled = false;
                showMessage(
                    region,
                    "error",
                    {
                        1: "Location permission was denied. Allow access in your browser and try again.",
                        2: "Your location is unavailable. Enter it manually or try again.",
                        3: "The location request timed out. Try again.",
                    }[error.code] || "Unable to get your location. Enter it manually.",
                );
            },
            { enableHighAccuracy: false, timeout: 15000, maximumAge: 30000 },
        );
    });
}
// Native radio inputs, with hover and keyboard-accessible star visuals.
const starLabels = [
    "1 Star - Poor",
    "2 Stars",
    "3 Stars - Average",
    "4 Stars",
    "5 Stars - Excellent",
];
$$("[data-stars]").forEach((field) => {
    const radios = $$("input[type=radio]", field),
        labels = $$("label", field),
        hint = $("p", field);
    const current = () => Number(radios.find((r) => r.checked)?.value || 0);
    function paint(value) {
        labels.forEach((label, i) => $("svg", label).classList.toggle("is-filled", i < value));
        hint.textContent = value ? starLabels[value - 1] : "Select a rating";
    }
    labels.forEach((label, i) => label.addEventListener("mouseenter", () => paint(i + 1)));
    $("div", field).addEventListener("mouseleave", () => paint(current()));
    field.addEventListener("change", () => paint(current()));
    field.form.addEventListener("reset", () => setTimeout(() => paint(current()), 0));
    field.addEventListener("stars-reset", () => {
        radios.forEach((r) => (r.checked = false));
        paint(0);
    });
    paint(current());
});
const feedback = $("#feedbackForm");
if (feedback) {
    const status = $("#status", feedback),
        prompt = $("#ratingPrompt"),
        stars = $("[data-stars]", prompt);
    function syncRating() {
        const show = resolved(status.value);
        prompt.hidden = !show;
        stars.disabled = !show;
        if (!show) stars.dispatchEvent(new Event("stars-reset"));
    }
    status.addEventListener("input", syncRating);
    feedback.addEventListener("reset", () => setTimeout(syncRating, 0));
    syncRating();
}
// Form validation and the original demo-only outcomes.
function complaintId() {
    const bytes = new Uint8Array(6);
    crypto.getRandomValues(bytes);
    return (
        "CF-" +
        Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
            .join("")
            .toUpperCase()
    );
}
function getOutcome(form) {
    const data = new FormData(form),
        value = (name) => String(data.get(name) ?? "").trim();
    const ok = (text) => ["success", text],
        bad = (text) => ["error", text];
    switch (form.id) {
        case "registrationForm":
            return ok(`Complaint registered. Your ID is ${complaintId()}.`);
        case "validationForm": {
            const issues = [],
                ward = Number(value("wardcode"));
            if (!value("citizenName")) issues.push("Citizen name is missing.");
            if (value("description").length < 10)
                issues.push("Description must be at least 10 characters.");
            if (!data.has("photoAvailable")) issues.push("A photo of the issue is required.");
            if (!Number.isInteger(ward) || ward < 1 || ward > 100)
                issues.push("Ward code must be a number from 1 to 100.");
            return issues.length
                ? bad("Complaint is not valid. " + issues.join(" "))
                : ok("Complaint is valid and ready for review.");
        }
        case "feedbackForm": {
            if (!resolved(value("status")))
                return bad("Ratings open once the complaint status is Resolved.");
            const rating = Number(value("rating"));
            if (!Number.isInteger(rating) || rating < 1 || rating > 5)
                return bad("Select a rating from 1 to 5 stars.");
            return ok(`Thank you. You rated the resolution ${rating} out of 5.`);
        }
        case "reportForm":
            return ok(
                `Complaint registered. Your demonstration ID is ${complaintId()}. This frontend demo does not send or save your report.`,
            );
        case "ratingForm":
            return ok("Frontend demo only: your rating is valid, but it was not sent or saved.");
        default:
            return $("#complaint_id", form)
                ? ok(
                      `Frontend demo only: ${value("complaint_id")} looks valid, but live status is not connected yet.`,
                  )
                : ok("Frontend demo only: the form is valid, but nothing was sent or saved.");
    }
}
$$("[data-demo-form]").forEach((form) => {
    const region = form.lastElementChild;
    form.addEventListener(
        "invalid",
        () => showMessage(region, "error", form.dataset.invalidText),
        true,
    );
    form.addEventListener("input", () => showMessage(region));
    form.addEventListener("reset", () => showMessage(region));
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const [state, text] = getOutcome(form);
        showMessage(region, state, text);
    });
});
// Complaint status timeline; all state stays on the current page, as in the source.
const tracking = $("#trackingForm");
if (tracking) {
    const section = $("#updateSection"),
        list = $("#trackingResult"),
        milestones = $$("#trackingMilestones > li", section),
        activity = $(".tracking-activity", section),
        update = $("#updateForm"),
        badge = $(".tracking-status", section),
        info = $(".tracking-reference", section),
        stageLabels = ["reported", "validated", "reviewed", "assigned", "resolved"];
    let currentId = "";
    let currentStage = 0;
    const complete = document.createElement("p");
    complete.className = "tracking-complete";
    complete.hidden = true;
    section.append(complete);
    function setStage(stageIndex) {
        currentStage = stageIndex;
        milestones.forEach((milestone, index) => {
            const isComplete =
                    index < stageIndex || (stageIndex === stageLabels.length - 1 && index === stageIndex),
                isCurrent = index === stageIndex && stageIndex < stageLabels.length - 1;
            milestone.dataset.state = isComplete ? "complete" : isCurrent ? "current" : "pending";
            $(".tracking-step-state", milestone).textContent = isComplete
                ? "Complete"
                : isCurrent
                  ? "In progress"
                  : "Upcoming";
        });
    }
    function setDone(done) {
        badge.textContent = done ? "Resolved" : "In progress";
        section.dataset.status = done ? "resolved" : "progress";
        update.hidden = done;
        complete.hidden = !done;
        complete.textContent = done
            ? `Complaint ${currentId} is resolved. Tracking is complete.`
            : "";
    }
    tracking.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = new FormData(tracking);
        currentId = String(data.get("complaintId")).trim();
        const category = String(data.get("category")).trim();
        if (!currentId || !category) return;
        info.textContent = `${currentId} · ${category}`;
        list.replaceChildren();
        activity.hidden = true;
        update.reset();
        setStage(0);
        setDone(false);
        section.hidden = false;
    });
    update.addEventListener("submit", (event) => {
        event.preventDefault();
        const text = String(new FormData(update).get("updateText")).trim();
        if (!text || update.hidden) return;
        const stageIndex = stageLabels.indexOf(text.toLowerCase()),
            done = resolved(text);
        if (stageIndex >= 0) setStage(Math.max(currentStage, stageIndex));
        const item = document.createElement("li"),
            marker = document.createElement("span"),
            content = document.createElement("div"),
            message = document.createElement("p"),
            time = document.createElement("time"),
            timestamp = new Date();
        item.className = "tracking-update-item animate-pop";
        marker.className = "tracking-update-marker";
        marker.setAttribute("aria-hidden", "true");
        message.className = "tracking-update-message";
        message.textContent = text;
        time.className = "tracking-update-time";
        time.dateTime = timestamp.toISOString();
        time.textContent = timestamp.toLocaleString();
        content.append(message, time);
        item.append(marker, content);
        list.append(item);
        activity.hidden = false;
        update.reset();
        setDone(done);
    });
}
