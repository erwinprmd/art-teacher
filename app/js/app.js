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
    const pages = {
        "Dashboard": "dashboardPage",
        "Pengaturan Akademik": "academicPage",
        "Kalender & Jadwal": "calendarPage",
        "Perencanaan Pembelajaran": "planningPage",
        "Kelas & Siswa": "classPage",
        "Jurnal & Kehadiran": "journalPage",
        "Penilaian": "assessmentPage",
        "Materi Pembelajaran": "materialsPage",
        "Dokumen & Portofolio": "documentsPage",
        "Laporan": "reportsPage",
        "Pengaturan": "settingsPage"
    };

    if (!pages[page] || !document.getElementById(pages[page])) return;

    Object.entries(pages).forEach(([name, id]) => {
        const pageElement = document.getElementById(id);
        if (pageElement) {
            pageElement.classList.toggle("is-active", page === name);
        }
    });

    document.querySelectorAll(".nav-link").forEach((item) => {
        item.classList.toggle("active", item.dataset.page === page);
    });

    breadcrumbPage.textContent = page;
    document.title = page + " | ART TEACHER";
    closeSidebar();

    if (page === "Pengaturan Akademik") renderAcademicSettings();
    if (page === "Kalender & Jadwal") renderCalendarPage();
    if (page === "Kelas & Siswa") renderStudentsPage();
    if (page === "Perencanaan Pembelajaran") renderPlanningPage();
    if (page === "Jurnal & Kehadiran") renderJournalPage();
    if (page === "Materi Pembelajaran") renderMaterialsPage();
    if (page === "Dokumen & Portofolio") renderDocumentsPage();
    if (page === "Laporan") renderReportsPage();
    if (page === "Pengaturan") renderSettingsPage();
    if (page === "Penilaian") renderAssessmentPage();
}

document.querySelectorAll("[data-page]").forEach((link) => {
    link.addEventListener("click", (event) => {
        event.preventDefault();
        const page = link.dataset.page;

        showPage(page);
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

// KALENDER AKADEMIK DAN JADWAL MENGAJAR
let calendarMonth = new Date(2027, 0, 1);

function renderCalendarPage() {
    const sourceAgenda = document.getElementById("agendaList");
    const targetAgenda = document.getElementById("calendarAgendaList");
    const sourceSchedule = document.querySelector("#dashboardPage .schedule-list");
    const targetSchedule = document.getElementById("calendarScheduleList");

    if (!sourceAgenda || !targetAgenda || !sourceSchedule || !targetSchedule) return;

    const year = calendarMonth.getFullYear();
    const month = String(calendarMonth.getMonth() + 1).padStart(2, "0");
    const monthPrefix = year + "-" + month;

    const monthName = new Intl.DateTimeFormat("id-ID", {
        month: "long",
        year: "numeric"
    }).format(calendarMonth);

    document.getElementById("calendarMonthTitle").textContent =
        monthName.charAt(0).toUpperCase() + monthName.slice(1);

    const events = Array.from(sourceAgenda.querySelectorAll(".agenda-event"))
        .filter((event) => event.dataset.start.startsWith(monthPrefix))
        .sort((a, b) => a.dataset.start.localeCompare(b.dataset.start));

    targetAgenda.replaceChildren();

    events.forEach((event) => {
        targetAgenda.appendChild(event.cloneNode(true));
    });

    document.getElementById("calendarEventCount").textContent =
        events.length + " agenda pada bulan ini";

    document.getElementById("calendarEmpty").hidden = events.length !== 0;

    targetSchedule.innerHTML = "";
    targetSchedule.appendChild(sourceSchedule.cloneNode(true));
    targetSchedule.querySelector(".schedule-list").classList.add("calendar-schedule-list");
}

document.getElementById("previousMonth").addEventListener("click", () => {
    calendarMonth.setMonth(calendarMonth.getMonth() - 1);
    renderCalendarPage();
});

document.getElementById("nextMonth").addEventListener("click", () => {
    calendarMonth.setMonth(calendarMonth.getMonth() + 1);
    renderCalendarPage();
});

document.getElementById("todayMonth").addEventListener("click", () => {
    calendarMonth = new Date();
    calendarMonth.setDate(1);
    renderCalendarPage();
});

// ==========================================
// PENGELOLAAN AGENDA AKADEMIK
// ==========================================
const agendaStorageKey = "artTeacherCalendarEvents";

function readInitialAgenda() {
    return Array.from(document.querySelectorAll("#agendaList .agenda-event")).map((item, index) => ({
        id: "initial-" + index,
        date: item.dataset.start,
        dateLabel: item.querySelector(".agenda-date strong")?.textContent || "",
        monthLabel: item.querySelector(".agenda-date span")?.textContent || "",
        title: item.querySelector(".agenda-info strong")?.textContent || "",
        description: item.querySelector(".agenda-info span")?.textContent || "",
        category: item.querySelector(".agenda-category")?.textContent || "AKADEMIK"
    }));
}

let agendaEvents;

try {
    const savedAgenda = localStorage.getItem(agendaStorageKey);
    agendaEvents = savedAgenda ? JSON.parse(savedAgenda) : readInitialAgenda();
    if (!Array.isArray(agendaEvents)) agendaEvents = readInitialAgenda();
} catch (error) {
    console.error("Gagal membaca agenda tersimpan:", error);
    agendaEvents = readInitialAgenda();
}

function saveAgendaEvents() {
    localStorage.setItem(agendaStorageKey, JSON.stringify(agendaEvents));
}

function formatAgendaDate(dateString) {
    const date = new Date(dateString + "T00:00:00");
    return {
        day: String(date.getDate()),
        month: new Intl.DateTimeFormat("id-ID", { month: "short" })
            .format(date).replace(".", "").toUpperCase()
    };
}

function createAgendaElement(event, editable = false) {
    const item = document.createElement("div");
    item.className = "agenda-event";
    item.dataset.start = event.date;

    const date = formatAgendaDate(event.date);
    const dateBox = document.createElement("div");
    dateBox.className = "agenda-date";

    const day = document.createElement("strong");
    day.textContent = event.dateLabel || date.day;

    const month = document.createElement("span");
    month.textContent = event.monthLabel || date.month;

    dateBox.append(day, month);

    const info = document.createElement("div");
    info.className = "agenda-info";

    const title = document.createElement("strong");
    title.textContent = event.title;

    const description = document.createElement("span");
    description.textContent = event.description || "Tidak ada keterangan";

    info.append(title, description);

    const category = document.createElement("span");
    category.className = "agenda-category";
    if (event.category === "PERKIRAAN") category.classList.add("estimated");
    category.textContent = event.category;

    item.append(dateBox, info, category);

    if (editable) {
        const actions = document.createElement("div");
        actions.className = "agenda-event-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => editAgenda(event.id));

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Hapus";
        deleteButton.addEventListener("click", () => deleteAgenda(event.id));

        actions.append(editButton, deleteButton);
        item.append(actions);
    }

    return item;
}

function renderAgendaDashboard() {
    const list = document.getElementById("agendaList");
    const count = document.getElementById("agendaCount");
    const empty = document.getElementById("agendaEmpty");

    const sorted = [...agendaEvents].sort((a, b) => a.date.localeCompare(b.date));

    list.replaceChildren();
    sorted.forEach(event => list.appendChild(createAgendaElement(event)));

    count.textContent = sorted.length + " agenda";
    empty.hidden = sorted.length > 0;
    list.hidden = sorted.length === 0;
}

function renderCalendarPage() {
    const targetAgenda = document.getElementById("calendarAgendaList");
    const sourceSchedule = document.querySelector("#dashboardPage .schedule-list");
    const targetSchedule = document.getElementById("calendarScheduleList");

    const year = calendarMonth.getFullYear();
    const month = String(calendarMonth.getMonth() + 1).padStart(2, "0");
    const prefix = year + "-" + month;

    const monthName = new Intl.DateTimeFormat("id-ID", {
        month: "long", year: "numeric"
    }).format(calendarMonth);

    document.getElementById("calendarMonthTitle").textContent =
        monthName.charAt(0).toUpperCase() + monthName.slice(1);

    const events = agendaEvents
        .filter(event => event.date.startsWith(prefix))
        .sort((a, b) => a.date.localeCompare(b.date));

    targetAgenda.replaceChildren();

    events.forEach(event => {
        targetAgenda.appendChild(createAgendaElement(event, true));
    });

    document.getElementById("calendarEventCount").textContent =
        events.length + " agenda pada bulan ini";

    document.getElementById("calendarEmpty").hidden = events.length !== 0;

    if (sourceSchedule && targetSchedule) {
        targetSchedule.replaceChildren(sourceSchedule.cloneNode(true));
        targetSchedule.querySelector(".schedule-list")
            ?.classList.add("calendar-schedule-list");
    }
}

function openAgendaForm() {
    document.getElementById("agendaForm").hidden = false;
    document.getElementById("agendaTitleInput").focus();
}

function resetAgendaForm() {
    document.getElementById("agendaForm").reset();
    document.getElementById("agendaEditId").value = "";
    document.getElementById("agendaFormTitle").textContent = "Tambah Agenda";
    document.getElementById("agendaForm").hidden = true;
}

function editAgenda(id) {
    const event = agendaEvents.find(item => item.id === id);
    if (!event) return;

    document.getElementById("agendaEditId").value = event.id;
    document.getElementById("agendaTitleInput").value = event.title;
    document.getElementById("agendaDateInput").value = event.date;
    document.getElementById("agendaCategoryInput").value = event.category;
    document.getElementById("agendaDescriptionInput").value = event.description;

    document.getElementById("agendaFormTitle").textContent = "Edit Agenda";
    openAgendaForm();

    document.getElementById("agendaForm").scrollIntoView({
        behavior: "smooth", block: "center"
    });
}

function deleteAgenda(id) {
    const event = agendaEvents.find(item => item.id === id);
    if (!event) return;

    if (!confirm('Hapus agenda "' + event.title + '"?')) return;

    agendaEvents = agendaEvents.filter(item => item.id !== id);
    saveAgendaEvents();
    renderAgendaDashboard();
    renderCalendarPage();
}

document.getElementById("addAgendaButton").addEventListener("click", () => {
    resetAgendaForm();
    document.getElementById("agendaDateInput").value =
        calendarMonth.getFullYear() + "-" +
        String(calendarMonth.getMonth() + 1).padStart(2, "0") + "-01";
    openAgendaForm();
});

document.getElementById("cancelAgendaButton").addEventListener("click", resetAgendaForm);
document.getElementById("resetAgendaButton").addEventListener("click", resetAgendaForm);

document.getElementById("agendaForm").addEventListener("submit", event => {
    event.preventDefault();

    const id = document.getElementById("agendaEditId").value;
    const date = document.getElementById("agendaDateInput").value;
    const title = document.getElementById("agendaTitleInput").value.trim();

    if (!date || !title) {
        alert("Nama kegiatan dan tanggal wajib diisi.");
        return;
    }

    const data = {
        id: id || "agenda-" + Date.now(),
        date,
        dateLabel: "",
        monthLabel: "",
        title,
        description: document.getElementById("agendaDescriptionInput").value.trim(),
        category: document.getElementById("agendaCategoryInput").value
    };

    if (id) {
        const index = agendaEvents.findIndex(item => item.id === id);
        if (index !== -1) agendaEvents[index] = data;
    } else {
        agendaEvents.push(data);
    }

    saveAgendaEvents();
    calendarMonth = new Date(
        Number(date.slice(0, 4)),
        Number(date.slice(5, 7)) - 1,
        1
    );

    resetAgendaForm();
    renderAgendaDashboard();
    renderCalendarPage();
});

renderAgendaDashboard();
renderCalendarPage();

// ==========================================
// AKHIR PENGELOLAAN AGENDA
// ==========================================

// ==========================================
// PENGELOLAAN JADWAL MENGAJAR
// ==========================================
const scheduleStorageKey = "artTeacherTeachingSchedules";

const scheduleDays = {
    MON: { name: "SEN", english: "MON", order: 1 },
    TUE: { name: "SEL", english: "TUE", order: 2 },
    WED: { name: "RAB", english: "WED", order: 3 },
    THU: { name: "KAM", english: "THU", order: 4 },
    FRI: { name: "JUM", english: "FRI", order: 5 },
    SAT: { name: "SAB", english: "SAT", order: 6 },
    SUN: { name: "MIN", english: "SUN", order: 7 }
};

function readInitialSchedules() {
    return [...document.querySelectorAll("#dashboardPage .schedule-item")]
        .map((item, index) => {
            const day = item.querySelector(".schedule-day span")?.textContent.trim();
            const info = item.querySelector(".schedule-info");
            const description = info?.querySelector("span")?.textContent || "";
            const match = description.match(/^(.+?)\s*·\s*Kelas\s+(.+?)\s*·\s*(\d+)\s*JP$/);
            const dayCode = Object.keys(scheduleDays).find(key =>
                scheduleDays[key].english === day
            );

            if (!match || !dayCode) return null;

            return {
                id: "initial-" + index,
                day: dayCode,
                className: match[2].trim(),
                subject: match[1].trim(),
                times: info.querySelector("strong")?.textContent.trim() || "",
                jp: Number(match[3])
            };
        })
        .filter(Boolean);
}

function loadTeachingSchedules() {
    try {
        const saved = localStorage.getItem(scheduleStorageKey);
        if (saved !== null) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) return parsed;
        }
    } catch (error) {
        console.error("Gagal membaca jadwal tersimpan:", error);
    }

    return readInitialSchedules();
}

let teachingSchedules = loadTeachingSchedules();

function saveTeachingSchedules() {
    try {
        localStorage.setItem(scheduleStorageKey, JSON.stringify(teachingSchedules));
        return true;
    } catch (error) {
        alert("Jadwal gagal disimpan di browser. Periksa ruang penyimpanan.");
        console.error(error);
        return false;
    }
}

function sortTeachingSchedules() {
    teachingSchedules.sort((a, b) => {
        const dayDifference =
            scheduleDays[a.day].order - scheduleDays[b.day].order;

        if (dayDifference !== 0) return dayDifference;

        return (a.times.split(",")[0] || "").localeCompare(
            b.times.split(",")[0] || ""
        );
    });
}

function updateScheduleCounts() {
    const total = teachingSchedules.reduce((sum, item) => sum + Number(item.jp || 0), 0);

    document.querySelectorAll(
        ".schedule-panel .count-pill, .calendar-schedule-panel .count-pill"
    ).forEach(element => {
        element.textContent = total + " JP / Minggu";
    });
}

function createScheduleElement(item, editable = false) {
    const day = scheduleDays[item.day];
    const element = document.createElement("div");
    element.className = "schedule-item";
    element.dataset.id = item.id;

    const dayElement = document.createElement("div");
    dayElement.className = "schedule-day";

    const dayName = document.createElement("span");
    dayName.textContent = day.name;

    const dayEnglish = document.createElement("span");
    dayEnglish.textContent = day.english;

    dayElement.append(dayName, dayEnglish);

    const info = document.createElement("div");
    info.className = "schedule-info";

    const times = document.createElement("strong");
    times.textContent = item.times.replace(/\s*,\s*/g, " · ");

    const description = document.createElement("span");
    description.textContent =
        item.subject + " · Kelas " + item.className + " · " + item.jp + " JP";

    info.append(times, description);

    const dot = document.createElement("span");
    dot.className = "schedule-dot";

    element.append(dayElement, info, dot);

    if (editable) {
        const actions = document.createElement("div");
        actions.className = "schedule-actions";

        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "edit-schedule";
        edit.textContent = "Edit";

        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "delete-schedule";
        remove.textContent = "Hapus";

        actions.append(edit, remove);
        element.append(actions);
    }

    return element;
}

function renderTeachingSchedule() {
    sortTeachingSchedules();

    const dashboardList = document.querySelector("#dashboardPage .schedule-list");
    const calendarList = document.getElementById("calendarScheduleList");

    if (dashboardList) {
        dashboardList.replaceChildren();

        teachingSchedules.forEach(item => {
            dashboardList.appendChild(createScheduleElement(item));
        });

        if (teachingSchedules.length === 0) {
            const empty = document.createElement("p");
            empty.className = "schedule-empty";
            empty.textContent = "Belum ada jadwal mengajar.";
            dashboardList.appendChild(empty);
        }
    }

    if (calendarList) {
        calendarList.replaceChildren();

        teachingSchedules.forEach(item => {
            calendarList.appendChild(createScheduleElement(item, true));
        });

        if (teachingSchedules.length === 0) {
            const empty = document.createElement("p");
            empty.className = "schedule-empty";
            empty.textContent = "Belum ada jadwal mengajar.";
            calendarList.appendChild(empty);
        }
    }

    updateScheduleCounts();
}

function resetScheduleForm() {
    document.getElementById("scheduleForm").reset();
    document.getElementById("scheduleEditId").value = "";
    document.getElementById("scheduleFormTitle").textContent = "Tambah Jadwal Mengajar";
    document.getElementById("scheduleJpInput").value = "2";
    document.getElementById("scheduleSubjectInput").value = "Seni Tari";
}

function openScheduleForm() {
    const form = document.getElementById("scheduleForm");
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "nearest" });
    document.getElementById("scheduleDayInput").focus();
}

