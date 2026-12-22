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

function showPage(page) {
    const dashboardPage = document.getElementById("dashboardPage");
    const academicPage = document.getElementById("academicPage");

    dashboardPage.classList.toggle("is-active", page === "Dashboard");
    academicPage.classList.toggle("is-active", page === "Pengaturan Akademik");

    document.querySelectorAll(".nav-link").forEach((item) => {
        item.classList.toggle("active", item.dataset.page === page);
    });

    breadcrumbPage.textContent = page;
    document.title = page + " | ART TEACHER";
    closeSidebar();

    if (page === "Pengaturan Akademik") renderAcademicSettings();
}

document.querySelectorAll("[data-page]").forEach((link) => {
    link.addEventListener("click", (event) => {
        event.preventDefault();
        const page = link.dataset.page;

        if (page === "Dashboard" || page === "Pengaturan Akademik") {
            showPage(page);
        } else {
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

// PENGELOLAAN TAHUN AJARAN DAN SEMESTER
const academicStorageKey = "artTeacherAcademicSettings";
let academicSettings = JSON.parse(localStorage.getItem(academicStorageKey) || "null");

if (!academicSettings) {
    academicSettings = {
        activeYear: "2026/2027",
        semester: 2,
        years: [{ name: "2026/2027", status: "Aktif" }]
    };
}

function saveAcademicSettings() {
    localStorage.setItem(academicStorageKey, JSON.stringify(academicSettings));
}

function renderAcademicSettings() {
    const list = document.getElementById("academicYearList");
    const active = academicSettings.activeYear;

    document.getElementById("activeYearTitle").textContent = active;
    document.getElementById("activeSemesterLabel").textContent =
        "Semester " + academicSettings.semester;

    list.innerHTML = "";

    academicSettings.years.forEach((year) => {
        const isActive = year.name === active;
        const item = document.createElement("div");
        item.className = "academic-year-item";

        const info = document.createElement("div");
        const name = document.createElement("strong");
        name.textContent = year.name;
        const status = document.createElement("small");
        status.textContent = isActive ? "Tahun ajaran aktif" : "Tersimpan";
        info.append(name, status);

        const actions = document.createElement("div");
        actions.className = "academic-year-actions";

        if (isActive) {
            const badge = document.createElement("span");
            badge.className = "status-pill";
            badge.textContent = "Aktif";
            actions.appendChild(badge);
        } else {
            const button = document.createElement("button");
            button.textContent = "Aktifkan";
            button.addEventListener("click", () => {
                academicSettings.activeYear = year.name;
                saveAcademicSettings();
                renderAcademicSettings();
            });
            actions.appendChild(button);
        }

        item.append(info, actions);
        list.appendChild(item);
    });

    document.querySelectorAll(".semester-option").forEach((button) => {
        button.classList.toggle(
            "is-selected",
            Number(button.dataset.semester) === academicSettings.semester
        );
    });
}

document.getElementById("addAcademicYear").addEventListener("click", () => {
    const name = prompt("Masukkan tahun ajaran, contoh: 2027/2028");
    if (!name) return;

    const normalized = name.trim();
    if (!/^\d{4}\/\d{4}$/.test(normalized)) {
        alert("Format harus seperti 2027/2028.");
        return;
    }

    if (academicSettings.years.some((year) => year.name === normalized)) {
        alert("Tahun ajaran tersebut sudah terdaftar.");
        return;
    }

    academicSettings.years.push({ name: normalized, status: "Tersimpan" });
    saveAcademicSettings();
    renderAcademicSettings();
});

document.querySelectorAll(".semester-option").forEach((button) => {
    button.addEventListener("click", () => {
        academicSettings.semester = Number(button.dataset.semester);
        saveAcademicSettings();
        renderAcademicSettings();
    });
});

saveAcademicSettings();
renderAcademicSettings();
