const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
const sidebarClose = document.getElementById("sidebarClose");
const sidebarOverlay = document.getElementById("sidebarOverlay");
const breadcrumbPage = document.getElementById("breadcrumbPage");

function openSidebar() {
    sidebar.classList.add("is-open");
    sidebarOverlay.classList.add("is-visible");
}

function closeSidebar() {
    sidebar.classList.remove("is-open");
    sidebarOverlay.classList.remove("is-visible");
}

menuToggle.addEventListener("click", openSidebar);
sidebarClose.addEventListener("click", closeSidebar);
sidebarOverlay.addEventListener("click", closeSidebar);

document.querySelectorAll("[data-page]").forEach((link) => {
    link.addEventListener("click", (event) => {
        event.preventDefault();

        const page = link.dataset.page;
        document.querySelectorAll(".nav-link").forEach((item) => {
            item.classList.toggle("active", item.dataset.page === page);
        });

        breadcrumbPage.textContent = page;
        closeSidebar();

        if (page !== "Dashboard") {
            alert("Halaman " + page + " akan kita bangun pada tahap berikutnya.");
        }
    });
});

const dateElement = document.getElementById("todayDate");
const today = new Date();
const dateText = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
}).format(today);

dateElement.textContent = dateText.toLocaleUpperCase("id-ID");

// AGENDA AKADEMIK DASHBOARD
function updateAcademicAgenda() {
    const agendaList = document.getElementById("agendaList");
    const agendaCount = document.getElementById("agendaCount");
    const agendaEmpty = document.getElementById("agendaEmpty");

    if (!agendaList || !agendaCount || !agendaEmpty) return;

    const events = Array.from(
        agendaList.querySelectorAll(".agenda-event")
    );

    // Urutkan seluruh agenda berdasarkan tanggal mulai
    events.sort((a, b) =>
        a.dataset.start.localeCompare(b.dataset.start)
    );

    // Susun ulang seluruh elemen sesuai urutan tanggal
    events.forEach((event) => {
        agendaList.appendChild(event);
        event.hidden = false;
    });

    agendaCount.textContent = events.length + " agenda";
    agendaEmpty.hidden = events.length > 0;
    agendaList.hidden = events.length === 0;
}

updateAcademicAgenda();