function editTeachingSchedule(id) {
    const item = teachingSchedules.find(schedule => schedule.id === id);
    if (!item) return;

    document.getElementById("scheduleEditId").value = item.id;
    document.getElementById("scheduleDayInput").value = item.day;
    document.getElementById("scheduleClassInput").value = item.className;
    document.getElementById("scheduleSubjectInput").value = item.subject;
    document.getElementById("scheduleTimeInput").value = item.times;
    document.getElementById("scheduleJpInput").value = item.jp;
    document.getElementById("scheduleFormTitle").textContent = "Edit Jadwal Mengajar";

    openScheduleForm();
}

function deleteTeachingSchedule(id) {
    const item = teachingSchedules.find(schedule => schedule.id === id);
    if (!item) return;

    if (!confirm("Hapus jadwal kelas " + item.className + " pada hari " +
        scheduleDays[item.day].name + "?")) return;

    const previous = teachingSchedules;
    teachingSchedules = teachingSchedules.filter(schedule => schedule.id !== id);

    if (!saveTeachingSchedules()) {
        teachingSchedules = previous;
        return;
    }

    renderTeachingSchedule();
}

document.getElementById("addScheduleButton").addEventListener("click", () => {
    resetScheduleForm();
    openScheduleForm();
});

document.getElementById("cancelScheduleButton").addEventListener("click", () => {
    document.getElementById("scheduleForm").hidden = true;
    resetScheduleForm();
});

document.getElementById("resetScheduleButton").addEventListener("click", () => {
    document.getElementById("scheduleForm").hidden = true;
    resetScheduleForm();
});

document.getElementById("calendarScheduleList").addEventListener("click", event => {
    const row = event.target.closest(".schedule-item");
    if (!row) return;

    if (event.target.closest(".edit-schedule")) {
        editTeachingSchedule(row.dataset.id);
    }

    if (event.target.closest(".delete-schedule")) {
        deleteTeachingSchedule(row.dataset.id);
    }
});

document.getElementById("scheduleForm").addEventListener("submit", event => {
    event.preventDefault();

    const id = document.getElementById("scheduleEditId").value;
    const day = document.getElementById("scheduleDayInput").value;
    const className = document.getElementById("scheduleClassInput").value.trim();
    const subject = document.getElementById("scheduleSubjectInput").value.trim();
    const times = document.getElementById("scheduleTimeInput").value.trim();
    const jp = Number(document.getElementById("scheduleJpInput").value);

    const timeSlots = times.split(",").map(value => value.trim());
    const timePattern = /^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$/;

    if (!timeSlots.length || timeSlots.some(value => !timePattern.test(value))) {
        alert("Format waktu tidak valid. Gunakan contoh 08:55-09:30, 10:15-10:50.");
        return;
    }

    const invalidOrder = timeSlots.some(value => {
        const [start, end] = value.split("-");
        return start >= end;
    });

    if (invalidOrder) {
        alert("Jam selesai harus lebih besar daripada jam mulai.");
        return;
    }

    if (!scheduleDays[day] || !className || !subject || !Number.isInteger(jp) || jp < 1 || jp > 12) {
        alert("Periksa kembali data jadwal.");
        return;
    }

    const schedule = {
        id: id || ("schedule-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7)),
        day,
        className,
        subject,
        times: timeSlots.join(", "),
        jp
    };

    const previous = [...teachingSchedules];

    if (id) {
        teachingSchedules = teachingSchedules.map(item =>
            item.id === id ? schedule : item
        );
    } else {
        teachingSchedules.push(schedule);
    }

    if (!saveTeachingSchedules()) {
        teachingSchedules = previous;
        return;
    }

    document.getElementById("scheduleForm").hidden = true;
    resetScheduleForm();
    renderTeachingSchedule();

    if (typeof renderCalendarPage === "function") {
        renderCalendarPage();
    }
});

const renderCalendarPageBeforeSchedule = renderCalendarPage;

renderCalendarPage = function() {
    renderCalendarPageBeforeSchedule();
    renderTeachingSchedule();
};

renderTeachingSchedule();

// ==========================================
// AKHIR PENGELOLAAN JADWAL MENGAJAR
// ==========================================


// ==========================================
// PENGELOLAAN DATA SISWA
// ==========================================

const STUDENT_STORAGE_KEY = "artTeacherStudents";

const studentForm = document.getElementById("studentForm");
const studentImportPanel = document.getElementById("studentImportPanel");
const studentCsvInput = document.getElementById("studentCsvInput");

const studentFields = {
    id: document.getElementById("studentEditId"),
    name: document.getElementById("studentNameInput"),
    nisn: document.getElementById("studentNisnInput"),
    nis: document.getElementById("studentNisInput"),
    gender: document.getElementById("studentGenderInput"),
    className: document.getElementById("studentClassInput"),
    groupName: document.getElementById("studentGroupInput")
};

let students = loadStudents();

function loadStudents() {
    try {
        const saved = JSON.parse(localStorage.getItem(STUDENT_STORAGE_KEY) || "[]");
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        console.error("Gagal membaca data siswa:", error);
        return [];
    }
}

function saveStudents() {
    try {
        localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(students));
        return true;
    } catch (error) {
        alert("Data siswa gagal disimpan. Periksa ruang penyimpanan browser.");
        console.error(error);
        return false;
    }
}

