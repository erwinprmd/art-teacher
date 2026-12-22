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
        "Kalender & Jadwal": "calendarPage"
    };

    Object.entries(pages).forEach(([name, id]) => {
        document.getElementById(id).classList.toggle("is-active", page === name);
    });

    document.querySelectorAll(".nav-link").forEach((item) => {
        item.classList.toggle("active", item.dataset.page === page);
    });

    breadcrumbPage.textContent = page;
    document.title = page + " | ART TEACHER";
    closeSidebar();

    if (page === "Pengaturan Akademik") renderAcademicSettings();
    if (page === "Kalender & Jadwal") renderCalendarPage();
}

document.querySelectorAll("[data-page]").forEach((link) => {
    link.addEventListener("click", (event) => {
        event.preventDefault();
        const page = link.dataset.page;

        if (["Dashboard", "Pengaturan Akademik", "Kalender & Jadwal"].includes(page)) {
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
