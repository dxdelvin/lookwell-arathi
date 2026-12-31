(() => {
    "use strict";

    // Treatment picker: ticks become a ready-to-send WhatsApp message.
    const picker = document.querySelector("[data-picker]");
    if (picker) {
        const boxes = [...picker.querySelectorAll('input[type="checkbox"]')];
        const links = document.querySelectorAll("[data-book-link]");
        const summary = picker.querySelector("[data-summary]");
        const emptySummary = summary.textContent;
        const day = picker.querySelector("[data-day]");
        const dayNote = picker.querySelector("[data-day-note]");
        const tabs = picker.querySelector("[data-tabs]");

        const parseDay = () => (day && day.value ? new Date(`${day.value}T12:00:00`) : null);

        const update = () => {
            const chosen = boxes.filter((b) => b.checked).map((b) => b.value);
            const date = parseDay();
            const closed = date !== null && date.getDay() === 1;
            if (dayNote) dayNote.textContent = closed ? "The parlour is closed on Mondays. Please pick another day." : "";

            let message = chosen.length
                ? `Hi Arathi, I'd like to book: ${chosen.join(", ")}.`
                : "Hi Arathi, I'd like to book an appointment at Lookwell.";
            if (date && !closed) {
                message += ` Preferred day: ${date.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}.`;
            }
            summary.textContent = chosen.length ? `Selected: ${chosen.join(", ")}` : emptySummary;
            links.forEach((link) => {
                link.href = `https://wa.me/${picker.dataset.number}?text=${encodeURIComponent(message)}`;
                link.textContent = chosen.length ? `Send ${chosen.length} on WhatsApp` : "Book on WhatsApp";
            });
        };

        if (tabs) {
            const buttons = [...tabs.querySelectorAll("button")];
            const show = (id) => {
                buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tab === id)));
                picker.querySelectorAll("[data-panel]").forEach((p) => { p.hidden = p.dataset.panel !== id; });
            };
            tabs.hidden = false;
            picker.classList.add("is-live");
            buttons.forEach((b) => b.addEventListener("click", () => show(b.dataset.tab)));
            show(buttons[0].dataset.tab);
        }
        if (day) {
            day.closest("[data-day-row]").hidden = false;
            day.min = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
        }
        picker.addEventListener("change", update);
        update();
    }

    // Open or closed right now, by the clock in Airoli.
    const status = document.querySelector("[data-open-now]");
    if (status) {
        const parts = new Intl.DateTimeFormat("en-US", {
            timeZone: "Asia/Kolkata", weekday: "short", hour: "numeric", hourCycle: "h23",
        }).formatToParts(new Date());
        const get = (type) => parts.find((p) => p.type === type).value;
        const hour = Number(get("hour"));
        const isMonday = get("weekday") === "Mon";
        if (!isMonday && hour >= 10 && hour < 20) status.textContent = "Open now, until 8 pm";
        else if (!isMonday && hour < 10) status.textContent = "Closed now. Opens at 10 am today";
        else if (get("weekday") === "Sun") status.textContent = "Closed now. Opens Tuesday at 10 am";
        else if (isMonday) status.textContent = "Closed today. Opens Tuesday at 10 am";
        else status.textContent = "Closed now. Opens at 10 am tomorrow";
        status.hidden = false;
    }
})();