function studentEscape(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function getStudentGroup(student) {
    return normalizeStudentClass(student?.groupName || "");
}

function normalizeStudentClass(value) {
    return String(value || "").trim().toUpperCase();
}

function normalizeStudentIdentity(value) {
    return String(value ?? "")
        .replace(/\s+/g, "")
        .toUpperCase();
}

function studentDuplicate(candidate, excludedId = "") {
    const nisn = normalizeStudentIdentity(candidate.nisn);
    const nis = normalizeStudentIdentity(candidate.nis);

    if (!nisn && !nis) return null;

    return students.find(student => {
        if (String(student.id) === String(excludedId)) return false;

        const existingNisn = normalizeStudentIdentity(student.nisn);
        const existingNis = normalizeStudentIdentity(student.nis);

        return (
            (nisn && existingNisn && existingNisn === nisn) ||
            (nis && existingNis && existingNis === nis)
        );
    }) || null;
}

function updateStudentGroupPreview() {
    const className = studentFields.className.value;
    const groupName = studentFields.groupName.value;
    const preview = document.getElementById("studentGroupPreview");

    preview.textContent = groupName
        ? `Siswa kelas administrasi ${className || "-"} ditetapkan ke kelompok pembelajaran ${groupName}.`
        : "Kelompok pembelajaran belum ditentukan. Silakan pilih secara individual.";
}

function resetStudentForm() {
    studentForm.reset();
    studentFields.id.value = "";
    document.getElementById("studentFormTitle").textContent = "Tambah Siswa";
    studentForm.hidden = true;
    updateStudentGroupPreview();
}

function closeStudentImportPanel() {
    studentImportPanel.hidden = true;
}

function openStudentForm(student = null) {
    studentImportPanel.hidden = true;
    studentForm.hidden = false;
    studentForm.reset();

    if (student) {
        studentFields.id.value = student.id;
        studentFields.name.value = student.name || "";
        studentFields.nisn.value = student.nisn || "";
        studentFields.nis.value = student.nis || "";
        studentFields.gender.value = student.gender || "";
        studentFields.className.value = student.className || "";
        studentFields.groupName.value = student.groupName || "";
        document.getElementById("studentFormTitle").textContent = "Edit Data Siswa";
    } else {
        studentFields.id.value = "";
        document.getElementById("studentFormTitle").textContent = "Tambah Siswa";
    }

    updateStudentGroupPreview();
    studentForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function renderStudentsPage() {
    const search = document.getElementById("studentSearchInput").value.trim().toLowerCase();
    const classFilter = document.getElementById("studentClassFilter").value;
    const groupFilter = document.getElementById("studentGroupFilter").value;

    const filtered = students.filter(student => {
        const searchable = [
            student.name,
            student.nisn,
            student.nis
        ].join(" ").toLowerCase();

        return (
            (!search || searchable.includes(search)) &&
            (!classFilter || student.className === classFilter) &&
            (!groupFilter || getStudentGroup(student) === groupFilter)
        );
    });

    document.getElementById("totalStudentCount").textContent = students.length;
    document.getElementById("studentResultCount").textContent =
        `Menampilkan ${filtered.length} dari ${students.length} siswa.`;

    const tbody = document.getElementById("studentTableBody");

    if (!filtered.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align:center;padding:25px;color:#8A7D80;">
                    ${students.length ? "Tidak ada siswa yang sesuai dengan pencarian." : "Belum ada data siswa. Tambahkan siswa atau impor CSV."}
                </td>
            </tr>`;
        return;
    }

    tbody.innerHTML = filtered.map((student, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${studentEscape(student.name)}</td>
            <td>${studentEscape(student.nisn || "-")}</td>
            <td>${studentEscape(student.nis || "-")}</td>
            <td>${studentEscape(student.gender || "-")}</td>
            <td>${studentEscape(student.className)}</td>
            <td>${studentEscape(getStudentGroup(student) || "-")}</td>
            <td>
                <div class="student-row-actions">
                    <button type="button" data-student-action="edit" data-student-id="${studentEscape(student.id)}">Edit</button>
                    <button type="button" data-student-action="delete" data-student-id="${studentEscape(student.id)}">Hapus</button>
                </div>
            </td>
        </tr>
    `).join("");
}

// Tombol tambah dan impor
document.getElementById("addStudentButton").addEventListener("click", () => {
    openStudentForm();
});

document.getElementById("importStudentButton").addEventListener("click", () => {
    resetStudentForm();
    studentImportPanel.hidden = false;
    studentImportPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

document.getElementById("cancelStudentButton").addEventListener("click", resetStudentForm);
document.getElementById("resetStudentButton").addEventListener("click", resetStudentForm);

document.getElementById("closeStudentImport").addEventListener("click", closeStudentImportPanel);
document.getElementById("cancelStudentImport").addEventListener("click", closeStudentImportPanel);

document.getElementById("chooseStudentCsv").addEventListener("click", () => {
    studentCsvInput.click();
});

studentFields.className.addEventListener("change", updateStudentGroupPreview);
studentFields.groupName.addEventListener("change", updateStudentGroupPreview);

// Simpan dan edit siswa
studentForm.addEventListener("submit", event => {
    event.preventDefault();

    const editId = studentFields.id.value;
    const candidate = {
        id: editId || `student-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: studentFields.name.value.trim(),
        nisn: studentFields.nisn.value.trim(),
        nis: studentFields.nis.value.trim(),
        gender: studentFields.gender.value,
        className: normalizeStudentClass(studentFields.className.value),
        groupName: normalizeStudentClass(studentFields.groupName.value)
    };

    if (!candidate.name || !candidate.gender ||
        !/^8[A-I]$/.test(candidate.className)) {
        alert("Lengkapi nama, jenis kelamin, dan kelas administrasi dengan benar.");
        return;
    }

    const duplicate = studentDuplicate(candidate, editId);

    if (duplicate) {
        alert(`Data ganda ditemukan. NISN/NIS sudah digunakan oleh ${duplicate.name}.`);
        return;
    }

    if (editId) {
        const index = students.findIndex(student => String(student.id) === String(editId));
        if (index < 0) {
            alert("Data siswa yang akan diedit tidak ditemukan.");
            return;
        }
        students[index] = candidate;
    } else {
        students.push(candidate);
    }

    if (!saveStudents()) return;

    resetStudentForm();
    renderStudentsPage();
});

// Aksi edit dan hapus pada tabel
document.getElementById("studentTableBody").addEventListener("click", event => {
    const button = event.target.closest("button[data-student-action]");
    if (!button) return;

    const student = students.find(item =>
        String(item.id) === button.dataset.studentId
    );

    if (!student) return;

    if (button.dataset.studentAction === "edit") {
        openStudentForm(student);
    }

    if (button.dataset.studentAction === "delete") {
        if (!confirm(`Hapus data siswa ${student.name}?`)) return;

        students = students.filter(item =>
            String(item.id) !== String(student.id)
        );

        if (saveStudents()) renderStudentsPage();
    }
});

// Pencarian dan filter
document.getElementById("studentSearchInput").addEventListener("input", renderStudentsPage);
document.getElementById("studentClassFilter").addEventListener("change", renderStudentsPage);
document.getElementById("studentGroupFilter").addEventListener("change", renderStudentsPage);

document.getElementById("clearStudentFilter").addEventListener("click", () => {
    document.getElementById("studentSearchInput").value = "";
    document.getElementById("studentClassFilter").value = "";
    document.getElementById("studentGroupFilter").value = "";
    renderStudentsPage();
});

// Parser CSV yang mendukung tanda kutip dan koma dalam nama
function parseStudentCSV(text) {
    const firstLine = text.split(/\r?\n/, 1)[0] || "";
    let delimiter = ",";
    let quoted = false;
    let commaCount = 0;
    let semicolonCount = 0;

    for (let i = 0; i < firstLine.length; i++) {
        if (firstLine[i] === '"') {
            if (quoted && firstLine[i + 1] === '"') i++;
            else quoted = !quoted;
        } else if (!quoted && firstLine[i] === ",") commaCount++;
        else if (!quoted && firstLine[i] === ";") semicolonCount++;
    }

    if (semicolonCount > commaCount) delimiter = ";";

    const rows = [];
    let row = [];
    let cell = "";
    quoted = false;

    for (let i = 0; i < text.length; i++) {
        const char = text[i];

        if (char === '"') {
            if (quoted && text[i + 1] === '"') {
                cell += '"';
                i++;
            } else {
                quoted = !quoted;
            }
        } else if (char === delimiter && !quoted) {
            row.push(cell.trim());
            cell = "";
        } else if ((char === "\n" || char === "\r") && !quoted) {
            if (char === "\r" && text[i + 1] === "\n") i++;
            row.push(cell.trim());
            if (row.some(value => value !== "")) rows.push(row);
            row = [];
            cell = "";
        } else {
            cell += char;
        }
    }

    row.push(cell.trim());
    if (row.some(value => value !== "")) rows.push(row);

    return rows;
}

function normalizeStudentHeader(value) {
    return String(value || "")
        .replace(/^\uFEFF/, "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
}

function normalizeStudentGender(value) {
    const gender = String(value || "").trim().toLowerCase();

    if (["p", "perempuan", "wanita"].includes(gender)) return "P";
    if (["l", "laki-laki", "lakilaki", "pria"].includes(gender)) return "L";

    return "";
}

// Impor Excel dan CSV dengan pratinjau
let pendingStudentImport = [];

const studentImportPreview = document.getElementById("studentImportPreview");
const confirmStudentImport = document.getElementById("confirmStudentImport");

studentImportPanel.addEventListener("submit", event => event.preventDefault());

function studentColumnMap(headers) {
    const normalized = headers.map(normalizeStudentHeader);
    const find = aliases => normalized.findIndex(value => aliases.includes(value));

    return {
        className: find(["kelas", "kelasadministrasi"]),
        nisn: find(["nisn"]),
        nis: find(["nis"]),
        name: find(["nama", "namasiswa", "namalengkap"]),
        gender: find(["jeniskelamin", "gender", "jk"]),
        groupName: find(["kelompokpembelajaran", "kelompokbelajar", "rombeltujuan", "grupbelajar"])
    };
}

function studentHeaderRow(rows) {
    for (let index = 0; index < Math.min(rows.length, 20); index++) {
        const columns = studentColumnMap(rows[index] || []);
        if (columns.name >= 0 && columns.gender >= 0) {
            return { index, columns };
        }
    }
    return null;
}

function studentCell(row, index) {
    if (index < 0) return "";
    return String(row[index] ?? "").trim();
}

function prepareStudentImport(rows, fallbackClass = "") {
    const header = studentHeaderRow(rows);
    if (!header) return { candidates: [], invalid: rows.length };

    const { index, columns } = header;
    const candidates = [];
    let invalid = 0;

    for (const row of rows.slice(index + 1)) {
        const candidate = {
            id: `student-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
            className: normalizeStudentClass(
                studentCell(row, columns.className) || fallbackClass
            ),
            groupName: normalizeStudentClass(studentCell(row, columns.groupName)),
            nisn: studentCell(row, columns.nisn),
            nis: studentCell(row, columns.nis),
            name: studentCell(row, columns.name),
            gender: normalizeStudentGender(studentCell(row, columns.gender))
        };

        if (!candidate.name || !candidate.gender ||
            !/^8[A-I]$/.test(candidate.className) ||
            (candidate.groupName && !/^8[A-G]$/.test(candidate.groupName))) {
            invalid++;
            continue;
        }

        candidates.push(candidate);
    }

    return { candidates, invalid };
}

function renderStudentImportPreview(result) {
    const { candidates, duplicate, invalid } = result;

    studentImportPreview.hidden = false;
    confirmStudentImport.hidden = candidates.length === 0;

    studentImportPreview.innerHTML = `
        <div class="student-import-summary">
            <strong>Hasil pemeriksaan file</strong>
            <p>${candidates.length} data siap diimpor</p>
            <p>${duplicate} data duplikat akan dilewati</p>
            <p>${invalid} data tidak valid akan dilewati</p>
        </div>
        <div class="student-import-table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>Nama</th>
                        <th>Kelas</th>
                        <th>Kelompok</th>
                        <th>NISN</th>
                    </tr>
                </thead>
                <tbody>
                    ${candidates.slice(0, 8).map(student => `
                        <tr>
                            <td>${studentEscape(student.name)}</td>
                            <td>${studentEscape(student.className)}</td>
                            <td>${studentEscape(student.groupName || "-")}</td>
                            <td>${studentEscape(student.nisn || "-")}</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
        <small>Pratinjau menampilkan maksimal 8 siswa pertama. Kelompok yang kosong tidak akan ditentukan otomatis.</small>
    `;
}

studentCsvInput.addEventListener("change", async () => {
    const file = studentCsvInput.files[0];
    const fileName = document.getElementById("studentImportFileName");

    if (!file) return;

    pendingStudentImport = [];
    confirmStudentImport.hidden = true;
    studentImportPreview.hidden = true;
    fileName.textContent = `Memeriksa: ${file.name}`;

    try {
        const extension = file.name.split(".").pop().toLowerCase();
        let sheets = [];

        if (extension === "csv") {
            const text = (await file.text()).replace(/^\uFEFF/, "");
            sheets.push({
                name: "",
                rows: parseStudentCSV(text)
            });
        } else if (extension === "xlsx") {
            if (typeof XLSX === "undefined") {
                throw new Error("Pustaka Excel belum berhasil dimuat.");
            }

            const workbook = XLSX.read(await file.arrayBuffer(), {
                type: "array",
                raw: false,
                cellText: true
            });

            sheets = workbook.SheetNames.map(name => ({
                name,
                rows: XLSX.utils.sheet_to_json(workbook.Sheets[name], {
                    header: 1,
                    defval: "",
                    raw: false
                })
            }));
        } else {
            throw new Error("Format file tidak didukung.");
        }

        let invalid = 0;
        let duplicate = 0;
        const candidates = [];
        const seenNisn = new Set();
        const seenNis = new Set();

        for (const sheet of sheets) {
            const fallbackClass = /^8[A-I]$/i.test(sheet.name)
                ? sheet.name.toUpperCase()
                : "";

            const result = prepareStudentImport(sheet.rows, fallbackClass);
            invalid += result.invalid;

            for (const candidate of result.candidates) {
                const nisn = normalizeStudentIdentity(candidate.nisn);
                const nis = normalizeStudentIdentity(candidate.nis);
                const repeated = studentDuplicate(candidate) ||
                    (nisn && seenNisn.has(nisn)) ||
                    (nis && seenNis.has(nis));

                if (repeated) {
                    duplicate++;
                    continue;
                }

                if (nisn) seenNisn.add(nisn);
                if (nis) seenNis.add(nis);
                candidates.push(candidate);
            }
        }

        pendingStudentImport = candidates;

        renderStudentImportPreview({
            candidates,
            duplicate,
            invalid
        });

        fileName.textContent = `File diperiksa: ${file.name}`;
    } catch (error) {
        console.error("Pemeriksaan impor gagal:", error);
        fileName.textContent = "File gagal diperiksa.";
        alert(error.message || "File gagal dibaca. Periksa format dan susunan kolom.");
    }
});

confirmStudentImport.addEventListener("click", () => {
    if (!pendingStudentImport.length) return;

    const count = pendingStudentImport.length;

    if (!confirm(`Impor ${count} data siswa ke penyimpanan browser ini?`)) {
        return;
    }

    const previousStudents = [...students];
    students = [...students, ...pendingStudentImport];

    if (!saveStudents()) {
        students = previousStudents;
        return;
    }

    pendingStudentImport = [];
    studentCsvInput.value = "";
    studentImportPreview.hidden = true;
    confirmStudentImport.hidden = true;

    document.getElementById("studentImportFileName").textContent =
        `${count} siswa berhasil diimpor.`;

    renderStudentsPage();
    alert(`${count} data siswa berhasil diimpor.`);
});
// Tampilkan data saat aplikasi dibuka
renderStudentsPage();

// ==========================================
// AKHIR PENGELOLAAN DATA SISWA
// ==========================================
// ==========================================
// PERENCANAAN PEMBELAJARAN
// ==========================================

const PLANNING_STORAGE_KEY = "artTeacherLearningPlans";
let learningPlans = [];

try {
    const savedPlans = JSON.parse(
        localStorage.getItem(PLANNING_STORAGE_KEY) || "[]"
    );
    learningPlans = Array.isArray(savedPlans) ? savedPlans : [];
} catch (error) {
    console.error("Gagal membaca perencanaan pembelajaran:", error);
    learningPlans = [];
}

function saveLearningPlans() {
    try {
        localStorage.setItem(
            PLANNING_STORAGE_KEY,
            JSON.stringify(learningPlans)
        );
        return true;
    } catch (error) {
        console.error("Gagal menyimpan perencanaan:", error);
        alert("Perencanaan gagal disimpan. Periksa ruang penyimpanan browser.");
        return false;
    }
}

function resetPlanningForm() {
    document.getElementById("planningForm").reset();
    document.getElementById("planningEditId").value = "";
    document.getElementById("planningSubjectInput").value = "Seni Tari";
    document.getElementById("planningJpInput").value = "2";
    document.getElementById("planningFormTitle").textContent = "Buat Perencanaan";
}

function renderPlanningPage() {
    const list = document.getElementById("planningList");
    const activeYear = academicSettings.activeYear;
    const activeSemester = Number(academicSettings.semester);

    document.getElementById("planningActiveYear").textContent = activeYear;
    document.getElementById("planningActiveSemester").textContent =
        "Semester " + activeSemester;

    list.innerHTML = "";

    if (learningPlans.length === 0) {
        const empty = document.createElement("div");
        empty.className = "planning-empty";
        empty.textContent = "Belum ada perencanaan pembelajaran. Klik Buat Perencanaan untuk memulai.";
        list.appendChild(empty);
        return;
    }

    const sortedPlans = [...learningPlans].sort((a, b) =>
        String(b.updatedAt || b.createdAt || "").localeCompare(
            String(a.updatedAt || a.createdAt || "")
        )
    );

    sortedPlans.forEach((plan) => {
        const card = document.createElement("article");
        card.className = "planning-item";

        const heading = document.createElement("div");
        heading.className = "planning-item-heading";

        const titleArea = document.createElement("div");
        const title = document.createElement("h3");
        title.textContent = plan.title;

        const subject = document.createElement("p");
        subject.textContent = plan.subject;

        titleArea.append(title, subject);

        const period = document.createElement("span");
        period.className = "planning-period-tag";
        period.textContent = plan.academicYear + " · Semester " + plan.semester;

        heading.append(titleArea, period);

        const details = document.createElement("div");
        details.className = "planning-details";

        const fields = [
            ["Tujuan Pembelajaran", plan.objective],
            ["Materi Pembelajaran", plan.material],
            ["Kegiatan Pembelajaran", plan.activity]
        ];

        fields.forEach(([label, value]) => {
            const section = document.createElement("div");
            section.className = "planning-detail";

            const strong = document.createElement("strong");
            strong.textContent = label;

            const paragraph = document.createElement("p");
            paragraph.textContent = value;

            section.append(strong, paragraph);
            details.appendChild(section);
        });

        const footer = document.createElement("div");
        footer.className = "planning-item-footer";

        const duration = document.createElement("span");
        duration.textContent = plan.jp + " JP";

        const actions = document.createElement("div");
        actions.className = "planning-item-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "agenda-cancel";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => {
            if (plan.academicYear !== academicSettings.activeYear ||
                Number(plan.semester) !== activeSemester) {
                alert("Aktifkan tahun ajaran dan semester yang sesuai sebelum mengedit perencanaan ini.");
                return;
            }

            document.getElementById("planningEditId").value = plan.id;
            document.getElementById("planningSubjectInput").value = plan.subject;
            document.getElementById("planningTitleInput").value = plan.title;
            document.getElementById("planningJpInput").value = plan.jp;
            document.getElementById("planningObjectiveInput").value = plan.objective;
            document.getElementById("planningMaterialInput").value = plan.material;
            document.getElementById("planningActivityInput").value = plan.activity;
            document.getElementById("planningFormTitle").textContent = "Edit Perencanaan";
            document.getElementById("planningForm").hidden = false;
            document.getElementById("planningForm").scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "agenda-cancel";
        deleteButton.textContent = "Hapus";
        deleteButton.addEventListener("click", () => {
            if (!confirm("Hapus perencanaan '" + plan.title + "'?")) return;

            const previousPlans = [...learningPlans];
            learningPlans = learningPlans.filter(item => item.id !== plan.id);

            if (!saveLearningPlans()) {
                learningPlans = previousPlans;
                return;
            }

            renderPlanningPage();
        });

        actions.append(editButton, deleteButton);
        footer.append(duration, actions);
        card.append(heading, details, footer);
        list.appendChild(card);
    });
}

const planningForm = document.getElementById("planningForm");

document.getElementById("addPlanningButton").addEventListener("click", () => {
    resetPlanningForm();
    planningForm.hidden = false;
    planningForm.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});

document.getElementById("cancelPlanningButton").addEventListener("click", () => {
    planningForm.hidden = true;
    resetPlanningForm();
});

document.getElementById("resetPlanningButton").addEventListener("click", () => {
    resetPlanningForm();
});

planningForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const editId = document.getElementById("planningEditId").value;
    const existing = editId
        ? learningPlans.find(plan => plan.id === editId)
        : null;

    const plan = {
        id: editId || (
            window.crypto && typeof window.crypto.randomUUID === "function"
                ? window.crypto.randomUUID()
                : String(Date.now()) + Math.random().toString(36).slice(2)
        ),
        academicYear: existing ? existing.academicYear : academicSettings.activeYear,
        semester: existing ? existing.semester : Number(academicSettings.semester),
        subject: document.getElementById("planningSubjectInput").value.trim(),
        title: document.getElementById("planningTitleInput").value.trim(),
        jp: Number(document.getElementById("planningJpInput").value),
        objective: document.getElementById("planningObjectiveInput").value.trim(),
        material: document.getElementById("planningMaterialInput").value.trim(),
        activity: document.getElementById("planningActivityInput").value.trim(),
        createdAt: existing ? existing.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    if (!plan.subject || !plan.title || !plan.objective ||
        !plan.material || !plan.activity || !Number.isInteger(plan.jp) ||
        plan.jp < 1 || plan.jp > 100) {
        alert("Lengkapi seluruh isian perencanaan dengan benar.");
        return;
    }

    const previousPlans = [...learningPlans];

    if (existing) {
        learningPlans = learningPlans.map(item =>
            item.id === editId ? plan : item
        );
    } else {
        learningPlans.push(plan);
    }

    if (!saveLearningPlans()) {
        learningPlans = previousPlans;
        return;
    }

    planningForm.hidden = true;
    resetPlanningForm();
    renderPlanningPage();

    alert(existing
        ? "Perencanaan berhasil diperbarui."
        : "Perencanaan berhasil disimpan.");
});

// ==========================================
// AKHIR PERENCANAAN PEMBELAJARAN
// ==========================================

// ==========================================
// MODUL JURNAL DAN KEHADIRAN
// ==========================================
const JOURNAL_STORAGE_KEY = "artTeacherTeachingJournals";

function loadTeachingJournals() {
    try {
        const saved = JSON.parse(localStorage.getItem(JOURNAL_STORAGE_KEY) || "[]");
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        console.error("Gagal membaca jurnal:", error);
        return [];
    }
}

let teachingJournals = loadTeachingJournals();

function saveTeachingJournals() {
    try {
        localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(teachingJournals));
        return true;
    } catch (error) {
        alert("Jurnal gagal disimpan. Periksa ruang penyimpanan browser.");
        console.error(error);
        return false;
    }
}

function journalToday() {
    const now = new Date();
    return [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("-");
}

function journalCreateId() {
    return window.crypto && typeof window.crypto.randomUUID === "function"
        ? window.crypto.randomUUID()
        : "journal-" + Date.now() + "-" + Math.random().toString(36).slice(2);
}

function journalIsActivePeriod(item) {
    return item.academicYear === academicSettings.activeYear &&
        Number(item.semester) === Number(academicSettings.semester);
}

function journalFormatDate(value) {
    if (!value) return "-";
    const parts = value.split("-");
    if (parts.length !== 3) return value;
    return parts[2] + "-" + parts[1] + "-" + parts[0];
}

function journalAssignedGroups() {
    return [...new Set(
        students
            .map(student => getStudentGroup(student))
            .filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, "id"));
}

function journalStudentsForGroup(groupName) {
    const normalized = normalizeStudentClass(groupName);

    return students
        .filter(student => getStudentGroup(student) === normalized)
        .sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "id"));
}

function journalPopulateGroups(selected = "") {
    const select = document.getElementById("journalGroupInput");
    select.innerHTML = '<option value="">Pilih kelompok</option>';

    journalAssignedGroups().forEach(group => {
        const option = document.createElement("option");
        option.value = group;
        option.textContent = group;
        select.appendChild(option);
    });

    select.value = selected;
}

function journalPopulateSchedules(groupName, selectedId = "") {
    const select = document.getElementById("journalScheduleInput");
    select.innerHTML = '<option value="">Pilih jadwal (opsional)</option>';

    const group = normalizeStudentClass(groupName);

    teachingSchedules
        .filter(schedule => normalizeStudentClass(schedule.className) === group)
        .forEach(schedule => {
            const option = document.createElement("option");
            option.value = String(schedule.id);

            const day = scheduleDays[schedule.day]?.name || schedule.day || "";
            option.textContent = [
                day,
                schedule.times || "",
                schedule.subject || "",
                schedule.jp ? schedule.jp + " JP" : ""
            ].filter(Boolean).join(" · ");

            select.appendChild(option);
        });

    select.value = selectedId ? String(selectedId) : "";
}

function journalRenderAttendance(groupName, savedAttendance = []) {
    const body = document.getElementById("journalAttendanceBody");
    const count = document.getElementById("journalAttendanceCount");
    body.innerHTML = "";

    const roster = journalStudentsForGroup(groupName);

    count.textContent = roster.length
        ? roster.length + " siswa dalam kelompok " + groupName
        : "Belum ada siswa yang ditetapkan ke kelompok ini.";

    if (!roster.length) {
        body.innerHTML = '<tr><td colspan="5">Tidak ada siswa pada kelompok ini.</td></tr>';
        return;
    }

    roster.forEach((student, index) => {
        const saved = savedAttendance.find(item =>
            String(item.studentId) === String(student.id)
        );

        const row = document.createElement("tr");

        const numberCell = document.createElement("td");
        numberCell.textContent = index + 1;

        const nameCell = document.createElement("td");
        nameCell.textContent = student.name || "-";

        const classCell = document.createElement("td");
        classCell.textContent = student.className || "-";

        const statusCell = document.createElement("td");
        const status = document.createElement("select");
        status.className = "journal-status-input";
        status.dataset.studentId = String(student.id);

        [
            ["Hadir", "Hadir"],
            ["Izin", "Izin"],
            ["Sakit", "Sakit"],
            ["Alpa", "Alpa"]
        ].forEach(([value, label]) => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = label;
            status.appendChild(option);
        });

        status.value = saved?.status || "Hadir";
        statusCell.appendChild(status);

        const noteCell = document.createElement("td");
        const note = document.createElement("input");
        note.type = "text";
        note.maxLength = 200;
        note.placeholder = "Catatan (opsional)";
        note.className = "journal-note-input";
        note.dataset.studentId = String(student.id);
        note.value = saved?.note || "";
        noteCell.appendChild(note);

        row.append(numberCell, nameCell, classCell, statusCell, noteCell);
        body.appendChild(row);
    });
}

function journalReadAttendance() {
    return [...document.querySelectorAll("#journalAttendanceBody tr")]
        .filter(row => row.querySelector(".journal-status-input"))
        .map(row => {
            const status = row.querySelector(".journal-status-input");
            const note = row.querySelector(".journal-note-input");
            const student = students.find(item =>
                String(item.id) === status.dataset.studentId
            );

            return {
                studentId: status.dataset.studentId,
                name: student?.name || "-",
                nisn: student?.nisn || "",
                nis: student?.nis || "",
                className: student?.className || "",
                groupName: getStudentGroup(student),
                status: status.value,
                note: note?.value.trim() || ""
            };
        });
}

function resetJournalForm() {
    document.getElementById("journalForm").reset();
    document.getElementById("journalEditId").value = "";
    document.getElementById("journalDateInput").value = journalToday();
    document.getElementById("journalSubjectInput").value = "Seni Tari";
    document.getElementById("journalFormTitle").textContent = "Jurnal Pertemuan Baru";
    document.getElementById("journalFormPeriod").textContent =
        academicSettings.activeYear + " · Semester " + academicSettings.semester;

    journalPopulateGroups();
    journalPopulateSchedules("");
    document.getElementById("journalAttendanceCount").textContent =
        "Pilih kelompok untuk menampilkan siswa.";
    document.getElementById("journalAttendanceBody").innerHTML =
        '<tr><td colspan="5">Pilih kelompok pembelajaran.</td></tr>';
}

function journalOpenEdit(id) {
    const item = teachingJournals.find(journal => journal.id === id);
    if (!item) return;

    if (!journalIsActivePeriod(item)) {
        alert("Jurnal periode sebelumnya hanya dapat dilihat, tidak dapat diedit.");
        return;
    }

    const form = document.getElementById("journalForm");
    document.getElementById("journalEditId").value = item.id;
    document.getElementById("journalDateInput").value = item.date;
    document.getElementById("journalSubjectInput").value = item.subject;
    document.getElementById("journalTopicInput").value = item.topic;
    document.getElementById("journalMaterialInput").value = item.material;
    document.getElementById("journalActivityInput").value = item.activity;
    document.getElementById("journalReflectionInput").value = item.reflection || "";
    document.getElementById("journalFormTitle").textContent = "Edit Jurnal Pertemuan";

    journalPopulateGroups(item.groupName);
    journalPopulateSchedules(item.groupName, item.scheduleId || "");
    journalRenderAttendance(item.groupName, item.attendance || []);

    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
}

function journalDelete(id) {
    const item = teachingJournals.find(journal => journal.id === id);
    if (!item || !journalIsActivePeriod(item)) {
        alert("Jurnal periode sebelumnya tidak dapat dihapus.");
        return;
    }

    if (!confirm("Hapus jurnal tanggal " + journalFormatDate(item.date) + "?")) return;

    const previous = [...teachingJournals];
    teachingJournals = teachingJournals.filter(journal => journal.id !== id);

    if (!saveTeachingJournals()) {
        teachingJournals = previous;
        return;
    }

    renderJournalPage();
}

function renderJournalPage() {
    const activeYear = academicSettings.activeYear;
    const activeSemester = Number(academicSettings.semester);

    document.getElementById("journalActivePeriod").textContent =
        "Tahun Ajaran " + activeYear + " · Semester " + activeSemester;

    document.getElementById("journalFormPeriod").textContent =
        activeYear + " · Semester " + activeSemester;

    journalPopulateGroups(
        document.getElementById("journalGroupInput").value
    );

    const list = document.getElementById("journalList");
    list.innerHTML = "";

    const records = [...teachingJournals].sort((a, b) =>
        String(b.date).localeCompare(String(a.date))
    );

    if (!records.length) {
        list.innerHTML = '<div class="planning-empty">Belum ada jurnal pembelajaran. Tekan "Buat Jurnal" untuk mencatat pertemuan pertama.</div>';
        return;
    }

    records.forEach(item => {
        const card = document.createElement("article");
        card.className = "journal-item";

        const heading = document.createElement("div");
        heading.className = "journal-item-heading";

        const titleArea = document.createElement("div");
        const title = document.createElement("h3");
        title.textContent = item.topic;

        const meta = document.createElement("p");
        meta.textContent = journalFormatDate(item.date) + " · " +
            item.groupName + " · " + item.subject;

        titleArea.append(title, meta);

        const period = document.createElement("span");
        period.className = "planning-period-tag";
        period.textContent = item.academicYear + " · Semester " + item.semester;

        heading.append(titleArea, period);

        const details = document.createElement("div");
        details.className = "journal-item-details";

        [
            ["Materi", item.material],
            ["Aktivitas", item.activity],
            ["Refleksi", item.reflection || "Tidak ada catatan."]
        ].forEach(([label, value]) => {
            const section = document.createElement("div");
            const strong = document.createElement("strong");
            strong.textContent = label;
            const paragraph = document.createElement("p");
            paragraph.textContent = value;
            section.append(strong, paragraph);
            details.appendChild(section);
        });

        const attendance = Array.isArray(item.attendance) ? item.attendance : [];
        const totals = ["Hadir", "Izin", "Sakit", "Alpa"].map(status => ({
            status,
            count: attendance.filter(person => person.status === status).length
        }));

        const attendanceSummary = document.createElement("p");
        attendanceSummary.className = "journal-attendance-summary";
        attendanceSummary.textContent = "Kehadiran: " +
            totals.map(entry => entry.status + " " + entry.count).join(" · ") +
            " · Total " + attendance.length + " siswa";

        const footer = document.createElement("div");
        footer.className = "journal-item-footer";

        const periodLabel = document.createElement("span");
        periodLabel.textContent = journalIsActivePeriod(item)
            ? "Periode aktif"
            : "Arsip periode sebelumnya";

        const actions = document.createElement("div");
        actions.className = "planning-item-actions";

        if (journalIsActivePeriod(item)) {
            const edit = document.createElement("button");
            edit.type = "button";
            edit.className = "agenda-cancel";
            edit.textContent = "Edit";
            edit.addEventListener("click", () => journalOpenEdit(item.id));

            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "agenda-cancel";
            remove.textContent = "Hapus";
            remove.addEventListener("click", () => journalDelete(item.id));

            actions.append(edit, remove);
        }

        footer.append(periodLabel, actions);
        card.append(heading, details, attendanceSummary, footer);
        list.appendChild(card);
    });
}

const journalForm = document.getElementById("journalForm");

document.getElementById("addJournalButton").addEventListener("click", () => {
    resetJournalForm();
    journalForm.hidden = false;
    journalForm.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.getElementById("cancelJournalButton").addEventListener("click", () => {
    journalForm.hidden = true;
    resetJournalForm();
});

document.getElementById("journalGroupInput").addEventListener("change", event => {
    journalPopulateSchedules(event.target.value);
    journalRenderAttendance(event.target.value);
});

document.getElementById("journalScheduleInput").addEventListener("change", event => {
    const schedule = teachingSchedules.find(item =>
        String(item.id) === event.target.value
    );

    if (schedule?.subject) {
        document.getElementById("journalSubjectInput").value = schedule.subject;
    }
});

journalForm.addEventListener("submit", event => {
    event.preventDefault();

    const editId = document.getElementById("journalEditId").value;
    const existing = editId
        ? teachingJournals.find(item => item.id === editId)
        : null;

    const groupName = normalizeStudentClass(
        document.getElementById("journalGroupInput").value
    );

    const attendance = journalReadAttendance();

    if (!groupName || !attendance.length) {
        alert("Pilih kelompok yang memiliki data siswa sebelum menyimpan jurnal.");
        return;
    }

    const record = {
        id: existing ? existing.id : journalCreateId(),
        academicYear: existing ? existing.academicYear : academicSettings.activeYear,
        semester: existing ? Number(existing.semester) : Number(academicSettings.semester),
        date: document.getElementById("journalDateInput").value,
        groupName,
        scheduleId: document.getElementById("journalScheduleInput").value,
        subject: document.getElementById("journalSubjectInput").value.trim(),
        topic: document.getElementById("journalTopicInput").value.trim(),
        material: document.getElementById("journalMaterialInput").value.trim(),
        activity: document.getElementById("journalActivityInput").value.trim(),
        reflection: document.getElementById("journalReflectionInput").value.trim(),
        attendance,
        createdAt: existing ? existing.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    if (!record.date || !record.subject || !record.topic ||
        !record.material || !record.activity) {
        alert("Lengkapi tanggal, mata pelajaran, topik, materi, dan aktivitas pembelajaran.");
        return;
    }

    const previous = [...teachingJournals];

    if (existing) {
        teachingJournals = teachingJournals.map(item =>
            item.id === editId ? record : item
        );
    } else {
        teachingJournals.push(record);
    }

    if (!saveTeachingJournals()) {
        teachingJournals = previous;
        return;
    }

    journalForm.hidden = true;
    resetJournalForm();
    renderJournalPage();

    alert(existing ? "Jurnal berhasil diperbarui." : "Jurnal berhasil disimpan.");
});

// ==========================================
// AKHIR MODUL JURNAL DAN KEHADIRAN
// ==========================================
// ==========================================
// MODUL PENILAIAN
// ==========================================
const ASSESSMENT_STORAGE_KEY = "artTeacherAssessments";
const ASSESSMENT_COMPONENT_KEY = "artTeacherAssessmentComponents";

const DEFAULT_ASSESSMENT_COMPONENTS = [
    "Praktik/Keterampilan",
    "Pengetahuan",
    "Proyek/Karya",
    "Kreativitas",
    "Sikap dan Apresiasi"
];

function assessmentLoad(key, fallback) {
    try {
        const data = JSON.parse(localStorage.getItem(key) || "null");
        return Array.isArray(data) ? data : fallback;
    } catch (error) {
        console.error("Gagal membaca data penilaian:", error);
        return fallback;
    }
}

let assessments = assessmentLoad(ASSESSMENT_STORAGE_KEY, []);
let assessmentComponents = assessmentLoad(
    ASSESSMENT_COMPONENT_KEY,
    DEFAULT_ASSESSMENT_COMPONENTS
);

if (!assessmentComponents.length) {
    assessmentComponents = [...DEFAULT_ASSESSMENT_COMPONENTS];
}

function assessmentSave() {
    try {
        localStorage.setItem(ASSESSMENT_STORAGE_KEY, JSON.stringify(assessments));
        return true;
    } catch (error) {
        console.error(error);
        alert("Nilai gagal disimpan. Periksa ruang penyimpanan browser.");
        return false;
    }
}

function assessmentSaveComponents() {
    try {
        localStorage.setItem(
            ASSESSMENT_COMPONENT_KEY,
            JSON.stringify(assessmentComponents)
        );
        return true;
    } catch (error) {
        alert("Komponen penilaian gagal disimpan.");
        return false;
    }
}

function assessmentGrade(score) {
    const value = Number(score);
    if (!Number.isFinite(value) || value < 0 || value > 100) return "-";

    const config = typeof appSettings !== "undefined" ? appSettings.grades : null;
    const gradeA = Number(config?.A ?? 90);
    const gradeB = Number(config?.B ?? 80);
    const gradeC = Number(config?.C ?? 70);

    if (value >= gradeA) return "A";
    if (value >= gradeB) return "B";
    if (value >= gradeC) return "C";
    return "D";
}

function assessmentFormatDate(value) {
    if (!value) return "-";
    const parts = value.split("-");
    return parts.length === 3
        ? parts[2] + "-" + parts[1] + "-" + parts[0]
        : value;
}

function assessmentCreateId() {
    return window.crypto && typeof window.crypto.randomUUID === "function"
        ? window.crypto.randomUUID()
        : "assessment-" + Date.now() + "-" + Math.random().toString(36).slice(2);
}

function assessmentIsActive(item) {
    return item.academicYear === academicSettings.activeYear &&
        Number(item.semester) === Number(academicSettings.semester);
}

function assessmentPopulateGroups(selected = "") {
    const select = document.getElementById("assessmentGroupInput");
    select.innerHTML = '<option value="">Pilih kelompok</option>';

    const groups = [...new Set(
        students.map(student => getStudentGroup(student)).filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, "id"));

    groups.forEach(group => {
        const option = document.createElement("option");
        option.value = group;
        option.textContent = group;
        select.appendChild(option);
    });

    select.value = selected;
}

function assessmentPopulateComponents(selected = "") {
    const select = document.getElementById("assessmentComponentInput");
    select.innerHTML = '<option value="">Pilih komponen</option>';

    assessmentComponents.forEach(component => {
        const option = document.createElement("option");
        option.value = component;
        option.textContent = component;
        select.appendChild(option);
    });

    select.value = selected;
    assessmentRenderComponentTags();
}

function assessmentRenderComponentTags() {
    const container = document.getElementById("assessmentComponentTags");
    container.innerHTML = "";

    assessmentComponents.forEach(component => {
        const tag = document.createElement("span");
        tag.className = "assessment-component-tag";

        const label = document.createElement("span");
        label.textContent = component;

        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "×";
        remove.title = "Hapus komponen";
        remove.addEventListener("click", () => {
            const used = assessments.some(item => item.component === component);
            if (used) {
                alert("Komponen ini sudah digunakan dalam asesmen dan tidak dapat dihapus.");
                return;
            }
            if (!confirm("Hapus komponen '" + component + "'?")) return;

            assessmentComponents = assessmentComponents.filter(item => item !== component);
            if (assessmentSaveComponents()) {
                assessmentPopulateComponents();
            }
        });

        tag.append(label, remove);
        container.appendChild(tag);
    });
}

function assessmentRenderStudents(groupName, existingScores = []) {
    const body = document.getElementById("assessmentStudentsBody");
    body.innerHTML = "";

    const group = normalizeStudentClass(groupName);
    const roster = students
        .filter(student => getStudentGroup(student) === group)
        .sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "id"));

    if (!roster.length) {
        body.innerHTML = '<tr><td colspan="5">Belum ada siswa dengan kelompok ini. Periksa penempatan kelompok di Kelas & Siswa.</td></tr>';
        return;
    }

    roster.forEach((student, index) => {
        const previous = existingScores.find(item =>
            String(item.studentId) === String(student.id)
        );
        const score = previous ? previous.score : "";

        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${studentEscape(student.name)}</td>
            <td>${studentEscape(student.className || "-")}</td>
            <td>
                <input class="assessment-score-input" type="number"
                    min="0" max="100" step="0.01"
                    data-student-id="${studentEscape(student.id)}"
                    data-student-name="${studentEscape(student.name)}"
                    aria-label="Nilai ${studentEscape(student.name)}"
                    value="${score === "" ? "" : Number(score)}" required>
            </td>
            <td class="assessment-grade-cell">${score === "" ? "-" : assessmentGrade(score)}</td>
        `;

        const input = row.querySelector(".assessment-score-input");
        input.addEventListener("input", () => {
            const value = input.value;
            row.querySelector(".assessment-grade-cell").textContent =
                value === "" ? "-" : assessmentGrade(value);
        });

        body.appendChild(row);
    });
}

function assessmentResetForm() {
    document.getElementById("assessmentForm").reset();
    document.getElementById("assessmentEditId").value = "";
    document.getElementById("assessmentDateInput").value =
        new Date().toISOString().slice(0, 10);
    document.getElementById("assessmentSubjectInput").value = "Seni Tari";
    document.getElementById("assessmentFormTitle").textContent = "Buat Asesmen";
    assessmentPopulateGroups();
    assessmentPopulateComponents();
    document.getElementById("assessmentStudentsBody").innerHTML =
        '<tr><td colspan="5">Pilih kelompok pembelajaran terlebih dahulu.</td></tr>';
}

function assessmentOpenEdit(item) {
    if (!assessmentIsActive(item)) {
        alert("Asesmen periode sebelumnya hanya dapat dilihat.");
        return;
    }

    document.getElementById("assessmentEditId").value = item.id;
    document.getElementById("assessmentSubjectInput").value = item.subject;
    document.getElementById("assessmentTitleInput").value = item.title;
    document.getElementById("assessmentDateInput").value = item.date;
    assessmentPopulateGroups(item.groupName);
    assessmentPopulateComponents(item.component);
    assessmentRenderStudents(item.groupName, item.scores);

    const form = document.getElementById("assessmentForm");
    document.getElementById("assessmentFormTitle").textContent = "Edit Asesmen";
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
}

function assessmentRenderList() {
    const list = document.getElementById("assessmentList");
    list.innerHTML = "";

    if (!assessments.length) {
        list.innerHTML = '<div class="planning-empty">Belum ada data asesmen. Klik Buat Asesmen untuk memulai.</div>';
        return;
    }

    const sorted = [...assessments].sort((a, b) =>
        String(b.updatedAt || b.createdAt || "").localeCompare(
            String(a.updatedAt || a.createdAt || "")
        )
    );

    sorted.forEach(item => {
        const card = document.createElement("article");
        card.className = "assessment-item";

        const heading = document.createElement("div");
        heading.className = "assessment-item-heading";

        const info = document.createElement("div");
        const title = document.createElement("h3");
        title.textContent = item.title;
        const details = document.createElement("p");
        details.textContent = [
            item.subject,
            item.component,
            "Kelompok " + item.groupName,
            assessmentFormatDate(item.date)
        ].join(" · ");
        info.append(title, details);

        const period = document.createElement("span");
        period.className = "planning-period-tag";
        period.textContent = item.academicYear + " · Semester " + item.semester;
        heading.append(info, period);

        const scores = Array.isArray(item.scores) ? item.scores : [];
        const average = scores.length
            ? scores.reduce((sum, score) => sum + Number(score.score), 0) / scores.length
            : 0;

        const summary = document.createElement("p");
        summary.className = "assessment-item-summary";
        summary.textContent = scores.length
            ? scores.length + " siswa · Rata-rata " + average.toFixed(2) +
                " · Predikat " + assessmentGrade(average)
            : "Belum ada nilai siswa.";

        const actions = document.createElement("div");
        actions.className = "assessment-item-actions";

        if (assessmentIsActive(item)) {
            const edit = document.createElement("button");
            edit.type = "button";
            edit.className = "agenda-cancel";
            edit.textContent = "Edit";
            edit.addEventListener("click", () => assessmentOpenEdit(item));

            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "agenda-cancel";
            remove.textContent = "Hapus";
            remove.addEventListener("click", () => {
                if (!confirm("Hapus asesmen '" + item.title + "' beserta nilainya?")) return;
                const previous = [...assessments];
                assessments = assessments.filter(record => record.id !== item.id);
                if (!assessmentSave()) {
                    assessments = previous;
                    return;
                }
                assessmentRenderList();
            });

            actions.append(edit, remove);
        } else {
            const readOnly = document.createElement("span");
            readOnly.className = "assessment-readonly";
            readOnly.textContent = "Arsip";
            actions.appendChild(readOnly);
        }

        card.append(heading, summary, actions);
        list.appendChild(card);
    });
}

function renderAssessmentPage() {
    document.getElementById("assessmentActivePeriod").textContent =
        "Tahun Ajaran " + academicSettings.activeYear +
        " · Semester " + academicSettings.semester;

    assessmentPopulateGroups(
        document.getElementById("assessmentGroupInput").value
    );
    assessmentPopulateComponents(
        document.getElementById("assessmentComponentInput").value
    );
    assessmentRenderList();
}

document.getElementById("addAssessmentButton").addEventListener("click", () => {
    assessmentResetForm();
    const form = document.getElementById("assessmentForm");
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.getElementById("cancelAssessmentButton").addEventListener("click", () => {
    document.getElementById("assessmentForm").hidden = true;
    assessmentResetForm();
});

document.getElementById("assessmentGroupInput").addEventListener("change", event => {
    assessmentRenderStudents(event.target.value);
});

document.getElementById("addAssessmentComponentButton").addEventListener("click", () => {
    const input = document.getElementById("assessmentNewComponent");
    const name = input.value.trim();

    if (!name) {
        alert("Masukkan nama komponen penilaian.");
        return;
    }
    if (assessmentComponents.some(item => item.toLowerCase() === name.toLowerCase())) {
        alert("Komponen tersebut sudah tersedia.");
        return;
    }

    assessmentComponents.push(name);
    if (assessmentSaveComponents()) {
        input.value = "";
        assessmentPopulateComponents(name);
    }
});

document.getElementById("assessmentForm").addEventListener("submit", event => {
    event.preventDefault();

    const editId = document.getElementById("assessmentEditId").value;
    const existing = editId
        ? assessments.find(item => item.id === editId)
        : null;

    if (existing && !assessmentIsActive(existing)) {
        alert("Asesmen periode lama tidak dapat diubah.");
        return;
    }

    const groupName = normalizeStudentClass(
        document.getElementById("assessmentGroupInput").value
    );
    const roster = students.filter(student => getStudentGroup(student) === groupName);

    if (!roster.length) {
        alert("Kelompok belum memiliki siswa.");
        return;
    }

    const inputs = [...document.querySelectorAll(".assessment-score-input")];
    if (inputs.length !== roster.length) {
        alert("Daftar siswa belum lengkap. Pilih ulang kelompok.");
        return;
    }

    const scores = [];
    for (const input of inputs) {
        const value = input.value.trim();
        const score = Number(value);

        if (value === "" || !Number.isFinite(score) || score < 0 || score > 100) {
            alert("Isi seluruh nilai siswa dengan angka 0 sampai 100.");
            input.focus();
            return;
        }

        const student = roster.find(item =>
            String(item.id) === input.dataset.studentId
        );
        if (!student) {
            alert("Identitas siswa tidak cocok. Muat ulang daftar siswa.");
            return;
        }

        scores.push({
            studentId: student.id,
            name: student.name,
            nisn: student.nisn || "",
            nis: student.nis || "",
            className: student.className || "",
            groupName: getStudentGroup(student),
            score,
            grade: assessmentGrade(score)
        });
    }

    const record = {
        id: existing ? existing.id : assessmentCreateId(),
        academicYear: existing ? existing.academicYear : academicSettings.activeYear,
        semester: existing ? existing.semester : Number(academicSettings.semester),
        groupName,
        subject: document.getElementById("assessmentSubjectInput").value.trim(),
        component: document.getElementById("assessmentComponentInput").value,
        title: document.getElementById("assessmentTitleInput").value.trim(),
        date: document.getElementById("assessmentDateInput").value,
        scores,
        createdAt: existing ? existing.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    if (!record.subject || !record.component || !record.title || !record.date) {
        alert("Lengkapi seluruh informasi asesmen.");
        return;
    }

    const previous = [...assessments];
    if (existing) {
        assessments = assessments.map(item => item.id === editId ? record : item);
    } else {
        assessments.push(record);
    }

    if (!assessmentSave()) {
        assessments = previous;
        return;
    }

    document.getElementById("assessmentForm").hidden = true;
    assessmentResetForm();
    assessmentRenderList();
    alert(existing ? "Asesmen berhasil diperbarui." : "Asesmen berhasil disimpan.");
});

assessmentResetForm();

// ==========================================
// AKHIR MODUL PENILAIAN
// ==========================================
// ==========================================
// MODUL MATERI PEMBELAJARAN
// ==========================================
const MATERIALS_STORAGE_KEY = "artTeacherMaterials";

function loadTeachingMaterials() {
    try {
        const saved = JSON.parse(localStorage.getItem(MATERIALS_STORAGE_KEY) || "[]");
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        console.error("Gagal membaca materi pembelajaran:", error);
        return [];
    }
}

let teachingMaterials = loadTeachingMaterials();

function saveTeachingMaterials() {
    try {
        localStorage.setItem(MATERIALS_STORAGE_KEY, JSON.stringify(teachingMaterials));
        return true;
    } catch (error) {
        console.error("Gagal menyimpan materi:", error);
        alert("Materi gagal disimpan. Periksa ruang penyimpanan browser.");
        return false;
    }
}

function materialIsActive(item) {
    return item.academicYear === academicSettings.activeYear &&
        Number(item.semester) === Number(academicSettings.semester);
}

function materialCreateId() {
    return window.crypto && typeof window.crypto.randomUUID === "function"
        ? window.crypto.randomUUID()
        : "material-" + Date.now() + "-" + Math.random().toString(36).slice(2);
}

function materialPopulateGroups(selected = "*") {
    const select = document.getElementById("materialGroupInput");
    select.innerHTML = '<option value="*">Semua Kelompok</option>';

    const groups = [...new Set(
        students.map(student => getStudentGroup(student)).filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, "id"));

    groups.forEach(group => {
        const option = document.createElement("option");
        option.value = group;
        option.textContent = "Kelompok " + group;
        select.appendChild(option);
    });

    select.value = selected;
}

function materialResetForm() {
    document.getElementById("materialForm").reset();
    document.getElementById("materialEditId").value = "";
    document.getElementById("materialSubjectInput").value = "Seni Tari";
    document.getElementById("materialFormTitle").textContent = "Tambah Materi";
    materialPopulateGroups("*");
}

function materialOpenEdit(item) {
    if (!materialIsActive(item)) {
        alert("Materi periode sebelumnya hanya dapat dilihat.");
        return;
    }

    document.getElementById("materialEditId").value = item.id;
    document.getElementById("materialSubjectInput").value = item.subject || "";
    document.getElementById("materialTitleInput").value = item.title || "";
    document.getElementById("materialTopicInput").value = item.topic || "";
    document.getElementById("materialDescriptionInput").value = item.description || "";
    document.getElementById("materialUrlInput").value = item.url || "";
    materialPopulateGroups(item.groupName || "*");
    document.getElementById("materialFormTitle").textContent = "Edit Materi";

    const form = document.getElementById("materialForm");
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
}

function materialSafeUrl(value) {
    const raw = String(value || "").trim();
    if (!raw) return "";

    try {
        const parsed = new URL(raw);
        return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : null;
    } catch (error) {
        return null;
    }
}

function renderMaterialsPage() {
    document.getElementById("materialsActiveYear").textContent =
        academicSettings.activeYear;
    document.getElementById("materialsActiveSemester").textContent =
        "Semester " + academicSettings.semester;

    materialPopulateGroups(
        document.getElementById("materialGroupInput").value || "*"
    );

    const list = document.getElementById("materialsList");
    list.innerHTML = "";

    if (!teachingMaterials.length) {
        list.innerHTML = '<div class="planning-empty">Belum ada materi pembelajaran. Klik Tambah Materi untuk memulai.</div>';
        return;
    }

    const sorted = [...teachingMaterials].sort((a, b) =>
        String(b.updatedAt || b.createdAt || "").localeCompare(
            String(a.updatedAt || a.createdAt || "")
        )
    );

    sorted.forEach(item => {
        const card = document.createElement("article");
        card.className = "material-item";

        const heading = document.createElement("div");
        heading.className = "material-item-heading";

        const info = document.createElement("div");
        const title = document.createElement("h3");
        title.textContent = item.title || "Materi tanpa judul";

        const details = document.createElement("p");
        details.textContent = [
            item.subject || "Tanpa mata pelajaran",
            item.topic || "Tanpa topik",
            item.groupName === "*" ? "Semua Kelompok" : "Kelompok " + (item.groupName || "-")
        ].join(" · ");

        info.append(title, details);

        const period = document.createElement("span");
        period.className = "planning-period-tag";
        period.textContent = (item.academicYear || "-") + " · Semester " + (item.semester || "-");
        heading.append(info, period);

        const description = document.createElement("p");
        description.className = "material-description";
        description.textContent = item.description || "Tidak ada deskripsi materi.";

        card.append(heading, description);

        const safeUrl = materialSafeUrl(item.url);
        if (safeUrl) {
            const link = document.createElement("a");
            link.className = "material-source-link";
            link.href = safeUrl;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "Buka Sumber Belajar ↗";
            card.appendChild(link);
        }

        const actions = document.createElement("div");
        actions.className = "material-item-actions";

        if (materialIsActive(item)) {
            const edit = document.createElement("button");
            edit.type = "button";
            edit.className = "agenda-cancel";
            edit.textContent = "Edit";
            edit.addEventListener("click", () => materialOpenEdit(item));

            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "agenda-cancel";
            remove.textContent = "Hapus";
            remove.addEventListener("click", () => {
                if (!confirm("Hapus materi '" + item.title + "'?")) return;

                const previous = [...teachingMaterials];
                teachingMaterials = teachingMaterials.filter(record => record.id !== item.id);

                if (!saveTeachingMaterials()) {
                    teachingMaterials = previous;
                    return;
                }
                renderMaterialsPage();
            });

            actions.append(edit, remove);
        } else {
            const archive = document.createElement("span");
            archive.className = "material-archive-label";
            archive.textContent = "Arsip · Hanya baca";
            actions.appendChild(archive);
        }

        card.appendChild(actions);
        list.appendChild(card);
    });
}

document.getElementById("addMaterialButton").addEventListener("click", () => {
    materialResetForm();
    const form = document.getElementById("materialForm");
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.getElementById("cancelMaterialButton").addEventListener("click", () => {
    document.getElementById("materialForm").hidden = true;
    materialResetForm();
});

document.getElementById("resetMaterialButton").addEventListener("click", () => {
    const editId = document.getElementById("materialEditId").value;
    if (editId) {
        const item = teachingMaterials.find(record => record.id === editId);
        if (item) materialOpenEdit(item);
    } else {
        materialResetForm();
    }
});

document.getElementById("materialForm").addEventListener("submit", event => {
    event.preventDefault();

    const editId = document.getElementById("materialEditId").value;
    const existing = editId
        ? teachingMaterials.find(item => item.id === editId)
        : null;

    if (editId && (!existing || !materialIsActive(existing))) {
        alert("Materi periode lama tidak dapat diubah.");
        return;
    }

    const title = document.getElementById("materialTitleInput").value.trim();
    const topic = document.getElementById("materialTopicInput").value.trim();
    const subject = document.getElementById("materialSubjectInput").value.trim();
    const groupName = document.getElementById("materialGroupInput").value || "*";
    const description = document.getElementById("materialDescriptionInput").value.trim();
    const rawUrl = document.getElementById("materialUrlInput").value.trim();
    const url = materialSafeUrl(rawUrl);

    if (!subject || !title || !topic) {
        alert("Lengkapi mata pelajaran, judul, dan topik materi.");
        return;
    }

    if (url === null) {
        alert("Tautan harus menggunakan alamat web yang valid dengan awalan http:// atau https://.");
        return;
    }

    const record = {
        id: existing ? existing.id : materialCreateId(),
        academicYear: existing ? existing.academicYear : academicSettings.activeYear,
        semester: existing ? existing.semester : Number(academicSettings.semester),
        subject,
        groupName,
        title,
        topic,
        description,
        url,
        createdAt: existing ? existing.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    const previous = [...teachingMaterials];

    if (existing) {
        teachingMaterials = teachingMaterials.map(item =>
            item.id === editId ? record : item
        );
    } else {
        teachingMaterials.push(record);
    }

    if (!saveTeachingMaterials()) {
        teachingMaterials = previous;
        return;
    }

    document.getElementById("materialForm").hidden = true;
    materialResetForm();
    renderMaterialsPage();
    alert(existing ? "Materi berhasil diperbarui." : "Materi berhasil disimpan.");
});

// ==========================================
// AKHIR MODUL MATERI PEMBELAJARAN
// ==========================================
// ==========================================
// DOKUMEN & PORTOFOLIO
// ==========================================

const DOCUMENTS_STORAGE_KEY = "artTeacherDocuments";

function loadTeachingDocuments() {
    try {
        const saved = JSON.parse(localStorage.getItem(DOCUMENTS_STORAGE_KEY) || "[]");
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        console.error("Gagal membaca arsip dokumen:", error);
        return [];
    }
}

let teachingDocuments = loadTeachingDocuments();

function saveTeachingDocuments() {
    localStorage.setItem(DOCUMENTS_STORAGE_KEY, JSON.stringify(teachingDocuments));
}

function documentIsActive(item) {
    return item.academicYear === academicSettings.activeYear &&
        Number(item.semester) === Number(academicSettings.semester);
}

function documentCreateId() {
    return "doc-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
}

function documentPopulateGroups(selected = "*") {
    const select = document.getElementById("documentGroupInput");
    if (!select) return;

    const groups = typeof journalAssignedGroups === "function"
        ? journalAssignedGroups()
        : [];

    select.innerHTML = '<option value="*">Semua Kelompok</option>' +
        groups.map(group => `<option value="${studentEscape(group)}">${studentEscape(group)}</option>`).join("");

    select.value = groups.includes(selected) ? selected : "*";
}

function documentResetForm() {
    const form = document.getElementById("documentForm");
    if (!form) return;

    form.reset();
    document.getElementById("documentEditId").value = "";
    document.getElementById("documentSubjectInput").value = "Seni Tari";
    document.getElementById("documentDateInput").value = journalToday();
    document.getElementById("documentTypeInput").value = "Dokumen Pembelajaran";
    document.getElementById("documentStudentInput").value = "";
    documentPopulateGroups("*");
    document.getElementById("documentForm").hidden = true;
}

function documentOpenEdit(item) {
    if (!documentIsActive(item)) return;

    documentPopulateGroups(item.groupName || "*");
    document.getElementById("documentEditId").value = item.id;
    document.getElementById("documentTypeInput").value = item.type || "Dokumen Pembelajaran";
    document.getElementById("documentSubjectInput").value = item.subject || "Seni Tari";
    document.getElementById("documentGroupInput").value = item.groupName || "*";
    document.getElementById("documentStudentInput").value = item.studentName || "";
    document.getElementById("documentTitleInput").value = item.title || "";
    document.getElementById("documentCategoryInput").value = item.category || "Lainnya";
    document.getElementById("documentDateInput").value = item.date || journalToday();
    document.getElementById("documentDescriptionInput").value = item.description || "";
    document.getElementById("documentUrlInput").value = item.url || "";
    document.getElementById("documentForm").hidden = false;
    document.getElementById("documentFormTitle")?.scrollIntoView({ behavior: "smooth", block: "center" });
    document.getElementById("documentTitleInput").focus();
}

function renderDocumentsPage() {
    const year = document.getElementById("documentsActiveYear");
    const semester = document.getElementById("documentsActiveSemester");
    const list = document.getElementById("documentsList");
    if (!year || !semester || !list) return;

    year.textContent = academicSettings.activeYear;
    semester.textContent = "Semester " + academicSettings.semester;

    const filterType = document.getElementById("documentsFilterType").value;
    const search = document.getElementById("documentsSearchInput").value.trim().toLowerCase();

    const records = [...teachingDocuments]
        .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

    const filtered = records.filter(item => {
        const matchesType = filterType === "*" || item.type === filterType;
        const haystack = [
            item.title, item.studentName, item.category,
            item.description, item.subject, item.groupName
        ].join(" ").toLowerCase();
        return matchesType && haystack.includes(search);
    });

    if (!filtered.length) {
        list.innerHTML = '<div class="planning-empty">Belum ada arsip yang sesuai. Klik Tambah Arsip untuk memulai.</div>';
        return;
    }

    list.innerHTML = filtered.map(item => {
        const active = documentIsActive(item);
        const safeUrl = typeof materialSafeUrl === "function"
            ? materialSafeUrl(item.url)
            : "";

        return `
            <article class="document-item">
                <div class="document-item-main">
                    <div class="document-item-tags">
                        <span class="status-pill">${studentEscape(item.type || "Dokumen")}</span>
                        <span class="planning-period-tag">${studentEscape(item.academicYear || "-")} · Semester ${studentEscape(item.semester || "-")}</span>
                        ${!active ? '<span class="document-archive-tag">Arsip</span>' : ""}
                    </div>
                    <h3>${studentEscape(item.title)}</h3>
                    <p class="document-item-meta">
                        ${studentEscape(item.subject || "-")} · ${studentEscape(item.category || "-")}
                        · ${studentEscape(item.groupName === "*" ? "Semua Kelompok" : (item.groupName || "Tanpa Kelompok"))}
                        ${item.studentName ? " · " + studentEscape(item.studentName) : ""}
                    </p>
                    <p class="document-item-description">${studentEscape(item.description || "Tidak ada keterangan.")}</p>
                    <p class="document-item-date">Tanggal: ${studentEscape(item.date || "-")}</p>
                    ${safeUrl ? `<a class="document-file-link" href="${safeUrl}" target="_blank" rel="noopener noreferrer">Buka tautan berkas / karya ↗</a>` : ""}
                </div>
                ${active ? `
                    <div class="document-item-actions">
                        <button type="button" class="secondary-button" data-document-edit="${studentEscape(item.id)}">Edit</button>
                        <button type="button" class="secondary-button" data-document-delete="${studentEscape(item.id)}">Hapus</button>
                    </div>
                ` : ""}
            </article>
        `;
    }).join("");

    list.querySelectorAll("[data-document-edit]").forEach(button => {
        button.addEventListener("click", () => {
            const item = teachingDocuments.find(record => record.id === button.dataset.documentEdit);
            if (item) documentOpenEdit(item);
        });
    });

    list.querySelectorAll("[data-document-delete]").forEach(button => {
        button.addEventListener("click", () => {
            const item = teachingDocuments.find(record => record.id === button.dataset.documentDelete);
            if (!item || !documentIsActive(item)) return;
            if (!confirm(`Hapus arsip "${item.title}"?`)) return;
            teachingDocuments = teachingDocuments.filter(record => record.id !== item.id);
            saveTeachingDocuments();
            renderDocumentsPage();
        });
    });
}

document.getElementById("addDocumentButton")?.addEventListener("click", () => {
    documentResetForm();
    documentPopulateGroups("*");
    document.getElementById("documentForm").hidden = false;
    document.getElementById("documentTitleInput").focus();
});

document.getElementById("cancelDocumentButton")?.addEventListener("click", documentResetForm);

document.getElementById("documentTypeInput")?.addEventListener("change", event => {
    const studentField = document.getElementById("documentStudentInput");
    if (event.target.value === "Portofolio Siswa") {
        studentField.placeholder = "Nama siswa pemilik karya";
    } else {
        studentField.value = "";
        studentField.placeholder = "Nama siswa";
    }
});

document.getElementById("documentsFilterType")?.addEventListener("change", renderDocumentsPage);
document.getElementById("documentsSearchInput")?.addEventListener("input", renderDocumentsPage);

document.getElementById("documentForm")?.addEventListener("submit", event => {
    event.preventDefault();

    const editId = document.getElementById("documentEditId").value;
    const existing = editId ? teachingDocuments.find(item => item.id === editId) : null;
    if (editId && (!existing || !documentIsActive(existing))) {
        alert("Arsip periode lama tidak dapat diubah.");
        return;
    }

    const title = document.getElementById("documentTitleInput").value.trim();
    const url = document.getElementById("documentUrlInput").value.trim();
    const safeUrl = url && typeof materialSafeUrl === "function"
        ? materialSafeUrl(url)
        : "";

    if (!title) {
        alert("Judul dokumen atau karya wajib diisi.");
        return;
    }
    if (url && !safeUrl) {
        alert("Tautan harus menggunakan alamat HTTP atau HTTPS yang valid.");
        return;
    }

    const record = {
        id: editId || documentCreateId(),
        type: document.getElementById("documentTypeInput").value,
        subject: document.getElementById("documentSubjectInput").value.trim() || "Seni Tari",
        groupName: document.getElementById("documentGroupInput").value || "*",
        studentName: document.getElementById("documentStudentInput").value.trim(),
        title,
        category: document.getElementById("documentCategoryInput").value,
        date: document.getElementById("documentDateInput").value || journalToday(),
        description: document.getElementById("documentDescriptionInput").value.trim(),
        url: safeUrl,
        academicYear: existing?.academicYear || academicSettings.activeYear,
        semester: existing?.semester || academicSettings.semester,
        createdAt: existing?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    if (existing) {
        teachingDocuments = teachingDocuments.map(item => item.id === editId ? record : item);
    } else {
        teachingDocuments.push(record);
    }

    saveTeachingDocuments();
    documentResetForm();
    renderDocumentsPage();
    alert("Arsip berhasil disimpan.");
});

documentResetForm();

// ==========================================
// MODUL LAPORAN
// ==========================================

const REPORTS_MODULE_VERSION = 1;

function reportEscape(value) {
    return typeof studentEscape === "function"
        ? studentEscape(String(value ?? ""))
        : String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;",
            '"': "&quot;", "'": "&#39;"
        })[char]);
}

function reportGetActiveRecords(records) {
    return records.filter(item =>
        item.academicYear === academicSettings.activeYear &&
        Number(item.semester) === Number(academicSettings.semester)
    );
}

function reportFormatNumber(value) {
    return Number(value).toLocaleString("id-ID", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function reportRenderEmpty(columns, message) {
    return `<tr><td colspan="${columns}" class="report-empty-cell">${reportEscape(message)}</td></tr>`;
}

function reportRenderGroups(selected = "*") {
    const select = document.getElementById("reportGroupFilter");
    if (!select) return;

    const groups = [...new Set([
        ...students.map(student => getStudentGroup(student)).filter(Boolean),
        ...teachingJournals.map(item => item.groupName).filter(Boolean),
        ...assessments.map(item => item.groupName).filter(Boolean)
    ])].sort((a, b) => a.localeCompare(b, "id"));

    select.innerHTML = '<option value="*">Semua Kelompok</option>' +
        groups.map(group =>
            `<option value="${reportEscape(group)}">${reportEscape(group)}</option>`
        ).join("");

    select.value = groups.includes(selected) ? selected : "*";
}

function reportBuildData() {
    const selectedGroup = document.getElementById("reportGroupFilter").value;
    const selectedType = document.getElementById("reportTypeFilter").value;

    const journals = reportGetActiveRecords(teachingJournals).filter(item =>
        selectedGroup === "*" || normalizeStudentClass(item.groupName) === normalizeStudentClass(selectedGroup)
    ).sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")));

    const selectedJournals = journals.filter(item =>
        selectedType === "all" || selectedType === "journal" || selectedType === "attendance"
    );

    const filteredAssessments = reportGetActiveRecords(assessments).filter(item =>
        selectedGroup === "*" || normalizeStudentClass(item.groupName) === normalizeStudentClass(selectedGroup)
    );

    const selectedAssessments = selectedType === "all" || selectedType === "assessment"
        ? filteredAssessments
        : [];

    const attendanceMap = new Map();
    const attendanceTotals = { Hadir: 0, Izin: 0, Sakit: 0, Alpa: 0 };

    if (selectedType === "all" || selectedType === "attendance") {
        selectedJournals.forEach(journal => {
            (Array.isArray(journal.attendance) ? journal.attendance : []).forEach(entry => {
                const statusRaw = String(entry.status || "").trim().toLowerCase();
                const status = ({
                    hadir: "Hadir",
                    izin: "Izin",
                    sakit: "Sakit",
                    alpa: "Alpa"
                })[statusRaw];

                if (!status) return;

                const key = String(entry.studentId || entry.name || "unknown");

                if (!attendanceMap.has(key)) {
                    const currentStudent = students.find(student =>
                        String(student.id) === String(entry.studentId)
                    );

                    attendanceMap.set(key, {
                        studentId: entry.studentId,
                        name: entry.name || currentStudent?.name || "-",
                        className: currentStudent?.className || entry.className || "-",
                        groupName: journal.groupName || entry.groupName || "-",
                        Hadir: 0,
                        Izin: 0,
                        Sakit: 0,
                        Alpa: 0
                    });
                }

                attendanceMap.get(key)[status]++;
                attendanceTotals[status]++;
            });
        });
    }

    const scoreRows = [];
    const studentScoreMap = new Map();

    selectedAssessments.forEach(item => {
        (Array.isArray(item.scores) ? item.scores : []).forEach(score => {
            const key = String(score.studentId || score.name || "unknown");
            const numericScore = Number(score.score);

            if (!Number.isFinite(numericScore) || numericScore < 0 || numericScore > 100) return;

            scoreRows.push({
                name: score.name || "-",
                className: score.className || "-",
                groupName: score.groupName || item.groupName || "-",
                component: item.component || "-",
                title: item.title || "-",
                date: item.date || "",
                score: numericScore,
                grade: assessmentGrade(numericScore)
            });

            if (!studentScoreMap.has(key)) {
                studentScoreMap.set(key, {
                    name: score.name || "-",
                    scores: []
                });
            }
            studentScoreMap.get(key).scores.push(numericScore);
        });
    });

    const averages = [...studentScoreMap.values()].map(item => {
        const average = item.scores.reduce((sum, value) => sum + value, 0) / item.scores.length;
        return {
            name: item.name,
            count: item.scores.length,
            average,
            grade: assessmentGrade(average)
        };
    }).sort((a, b) => a.name.localeCompare(b.name, "id"));

    const totalScores = scoreRows.map(item => item.score);
    const overallAverage = totalScores.length
        ? totalScores.reduce((sum, value) => sum + value, 0) / totalScores.length
        : null;

    return {
        selectedGroup,
        selectedType,
        journals: selectedJournals,
        attendanceMap,
        attendanceTotals,
        scoreRows,
        averages,
        overallAverage,
        attendanceCount: Object.values(attendanceTotals).reduce((sum, value) => sum + value, 0)
    };
}

function reportRenderJournal(data) {
    const body = document.getElementById("reportJournalBody");

    body.innerHTML = data.journals.length
        ? data.journals.map((item, index) => `
            <tr>
                <td>${index + 1}</td>
                <td>${reportEscape(journalFormatDate(item.date))}</td>
                <td>${reportEscape(item.groupName || "-")}</td>
                <td>${reportEscape(item.subject || "-")}</td>
                <td>${reportEscape([item.topic, item.material].filter(Boolean).join(" / ") || "-")}</td>
                <td>${reportEscape(item.activity || "-")}</td>
                <td>${reportEscape(item.reflection || "-")}</td>
            </tr>
        `).join("")
        : reportRenderEmpty(7, "Belum ada data jurnal pada periode dan filter ini.");
}

function reportRenderAttendance(data) {
    const summary = document.getElementById("reportAttendanceSummary");
    const body = document.getElementById("reportAttendanceBody");

    summary.innerHTML = Object.entries(data.attendanceTotals).map(([status, count]) => `
        <div class="report-attendance-chip">
            <span>${status}</span>
            <strong>${count}</strong>
        </div>
    `).join("");

    const rows = [...data.attendanceMap.values()].sort((a, b) =>
        a.name.localeCompare(b.name, "id")
    );

    body.innerHTML = rows.length
        ? rows.map((item, index) => {
            const total = item.Hadir + item.Izin + item.Sakit + item.Alpa;
            return `
                <tr>
                    <td>${index + 1}</td>
                    <td>${reportEscape(item.name)}</td>
                    <td>${reportEscape(item.className)}</td>
                    <td>${reportEscape(item.groupName)}</td>
                    <td>${item.Hadir}</td>
                    <td>${item.Izin}</td>
                    <td>${item.Sakit}</td>
                    <td>${item.Alpa}</td>
                    <td>${total}</td>
                </tr>
            `;
        }).join("")
        : reportRenderEmpty(9, "Belum ada catatan kehadiran pada periode dan filter ini.");
}

function reportRenderAssessments(data) {
    const body = document.getElementById("reportAssessmentBody");
    const averageBody = document.getElementById("reportStudentAverageBody");

    const rows = data.scoreRows.sort((a, b) =>
        a.name.localeCompare(b.name, "id") ||
        a.component.localeCompare(b.component, "id") ||
        a.date.localeCompare(b.date)
    );

    body.innerHTML = rows.length
        ? rows.map((item, index) => `
            <tr>
                <td>${index + 1}</td>
                <td>${reportEscape(item.name)}</td>
                <td>${reportEscape(item.className)}</td>
                <td>${reportEscape(item.groupName)}</td>
                <td>${reportEscape(item.component)}</td>
                <td>${reportEscape(item.title)}</td>
                <td>${reportFormatNumber(item.score)}</td>
                <td>${reportEscape(item.grade)}</td>
            </tr>
        `).join("")
        : reportRenderEmpty(8, "Belum ada data penilaian pada periode dan filter ini.");

    averageBody.innerHTML = data.averages.length
        ? data.averages.map((item, index) => `
            <tr>
                <td>${index + 1}</td>
                <td>${reportEscape(item.name)}</td>
                <td>${item.count}</td>
                <td>${reportFormatNumber(item.average)}</td>
                <td>${reportEscape(item.grade)}</td>
            </tr>
        `).join("")
        : reportRenderEmpty(5, "Belum ada rata-rata nilai yang dapat dihitung.");
}

function renderReportsPage() {
    const period = "Tahun Ajaran " + academicSettings.activeYear +
        " · Semester " + academicSettings.semester;

    reportRenderGroups(document.getElementById("reportGroupFilter")?.value || "*");

    document.getElementById("reportPeriodLabel").textContent = period;
    document.getElementById("reportDocumentPeriod").textContent = period;

    const data = reportBuildData();
    const selectedGroup = data.selectedGroup;

    document.getElementById("reportDocumentGroup").textContent =
        selectedGroup === "*" ? "Kelompok: Semua Kelompok" : "Kelompok: " + selectedGroup;

    const typeNames = {
        all: "Laporan Pembelajaran Seni",
        journal: "Laporan Jurnal Pembelajaran",
        attendance: "Laporan Kehadiran Siswa",
        assessment: "Laporan Hasil Penilaian"
    };

    document.getElementById("reportDocumentTitle").textContent = typeNames[data.selectedType];
    document.getElementById("reportGeneratedDate").textContent =
        "Tanggal cetak: " + new Date().toLocaleDateString("id-ID", {
            day: "numeric", month: "long", year: "numeric"
        });

    document.getElementById("reportJournalCount").textContent =
        data.selectedType === "attendance" || data.selectedType === "assessment"
            ? "-"
            : data.journals.length;

    document.getElementById("reportAttendanceCount").textContent =
        data.selectedType === "journal" || data.selectedType === "assessment"
            ? "-"
            : data.attendanceCount;

    document.getElementById("reportAssessmentCount").textContent =
        data.selectedType === "journal" || data.selectedType === "attendance"
            ? "-"
            : data.scoreRows.length;

    document.getElementById("reportAverageScore").textContent =
        data.selectedType === "journal" || data.selectedType === "attendance"
            ? "-"
            : data.overallAverage === null
                ? "-"
                : reportFormatNumber(data.overallAverage);

    document.getElementById("reportJournalSection").hidden =
        data.selectedType !== "all" && data.selectedType !== "journal";
    document.getElementById("reportAttendanceSection").hidden =
        data.selectedType !== "all" && data.selectedType !== "attendance";
    document.getElementById("reportAssessmentSection").hidden =
        data.selectedType !== "all" && data.selectedType !== "assessment";

    reportRenderJournal(data);
    reportRenderAttendance(data);
    reportRenderAssessments(data);
}

document.getElementById("reportGroupFilter")?.addEventListener("change", renderReportsPage);
document.getElementById("reportTypeFilter")?.addEventListener("change", renderReportsPage);

document.getElementById("printReportButton")?.addEventListener("click", () => {
    renderReportsPage();
    window.print();
});

// ==========================================
// AKHIR MODUL LAPORAN
// ==========================================

// ==========================================
// MODUL PENGATURAN ART TEACHER
// ==========================================

const APP_SETTINGS_KEY = "artTeacherAppSettings";

function loadAppSettings() {
    try {
        const saved = JSON.parse(localStorage.getItem(APP_SETTINGS_KEY) || "null");
        return {
            teacherName: saved?.teacherName || "",
            schoolName: saved?.schoolName || "",
            defaultSubject: saved?.defaultSubject || "Seni Tari",
            subjects: Array.isArray(saved?.subjects)
                ? saved.subjects
                : ["Seni Tari", "Seni Musik"],
            grades: {
                A: Number(saved?.grades?.A ?? 90),
                B: Number(saved?.grades?.B ?? 80),
                C: Number(saved?.grades?.C ?? 70)
            }
        };
    } catch (error) {
        return {
            teacherName: "",
            schoolName: "",
            defaultSubject: "Seni Tari",
            subjects: ["Seni Tari", "Seni Musik"],
            grades: { A: 90, B: 80, C: 70 }
        };
    }
}

let appSettings = loadAppSettings();

function saveAppSettings() {
    localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(appSettings));
}

function settingsUpdateStorageInfo() {
    const keys = Object.keys(localStorage).filter(key => key.startsWith("artTeacher"));
    let totalBytes = 0;

    keys.forEach(key => {
        totalBytes += key.length + (localStorage.getItem(key) || "").length;
    });

    const count = document.getElementById("settingsStorageCount");
    const size = document.getElementById("settingsStorageSize");

    if (count) count.textContent = keys.length + " kelompok data";
    if (size) {
        size.textContent = totalBytes >= 1024 * 1024
            ? (totalBytes / (1024 * 1024)).toFixed(2) + " MB"
            : (totalBytes / 1024).toFixed(1) + " KB";
    }
}

function renderSettingsPage() {
    const teacher = document.getElementById("settingsTeacherName");
    const school = document.getElementById("settingsSchoolName");
    const subject = document.getElementById("settingsDefaultSubject");
    const subjects = document.getElementById("settingsSubjectList");

    if (teacher) teacher.value = appSettings.teacherName;
    if (school) school.value = appSettings.schoolName;
    if (subject) subject.value = appSettings.defaultSubject;
    if (subjects) subjects.value = appSettings.subjects.join(", ");

    document.getElementById("settingsGradeA").value = appSettings.grades.A;
    document.getElementById("settingsGradeB").value = appSettings.grades.B;
    document.getElementById("settingsGradeC").value = appSettings.grades.C;

    settingsUpdateStorageInfo();
}

document.getElementById("saveProfileSettings")?.addEventListener("click", () => {
    appSettings.teacherName = document.getElementById("settingsTeacherName").value.trim();
    appSettings.schoolName = document.getElementById("settingsSchoolName").value.trim();
    appSettings.defaultSubject = document.getElementById("settingsDefaultSubject").value;

    try {
        saveAppSettings();
        alert("Profil guru berhasil disimpan.");
    } catch (error) {
        alert("Profil gagal disimpan: " + error.message);
    }
});

document.getElementById("saveSubjectSettings")?.addEventListener("click", () => {
    const values = document.getElementById("settingsSubjectList").value
        .split(",")
        .map(value => value.trim())
        .filter(Boolean);

    const unique = [...new Set(values)];

    if (!unique.length) {
        alert("Masukkan minimal satu mata pelajaran.");
        return;
    }

    appSettings.subjects = unique;
    try {
        saveAppSettings();
        alert("Preferensi mata pelajaran berhasil disimpan.");
    } catch (error) {
        alert("Preferensi gagal disimpan: " + error.message);
    }
});

document.getElementById("saveGradeSettings")?.addEventListener("click", () => {
    const a = Number(document.getElementById("settingsGradeA").value);
    const b = Number(document.getElementById("settingsGradeB").value);
    const c = Number(document.getElementById("settingsGradeC").value);

    if (![a, b, c].every(Number.isInteger) ||
        a < 1 || a > 100 ||
        b < 1 || b >= a ||
        c < 0 || c >= b) {
        alert("Batas predikat harus berurutan: A lebih tinggi dari B, dan B lebih tinggi dari C. Semua nilai harus berada pada rentang 0–100.");
        return;
    }

    appSettings.grades = { A: a, B: b, C: c };

    try {
        saveAppSettings();
        alert("Konfigurasi predikat berhasil disimpan dan digunakan oleh modul Penilaian.");
    } catch (error) {
        alert("Konfigurasi gagal disimpan: " + error.message);
    }
});

// Cadangan seluruh localStorage milik ART TEACHER.
document.getElementById("exportSettingsBackup")?.addEventListener("click", () => {
    const storage = {};

    Object.keys(localStorage)
        .filter(key => key.startsWith("artTeacher"))
        .sort()
        .forEach(key => {
            storage[key] = localStorage.getItem(key);
        });

    const backup = {
        app: "ART TEACHER",
        schemaVersion: 1,
        createdAt: new Date().toISOString(),
        storage
    };

    const blob = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ART-TEACHER-backup-" +
        new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    document.getElementById("settingsBackupStatus").textContent =
        "Cadangan berhasil dibuat: " + Object.keys(storage).length + " kelompok data.";
    settingsUpdateStorageInfo();
});

// Pemulihan dengan validasi dan rollback bila penulisan gagal.
document.getElementById("restoreSettingsBackup")?.addEventListener("click", async () => {
    const fileInput = document.getElementById("restoreSettingsFile");
    const status = document.getElementById("settingsRestoreStatus");
    const file = fileInput.files?.[0];

    if (!file) {
        alert("Pilih berkas cadangan JSON terlebih dahulu.");
        return;
    }

    try {
        const backup = JSON.parse(await file.text());

        if (
            backup?.app !== "ART TEACHER" ||
            backup?.schemaVersion !== 1 ||
            !backup.storage ||
            typeof backup.storage !== "object" ||
            Array.isArray(backup.storage)
        ) {
            throw new Error("Format atau versi cadangan tidak dikenali.");
        }

        const entries = Object.entries(backup.storage);

        if (!entries.length) {
            throw new Error("Cadangan tidak berisi data.");
        }

        for (const [key, value] of entries) {
            if (!key.startsWith("artTeacher") || typeof value !== "string") {
                throw new Error("Cadangan berisi data yang tidak valid.");
            }
        }

        const confirmed = confirm(
            "Cadangan berisi " + entries.length +
            " kelompok data. Semua data ART TEACHER saat ini akan digantikan. " +
            "Pastikan Anda sudah mengunduh cadangan terbaru. Lanjutkan?"
        );

        if (!confirmed) return;

        const previous = {};
        Object.keys(localStorage)
            .filter(key => key.startsWith("artTeacher"))
            .forEach(key => {
                previous[key] = localStorage.getItem(key);
            });

        try {
            Object.keys(previous).forEach(key => {
                if (!Object.prototype.hasOwnProperty.call(backup.storage, key)) {
                    localStorage.removeItem(key);
                }
            });

            entries.forEach(([key, value]) => {
                localStorage.setItem(key, value);
            });
        } catch (writeError) {
            Object.keys(localStorage)
                .filter(key => key.startsWith("artTeacher"))
                .forEach(key => localStorage.removeItem(key));

            Object.entries(previous).forEach(([key, value]) => {
                localStorage.setItem(key, value);
            });

            throw writeError;
        }

        status.textContent = "Pemulihan berhasil. Muat ulang aplikasi untuk memperbarui seluruh tampilan.";
        settingsUpdateStorageInfo();
        alert("Data berhasil dipulihkan. Aplikasi akan dimuat ulang.");
        window.location.reload();
    } catch (error) {
        status.textContent = "Pemulihan gagal: " + error.message;
        alert("Pemulihan gagal. Data saat ini tidak sengaja ditimpa. " + error.message);
    }
});

document.getElementById("refreshSettingsStorage")?.addEventListener(
    "click",
    settingsUpdateStorageInfo
);

// ==========================================
// AKHIR MODUL PENGATURAN
// ==========================================
