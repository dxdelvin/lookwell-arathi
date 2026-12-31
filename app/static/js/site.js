(() => {
    "use strict";

    // Treatment picker: chosen pills become a ready-to-send WhatsApp message.
    const picker = document.querySelector("[data-picker]");
    if (picker) {
        const boxes = [...picker.querySelectorAll('input[type="checkbox"]')];
        const links = document.querySelectorAll("[data-book-link]");
        const sendbar = picker.querySelector("[data-sendbar]");
        const summary = picker.querySelector("[data-summary]");

        const update = () => {
            const chosen = boxes.filter((b) => b.checked);
            const names = chosen.map((b) => b.value);
            const message = names.length
                ? `Hi Arathi, I'd like to book: ${names.join(", ")}.`
                : "Hi Arathi, I'd like to book an appointment at Lookwell.";
            links.forEach((link) => {
                link.href = `https://wa.me/${picker.dataset.number}?text=${encodeURIComponent(message)}`;
                link.textContent = names.length ? `Send ${names.length} on WhatsApp` : "Book on WhatsApp";
            });
            picker.querySelectorAll("[data-count]").forEach((badge) => {
                const n = chosen.filter((b) => b.dataset.service === badge.dataset.count).length;
                badge.textContent = `${n} chosen`;
                badge.hidden = n === 0;
            });
            if (sendbar) {
                summary.textContent = names.join(", ");
                sendbar.hidden = names.length === 0;
            }
        };

        // On the home page a tile opens its treatments in a sheet. Without JavaScript it is a plain link.
        picker.querySelectorAll("[data-open]").forEach((tile) => {
            const sheet = document.getElementById(`sheet-${tile.dataset.open}`);
            tile.addEventListener("click", (event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                event.preventDefault();
                sheet.showModal();
            });
        });
        picker.querySelectorAll("dialog").forEach((sheet) => {
            sheet.addEventListener("click", (event) => {
                if (event.target === sheet || event.target.closest("[data-close]")) sheet.close();
            });
        });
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
