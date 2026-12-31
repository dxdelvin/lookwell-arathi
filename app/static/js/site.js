(() => {
    "use strict";

    // Treatment picker: added rows become a ready-to-send WhatsApp message.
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
                badge.textContent = "short" in badge.dataset ? String(n) : `${n} added`;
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
        // On the services page the categories switch panels. Without JavaScript every panel shows, one after another.
        const tabs = [...picker.querySelectorAll("[data-tab]")];
        if (tabs.length) {
            const panels = [...picker.querySelectorAll("[data-panel]")];
            const show = (id) => {
                const active = tabs.some((t) => t.dataset.tab === id) ? id : tabs[0].dataset.tab;
                panels.forEach((p) => { p.hidden = p.dataset.panel !== active; });
                tabs.forEach((t) => {
                    if (t.dataset.tab === active) {
                        t.setAttribute("aria-current", "true");
                        const strip = t.parentElement;
                        strip.scrollLeft = t.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2;
                    } else t.removeAttribute("aria-current");
                });
            };
            tabs.forEach((t) => t.addEventListener("click", (event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                event.preventDefault();
                history.replaceState(null, "", `#${t.dataset.tab}`);
                show(t.dataset.tab);
                reveal(t.dataset.tab);
            }));
            // Bring the chosen treatments into view. A sideways strip sticks to the top of the screen on phones.
            const reveal = (id) => {
                const strip = tabs[0].parentElement;
                const header = document.querySelector(".header");
                const sideways = getComputedStyle(strip).overflowX === "auto";
                const covered = sideways ? strip.offsetHeight
                    : getComputedStyle(header).position === "sticky" ? header.offsetHeight : 0;
                const distance = document.getElementById(id).getBoundingClientRect().top - covered;
                if (sideways || distance < 0) window.scrollBy(0, distance);
            };
            window.addEventListener("hashchange", () => show(location.hash.slice(1)));
            show(location.hash.slice(1));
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
        if (!isMonday && hour >= 11 && hour < 20) status.textContent = "Open now, until 8 pm";
        else if (!isMonday && hour < 11) status.textContent = "Closed now. Opens at 11 am today";
        else if (get("weekday") === "Sun") status.textContent = "Closed now. Opens Tuesday at 11 am";
        else if (isMonday) status.textContent = "Closed today. Opens Tuesday at 11 am";
        else status.textContent = "Closed now. Opens at 11 am tomorrow";
        status.hidden = false;
    }
})();
