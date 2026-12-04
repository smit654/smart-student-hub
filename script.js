
// ==========================================
// SMART STUDENT HUB
// Single Page Application
// ==========================================

// 1. MAIN SETTINGS

const main = document.querySelector(".main-content");

if (!main) {
    throw new Error("Main content section not found.");
}

const originalHome = main.innerHTML;

let notes = JSON.parse(localStorage.getItem("ssh_notes") || "[]");
let tasks = JSON.parse(localStorage.getItem("ssh_tasks") || "[]");
let timetable = JSON.parse(localStorage.getItem("ssh_timetable") || "[]");

let currentPage = "Home";
let editingNoteId = null;

function saveData() {
    localStorage.setItem("ssh_notes", JSON.stringify(notes));
    localStorage.setItem("ssh_tasks", JSON.stringify(tasks));
    localStorage.setItem("ssh_timetable", JSON.stringify(timetable));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function makeId() {
    return Date.now().toString() + Math.random().toString(36).slice(2);
}

function pageHeader(title) {
    return `
        <div class="topbar">
            <div>
                <p class="small-text">SMART STUDENT HUB</p>
                <h2>${title}</h2>
            </div>
            <button data-action="home">← Home</button>
        </div>
    `;
}

// ==========================================
// 2. NAVIGATION
// ==========================================

function showPage(page) {
    currentPage = page;

    if (page === "Home") {
        main.innerHTML = originalHome;
        updateDashboard();
        return;
    }

    if (page === "My Notes") renderNotes();
    if (page === "Timetable") renderTimetable();
    if (page === "Tasks") renderTasks();
    if (page === "AI Assistant") renderAI();
    if (page === "Quiz") renderQuiz();
    if (page === "Progress") renderProgress();
}

document.addEventListener("click", function(event) {

    const link = event.target.closest("a");

    if (link) {
        const text = link.textContent.trim().replace(/\s+/g, " ");

        const pages = {
            "⌂ Home": "Home",
            "Home": "Home",
            "▤ My Notes": "My Notes",
            "My Notes": "My Notes",
            "Open Notes →": "My Notes",
            "▦ Timetable": "Timetable",
            "Timetable": "Timetable",
            "View Schedule →": "Timetable",
            "✎ AI Assistant": "AI Assistant",
            "AI Assistant": "AI Assistant",
            "Ask AI →": "AI Assistant",
            "☑ Quiz": "Quiz",
            "Quiz": "Quiz",
            "Start Quiz →": "Quiz",
            "◷ Progress": "Progress",
            "Progress": "Progress"
        };

        if (pages[text]) {
            event.preventDefault();
            showPage(pages[text]);
            return;
        }
    }

    const actionButton = event.target.closest("[data-action]");

    if (!actionButton) return;

    const action = actionButton.dataset.action;

    if (action === "home") showPage("Home");
    if (action === "notes") showPage("My Notes");
    if (action === "timetable") showPage("Timetable");
    if (action === "ai") showPage("AI Assistant");
    if (action === "quiz") showPage("Quiz");
    if (action === "progress") showPage("Progress");
    if (action === "tasks") showPage("Tasks");

    if (action === "edit-note") editNote(actionButton.dataset.id);
    if (action === "delete-note") deleteNote(actionButton.dataset.id);
    if (action === "delete-class") deleteClass(actionButton.dataset.id);
    if (action === "delete-task") deleteTask(actionButton.dataset.id);
    if (action === "start-quiz") startQuiz();
    if (action === "restart-quiz") renderQuiz();
});

// Start Studying button
// STUDY STREAK SYSTEM

function showStreak() {
    const streak = Number(localStorage.getItem("studyStreak")) || 0;
    const el = document.getElementById("studyStreak");
    if (el) el.textContent = streak + " Days";
}

function recordStudyStreak() {
    const today = new Date().toLocaleDateString('en-CA');

    let lastDate = localStorage.getItem("lastStudyDate");
    let streak = Number(localStorage.getItem("studyStreak")) || 0;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const yesterdayDate = yesterday.toLocaleDateString('en-CA');

    if (lastDate === today) {
        // Already studied today
    } else if (lastDate === yesterdayDate) {
        streak++;
    } else {
        streak = 1;
    }

    localStorage.setItem("studyStreak", streak);
    localStorage.setItem("lastStudyDate", today);

    const streakElement = document.getElementById("studyStreak");

    if (streakElement) {
        streakElement.textContent = streak + " Days";
    }
}
document.addEventListener("click", function(event) {
    if (event.target.closest(".welcome button")) {
        recordStudyStreak();
        showPage("My Notes");
    }
});
   

// ==========================================
// 3. NOTES SYSTEM
// ==========================================

function renderNotes() {

    editingNoteId = null;

    main.innerHTML = `
        ${pageHeader("My Notes 📚")}

        <section class="panel notes-panel">
            <h2>Create a New Note</h2>
            <p>Save and organize your study material.</p>

            <form id="note-form">

                <label>Note Title</label>
                <input id="note-title" type="text"
                    placeholder="Enter note title" required>

                <label>Subject</label>
                <select id="note-subject" required>
                    <option value="">Choose subject</option>
                    <option>Mathematics</option>
                    <option>Physics</option>
                    <option>Chemistry</option>
                    <option>Computer Science</option>
                    <option>Other</option>
                </select>

                <label>Your Notes</label>
                <textarea id="note-content" rows="6"
                    placeholder="Write your notes here..."
                    required></textarea>

                <button type="submit" id="note-save">
                    Save Note
                </button>

                <button type="button" data-action="cancel-edit"
                    id="note-cancel" hidden>
                    Cancel Edit
                </button>

            </form>
        </section>

        <section class="notes-list-section">
            <h2>Saved Notes (${notes.length})</h2>
            <div id="notes-list"></div>
        </section>
    `;

    document.getElementById("note-form").addEventListener("submit", function(event) {
        event.preventDefault();

        const title = document.getElementById("note-title").value.trim();
        const subject = document.getElementById("note-subject").value;
        const content = document.getElementById("note-content").value.trim();

        if (!title || !subject || !content) return;

        if (editingNoteId) {
            const note = notes.find(n => n.id === editingNoteId);

            if (note) {
                note.title = title;
                note.subject = subject;
                note.content = content;
            }
        } else {
            notes.unshift({
                id: makeId(),
                title,
                subject,
                content
            });
        }

        saveData();
        renderNotes();
    });

    displayNotes();
}

function displayNotes() {

    const list = document.getElementById("notes-list");

    if (!list) return;

    if (!notes.length) {
        list.innerHTML = `<p class="empty-notes">No notes yet. Add your first note!</p>`;
        return;
    }

    list.innerHTML = notes.map(note => `
        <div class="note-card">
            <h3>${escapeHTML(note.title)}</h3>
            <span class="note-subject">${escapeHTML(note.subject)}</span>
            <p>${escapeHTML(note.content)}</p>

            <div class="note-actions">
                <button class="edit-button"
                    data-action="edit-note"
                    data-id="${escapeHTML(note.id)}">Edit</button>

                <button class="delete-button"
                    data-action="delete-note"
                    data-id="${escapeHTML(note.id)}">Delete</button>
            </div>
        </div>
    `).join("");
}

function editNote(id) {

    const note = notes.find(n => n.id === id);
    if (!note) return;

    editingNoteId = id;

    document.getElementById("note-title").value = note.title;
    document.getElementById("note-subject").value = note.subject;
    document.getElementById("note-content").value = note.content;

    document.getElementById("note-save").textContent = "Update Note";
    document.getElementById("note-cancel").hidden = false;

    document.getElementById("note-title").focus();
}

function deleteNote(id) {

    if (!confirm("Do you want to delete this note?")) return;

    notes = notes.filter(n => n.id !== id);

    saveData();
    renderNotes();
}

// Cancel note editing
document.addEventListener("click", function(event) {
    if (event.target.dataset.action === "cancel-edit") {
        renderNotes();
    }
});

// ==========================================
// 4. TIMETABLE
// ==========================================

function renderTimetable() {

    main.innerHTML = `
        ${pageHeader("My Timetable 📅")}

        <section class="panel notes-panel">
            <h2>Add Class</h2>

            <form id="class-form">

                <label>Class Name</label>
                <input id="class-name" placeholder="Example: Mathematics" required>

                <label>Day</label>
                <select id="class-day" required>
                    <option value="">Select day</option>
                    <option>Monday</option>
                    <option>Tuesday</option>
                    <option>Wednesday</option>
                    <option>Thursday</option>
                    <option>Friday</option>
                    <option>Saturday</option>
                    <option>Sunday</option>
                </select>

                <label>Start Time</label>
                <input id="class-time" type="time" required>

                <button type="submit">Add to Timetable</button>
            </form>
        </section>

        <section class="notes-list-section">
            <h2>Weekly Schedule</h2>
            <div id="schedule-list"></div>
        </section>
    `;

    document.getElementById("class-form").addEventListener("submit", function(event) {
        event.preventDefault();

        timetable.push({
            id: makeId(),
            name: document.getElementById("class-name").value.trim(),
            day: document.getElementById("class-day").value,
            time: document.getElementById("class-time").value
        });

        saveData();
        renderTimetable();
    });

    displayTimetable();
}

function displayTimetable() {

    const list = document.getElementById("schedule-list");

    if (!timetable.length) {
        list.innerHTML = "<p>No classes added yet.</p>";
        return;
    }

    const days = ["Monday", "Tuesday", "Wednesday", "Thursday",
                  "Friday", "Saturday", "Sunday"];

    list.innerHTML = days.map(day => {

        const classes = timetable
            .filter(item => item.day === day)
            .sort((a, b) => a.time.localeCompare(b.time));

        if (!classes.length) return "";

        return `
            <div class="panel" style="margin-bottom:12px">
                <h3>${day}</h3>
                ${classes.map(item => `
                    <div class="task">
                        <strong>${escapeHTML(item.time)}</strong>
                        — ${escapeHTML(item.name)}
                        <button data-action="delete-class"
                            data-id="${escapeHTML(item.id)}">Delete</button>
                    </div>
                `).join("")}
            </div>
        `;
    }).join("");
}

function deleteClass(id) {
    timetable = timetable.filter(item => item.id !== id);
    saveData();
    renderTimetable();
}

// ==========================================
// 5. TASK MANAGER
// ==========================================

function renderTasks() {

    main.innerHTML = `
        ${pageHeader("Today's Tasks ☑")}

        <section class="panel notes-panel">
            <h2>Add a Study Task</h2>

            <form id="task-form">
                <label>Task Name</label>
                <input id="task-name" placeholder="Example: Revise Chemistry" required>
                <button type="submit">Add Task</button>
            </form>
        </section>

        <section class="panel">
            <h2>My Tasks</h2>
            <div id="task-list"></div>
        </section>
    `;

    document.getElementById("task-form").addEventListener("submit", function(event) {
        event.preventDefault();

        tasks.push({
            id: makeId(),
            name: document.getElementById("task-name").value.trim(),
            completed: false
        });

        saveData();
        renderTasks();
    });

    displayTasks();
}

function displayTasks() {

    const list = document.getElementById("task-list");

    if (!tasks.length) {
        list.innerHTML = "<p>No tasks added yet.</p>";
        return;
    }

    list.innerHTML = tasks.map(task => `
        <div class="task">
            <label>
                <input type="checkbox"
                    data-task="${escapeHTML(task.id)}"
                    ${task.completed ? "checked" : ""}>
                <span class="${task.completed ? "completed" : ""}">
                    ${escapeHTML(task.name)}
                </span>
            </label>

            <button data-action="delete-task"
                data-id="${escapeHTML(task.id)}">Delete</button>
        </div>
    `).join("");
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveData();
    renderTasks();
}

document.addEventListener("change", function(event) {

    const id = event.target.dataset.task;

    if (!id) return;

    const task = tasks.find(item => item.id === id);

    if (task) {
        task.completed = event.target.checked;
        saveData();

        if (currentPage === "Tasks") {
            displayTasks();
        } else {
            updateDashboard();
        }
    }
});

// ==========================================
// 6. AI ASSISTANT
// =========================================


// ======================================
// 6. AI ASSISTANT - CHAT WORKSPACE
// ======================================

// Production and localhost:3000 use the same origin; only the VS Code
// Live Server dev setup (port 5500) talks to the backend cross-origin.
const AI_ENDPOINT =
    /^(localhost|127\.0\.0\.1)$/.test(location.hostname) &&
    location.port === "5500"
        ? "http://localhost:3000/api/ai-chat"
        : "/api/ai-chat";
const AI_MAX_FILES = 5;
const AI_MAX_SIZE = 10 * 1024 * 1024;
const AI_MAX_QUESTION = 2000;

function aiField(id) {
    return document.getElementById(id);
}

function aiInline(text) {
    return text
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/__([^_]+)__/g, "<strong>$1</strong>");
}

// Minimal, safe Markdown -> HTML for AI answers.
// The text is escaped first, so nothing from the model can inject markup.
function aiFormat(raw) {

    const lines = escapeHTML(String(raw || ""))
        .replace(/\t/g, "    ")
        .split(/\r?\n/);

    let html = "";
    let list = null;
    let inCode = false;
    let code = [];
    let paragraph = [];

    function closeParagraph() {
        if (paragraph.length) {
            html += "<p>" + aiInline(paragraph.join(" ")) + "</p>";
            paragraph = [];
        }
    }

    function closeList() {
        if (list) {
            html += "</" + list + ">";
            list = null;
        }
    }

    function closeBlocks() {
        closeParagraph();
        closeList();
    }

    lines.forEach(function (line) {

        const text = line.trim();

        if (text.startsWith("```")) {
            if (inCode) {
                html += "<pre><code>" + code.join("\n") + "</code></pre>";
                code = [];
                inCode = false;
            } else {
                closeBlocks();
                inCode = true;
            }
            return;
        }

        if (inCode) {
            code.push(line);
            return;
        }

        if (!text) {
            closeBlocks();
            return;
        }

        const heading = text.match(/^#{1,6}\s+(.*)$/);
        if (heading) {
            closeBlocks();
            html += "<h4>" + aiInline(heading[1]) + "</h4>";
            return;
        }

        const bullet = text.match(/^[-*•]\s+(.*)$/);
        if (bullet) {
            closeParagraph();
            if (list !== "ul") {
                closeList();
                html += "<ul>";
                list = "ul";
            }
            html += "<li>" + aiInline(bullet[1]) + "</li>";
            return;
        }

        const numbered = text.match(/^\d+[.)]\s+(.*)$/);
        if (numbered) {
            closeParagraph();
            if (list !== "ol") {
                closeList();
                html += "<ol>";
                list = "ol";
            }
            html += "<li>" + aiInline(numbered[1]) + "</li>";
            return;
        }

        closeList();
        paragraph.push(text);
    });

    if (inCode && code.length) {
        html += "<pre><code>" + code.join("\n") + "</code></pre>";
    }

    closeBlocks();

    return html || "<p></p>";
}

function renderAI() {

    const template = document.getElementById("ai-page-template");

    if (!template || !main) {
        console.error("AI template or main container not found.");
        return;
    }

    main.replaceChildren(template.content.cloneNode(true));

    const els = {
        files: aiField("ai-files"),
        fileList: aiField("ai-file-list"),
        fileCount: aiField("ai-file-count"),
        dropzone: aiField("ai-dropzone"),
        styleGroup: aiField("ai-style-group"),
        styleInput: aiField("ai-style"),
        form: aiField("ai-form"),
        question: aiField("ai-question"),
        send: aiField("ai-explain-button"),
        messages: aiField("ai-messages"),
        empty: aiField("ai-empty"),
        scroll: aiField("ai-chat-scroll"),
        status: aiField("ai-status"),
        reset: aiField("ai-reset-button"),
        suggestions: aiField("ai-suggestions")
    };

    if (!els.files || !els.form || !els.question ||
        !els.messages || !els.send || !els.status) {
        console.error("An AI Assistant element is missing.");
        return;
    }

    // -------------------------------------------------
    // State
    // -------------------------------------------------

    let selectedFiles = [];
    let history = [];
    let busy = false;

    // -------------------------------------------------
    // Small helpers
    // -------------------------------------------------

    function setStatus(text, tone) {
        els.status.textContent = text || "";

        if (tone) {
            els.status.dataset.tone = tone;
        } else {
            delete els.status.dataset.tone;
        }
    }

    function scrollDown() {
        els.scroll.scrollTop = els.scroll.scrollHeight;
    }

    function autoGrow() {
        els.question.style.height = "auto";
        els.question.style.height =
            Math.min(els.question.scrollHeight, 160) + "px";
    }

    function sameFile(a, b) {
        return a.name === b.name &&
            a.size === b.size &&
            a.lastModified === b.lastModified;
    }

    // -------------------------------------------------
    // Attached files
    // -------------------------------------------------

    function displayFiles() {

        els.fileCount.textContent =
            selectedFiles.length + " / " + AI_MAX_FILES;

        els.fileList.replaceChildren();

        selectedFiles.forEach(function (file) {

            const chip = document.createElement("div");
            chip.className = "ai-file-chip";

            const icon = document.createElement("span");
            icon.className = "ai-file-icon";
            icon.textContent = "📄";

            const meta = document.createElement("div");
            meta.className = "ai-file-meta";

            const name = document.createElement("strong");
            name.textContent = file.name;

            const size = document.createElement("small");
            size.textContent =
                (file.size / (1024 * 1024)).toFixed(2) + " MB · PDF";

            meta.append(name, size);

            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "ai-file-remove";
            remove.setAttribute("aria-label", "Remove " + file.name);
            remove.textContent = "✕";

            remove.addEventListener("click", function () {
                selectedFiles = selectedFiles.filter(function (item) {
                    return !sameFile(item, file);
                });
                displayFiles();
                setStatus("Removed " + file.name + ".", "");
            });

            chip.append(icon, meta, remove);
            els.fileList.appendChild(chip);
        });
    }

    function addFiles(fileList) {

        const incoming = Array.from(fileList || []);
        let added = 0;

        incoming.forEach(function (file) {

            const isPDF = file.type === "application/pdf" ||
                file.name.toLowerCase().endsWith(".pdf");

            if (!isPDF) {
                setStatus(
                    "Only PDF files can be read right now — " +
                    file.name + " was skipped.",
                    "warn"
                );
                return;
            }

            if (file.size > AI_MAX_SIZE) {
                setStatus(
                    file.name + " is larger than 10 MB and was skipped.",
                    "warn"
                );
                return;
            }

            if (selectedFiles.some(function (item) {
                return sameFile(item, file);
            })) {
                return;
            }

            if (selectedFiles.length >= AI_MAX_FILES) {
                setStatus(
                    "You can attach up to " + AI_MAX_FILES + " PDF files.",
                    "warn"
                );
                return;
            }

            selectedFiles.push(file);
            added++;
        });

        displayFiles();

        if (added) {
            setStatus(
                added + (added === 1 ? " file ready." : " files ready."),
                ""
            );
        }
    }

    // -------------------------------------------------
    // Messages
    // -------------------------------------------------

    function addMessage(role, html) {

        els.empty.hidden = true;

        const row = document.createElement("article");
        row.className = "ai-msg ai-msg-" + role;

        if (role === "ai") {
            const avatar = document.createElement("div");
            avatar.className = "ai-avatar";
            avatar.textContent = "🤖";
            row.appendChild(avatar);
        }

        const bubble = document.createElement("div");
        bubble.className = "ai-bubble";

        if (html) {
            bubble.innerHTML = html;
        }

        row.appendChild(bubble);
        els.messages.appendChild(row);
        scrollDown();

        return { row, bubble };
    }

    function addUserMessage(text) {
        const message = addMessage("user");
        const paragraph = document.createElement("p");
        paragraph.textContent = text;
        message.bubble.appendChild(paragraph);
    }

    function addThinking() {
        const message = addMessage("ai");
        message.row.classList.add("ai-msg-pending");

        message.bubble.innerHTML =
            '<div class="ai-thinking">' +
            '<span class="ai-dots"><span></span><span></span><span></span></span>' +
            "Reading your material…</div>";

        return message.row;
    }

    function addAnswer(text) {

        const message = addMessage("ai");
        message.bubble.innerHTML = aiFormat(text);

        const foot = document.createElement("div");
        foot.className = "ai-msg-foot";

        const copy = document.createElement("button");
        copy.type = "button";
        copy.className = "ai-copy";
        copy.textContent = "📋 Copy answer";

        copy.addEventListener("click", async function () {
            try {
                await navigator.clipboard.writeText(text);
                copy.textContent = "✓ Copied";
                setTimeout(function () {
                    copy.textContent = "📋 Copy answer";
                }, 2000);
            } catch (error) {
                console.error("Copy error:", error);
                setStatus(
                    "Your browser blocked clipboard access. Select the answer and copy it manually.",
                    "warn"
                );
            }
        });

        foot.appendChild(copy);
        message.bubble.appendChild(foot);
    }

    function addError(text) {
        const message = addMessage("ai");
        message.row.classList.add("ai-msg-error");
        message.bubble.textContent = text;
    }

    // -------------------------------------------------
    // File input + drag and drop
    // -------------------------------------------------

    els.files.addEventListener("change", function () {
        addFiles(els.files.files);
        els.files.value = "";
    });

    ["dragenter", "dragover"].forEach(function (type) {
        els.dropzone.addEventListener(type, function (event) {
            event.preventDefault();
            els.dropzone.classList.add("is-drag");
        });
    });

    ["dragleave", "drop"].forEach(function (type) {
        els.dropzone.addEventListener(type, function (event) {
            event.preventDefault();
            els.dropzone.classList.remove("is-drag");
        });
    });

    els.dropzone.addEventListener("drop", function (event) {
        if (event.dataTransfer) addFiles(event.dataTransfer.files);
    });

    // -------------------------------------------------
    // Explanation style
    // -------------------------------------------------

    els.styleGroup.addEventListener("click", function (event) {

        const button = event.target.closest(".ai-style");
        if (!button) return;

        els.styleGroup.querySelectorAll(".ai-style").forEach(function (item) {
            item.classList.toggle("is-active", item === button);
        });

        els.styleInput.value = button.dataset.style;
    });

    // -------------------------------------------------
    // Suggestions
    // -------------------------------------------------

    if (els.suggestions) {
        els.suggestions.addEventListener("click", function (event) {

            const button = event.target.closest(".ai-suggestion");
            if (!button) return;

            els.question.value = button.dataset.suggestion || "";
            autoGrow();
            els.question.focus();
        });
    }

    // -------------------------------------------------
    // Composer
    // -------------------------------------------------

    els.question.addEventListener("input", autoGrow);

    els.question.addEventListener("keydown", function (event) {
        if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
            event.preventDefault();
            els.form.requestSubmit();
        }
    });

    els.reset.addEventListener("click", function () {

        if (busy) return;

        history = [];
        selectedFiles = [];

        displayFiles();
        els.messages.replaceChildren();
        els.empty.hidden = false;

        els.question.value = "";
        autoGrow();

        setStatus("Started a new chat.", "");
        els.question.focus();
    });

    // -------------------------------------------------
    // Send
    // -------------------------------------------------

    els.form.addEventListener("submit", async function (event) {

        event.preventDefault();
        if (busy) return;

        const question = els.question.value.trim();

        if (!question && selectedFiles.length === 0) {
            setStatus("Type a question or attach a PDF first.", "warn");
            els.question.focus();
            return;
        }

        if (question.length > AI_MAX_QUESTION) {
            setStatus(
                "Please shorten your question to " +
                AI_MAX_QUESTION + " characters or fewer.",
                "warn"
            );
            return;
        }

        busy = true;
        els.send.disabled = true;
        els.question.disabled = true;

        setStatus(
            selectedFiles.length
                ? "Reading " + selectedFiles.length + " PDF(s) and thinking…"
                : "Thinking…",
            ""
        );

        const asked = question || "Please explain the attached study material.";

        addUserMessage(asked);
        els.question.value = "";
        autoGrow();

        const thinking = addThinking();
        scrollDown();

        const formData = new FormData();

        formData.append("question", question);
        formData.append("style", els.styleInput.value);
        formData.append("history", JSON.stringify(history));

        selectedFiles.forEach(function (file) {
            formData.append("files", file);
        });

        try {

            const response = await fetch(AI_ENDPOINT, {
                method: "POST",
                body: formData
            });

            let data = null;

            try {
                data = await response.json();
            } catch (error) {
                data = null;
            }

            if (!response.ok || !data || !data.success) {
                throw new Error(
                    (data && (data.error || data.message)) ||
                    "The AI server returned an error (" + response.status + ")."
                );
            }

            thinking.remove();
            addAnswer(data.answer);

            history.push({ role: "user", content: asked });
            history.push({ role: "assistant", content: data.answer });

            const details = [];

            if (data.filesProcessed) {
                details.push(
                    data.filesProcessed +
                    (data.filesProcessed === 1 ? " PDF read" : " PDFs read")
                );
            }

            details.push(data.model || "AI");

            setStatus("Answer ready · " + details.join(" · "), "");

        } catch (error) {

            console.error("AI Assistant Error:", error);

            thinking.remove();

            const offline = error instanceof TypeError;

            addError(
                offline
                    ? "I could not reach the AI server. Run \"node server.js\" in the " +
                      "project folder, then open http://localhost:3000 and send your " +
                      "question again."
                    : error.message
            );

            setStatus(
                offline
                    ? "Backend offline — run node server.js and try again."
                    : "The request failed. Please try again.",
                "error"
            );

        } finally {

            busy = false;
            els.send.disabled = false;
            els.question.disabled = false;

            els.question.focus();
            scrollDown();
        }
    });

    displayFiles();
    autoGrow();
}

// ======================================
// END AI ASSISTANT
// ======================================

// ==========================================
// 7. QUIZ
// ==========================================

const quizQuestions = [
    {
        question: "What does HTML stand for?",
        options: [
            "Hyper Text Markup Language",
            "High Text Machine Language",
            "Hyper Transfer Main Language"
        ],
        answer: 0
    },
    {
        question: "Which language is used to style a website?",
        options: ["JavaScript", "CSS", "HTML"],
        answer: 1
    },
    {
        question: "Which language adds interactivity to a website?",
        options: ["CSS", "HTML", "JavaScript"],
        answer: 2
    }
];

let questionIndex = 0;
let score = 0;

function renderQuiz() {

    main.innerHTML = `
        ${pageHeader("Quiz Practice 🧠")}

        <section class="panel notes-panel quiz-setup">

            <h2>AI Practice Exam</h2>
            <p>Upload your study material and let AI create a practice exam.</p>

            <!-- FILE UPLOAD -->
            <div class="quiz-upload-box">
                <label for="quiz-files">
                    <span class="upload-icon">📚</span>
                    <strong>Upload PDF or Photos</strong>
                    <small>Choose your textbook pages or study notes</small>
                </label>

                <input
                    type="file"
                    id="quiz-files"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    multiple
                >

                <div id="quiz-file-list">
                    No files selected
                </div>
            </div>

            <!-- DIFFICULTY -->
            <label for="quiz-difficulty">Choose Difficulty</label>

            <select id="quiz-difficulty">
                <option value="easy">Easy - Basic Questions</option>
                <option value="medium" selected>Medium - Understanding</option>
                <option value="hard">Hard - Advanced Questions</option>
            </select>

            <!-- QUESTION COUNT -->
            <label for="quiz-count">Number of MCQs</label>

            <select id="quiz-count">
                <option value="5">5 Questions</option>
                <option value="10" selected>10 Questions</option>
                <option value="15">15 Questions</option>
                <option value="20">20 Questions</option>
            </select>

            <!-- QUESTION TYPES -->
            <h3>Question Types</h3>

            <label class="quiz-check">
                <input type="checkbox" id="include-mcq" checked>
                Multiple Choice Questions (4 options)
            </label>

            <label class="quiz-check">
                <input type="checkbox" id="include-written" checked>
                Written Questions (2–3 Marks)
            </label>

            <button id="generate-quiz" class="primary-btn">
                Generate AI Practice Quiz ✨
            </button>

            <p id="quiz-status">
                Upload your study material to get started.
            </p>

        </section>

        <!-- GENERATED QUIZ AREA -->
        <div id="quiz-area"></div>
    `;
}


function startQuiz() {
    questionIndex = 0;
    score = 0;
    showQuestion();
}

function showQuestion() {

    const area = document.getElementById("quiz-area");

    if (questionIndex >= quizQuestions.length) {

        area.innerHTML = `
            <section class="panel">
                <h2>Quiz Completed! 🎉</h2>
                <h3>Your Score: ${score}/${quizQuestions.length}</h3>
                <button data-action="restart-quiz">Try Again</button>
            </section>
        `;

        return;
    }

    const q = quizQuestions[questionIndex];

    area.innerHTML = `
        <section class="panel notes-panel">
            <p>Question ${questionIndex + 1} of ${quizQuestions.length}</p>
            <h2>${escapeHTML(q.question)}</h2>

            ${q.options.map((option, index) => `
                <button class="quiz-option"
                    data-answer="${index}">
                    ${escapeHTML(option)}
                </button>
            `).join("")}
        </section>
    `;
}

document.addEventListener("click", function(event) {

    if (!event.target.matches("[data-answer]")) return;

    const selected = Number(event.target.dataset.answer);

    if (selected === quizQuestions[questionIndex].answer) {
        score++;
    }

    questionIndex++;
    showQuestion();
});

// ==========================================
// 8. PROGRESS
// ==========================================

function renderProgress() {

    const completed = tasks.filter(task => task.completed).length;
    const total = tasks.length;
    const percentage = total ? Math.round(completed / total * 100) : 0;

    main.innerHTML = `
        ${pageHeader("Study Progress 📊")}

        <section class="panel">
            <h2>Your Study Statistics</h2>
            <div class="progress-info">
                <strong>${percentage}%</strong>
                <span>Tasks completed</span>
            </div>

            <div class="progress-bar">
                <div class="progress-fill"
                    style="width:${percentage}%"></div>
            </div>

            <div class="task">
                Total Tasks: ${total}
            </div>

            <div class="task">
                Completed Tasks: ${completed}
            </div>

            <div class="task">
                Saved Notes: ${notes.length}
            </div>

            <div class="task">
                Scheduled Classes: ${timetable.length}
            </div>
        </section>
    `;
}

// ==========================================
// 9. UPDATE HOMEPAGE
// ==========================================

function updateDashboard() {

    const noteHeading = [...main.querySelectorAll(".stat-card")]
        .find(card => card.textContent.includes("Notes Saved"));

    if (noteHeading) {
        noteHeading.querySelector("h2").textContent = notes.length;
    }

    const completed = tasks.filter(task => task.completed).length;

    const taskHeading = [...main.querySelectorAll(".stat-card")]
        .find(card => card.textContent.includes("Tasks Completed"));

    if (taskHeading) {
        taskHeading.querySelector("h2").textContent =
            `${completed} / ${tasks.length}`;
    }

    const taskPanel = [...main.querySelectorAll(".panel")]
        .find(panel => panel.textContent.includes("Today's Tasks"));

    if (taskPanel) {
        const taskItems = tasks.slice(0, 5);

        taskPanel.innerHTML = `
            <h2>Today's Tasks</h2>
            <p>Stay on track with your studies</p>

            ${taskItems.map(task => `
                <div class="task">
                    <label>
                        <input type="checkbox"
                            data-task="${escapeHTML(task.id)}"
                            ${task.completed ? "checked" : ""}>
                        <span class="${task.completed ? "completed" : ""}">
                            ${escapeHTML(task.name)}
                        </span>
                    </label>
                </div>
            `).join("")}

            <button data-action="tasks">Manage Tasks</button>
        `;
    }
}

// ==========================================
// 10. START APPLICATION
// ==========================================

updateDashboard();

console.log("Smart Student Hub is ready!");


// ======================================
// AI QUIZ - FILE UPLOAD AND SETUP
// ======================================

let selectedQuizFiles = [];

// Handle uploaded files
document.addEventListener("change", function (event) {

    if (event.target.id !== "quiz-files") return;

    const fileInput = event.target;
    const fileList = document.getElementById("quiz-file-list");

    if (!fileList) return;

    const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    const files = Array.from(fileInput.files);

    const invalidFiles = files.filter(file => {
        return !allowedTypes.includes(file.type);
    });

    if (invalidFiles.length > 0) {
        alert("Please upload only PDF, JPG, PNG or WEBP files.");
        fileInput.value = "";
        selectedQuizFiles = [];
        fileList.textContent = "No files selected";
        return;
    }

    selectedQuizFiles = files;

    if (files.length === 0) {
        fileList.textContent = "No files selected";
        return;
    }

    fileList.innerHTML = files.map(file => {
        return `<div>📄 ${escapeHTML(file.name)}</div>`;
    }).join("");

});


// Handle Generate Quiz button
document.addEventListener("click", function (event) {

    if (event.target.id !== "generate-quiz") return;

    const difficulty =
        document.getElementById("quiz-difficulty").value;

    const questionCount =
        Number(document.getElementById("quiz-count").value);

    const includeMCQ =
        document.getElementById("include-mcq").checked;

    const includeWritten =
        document.getElementById("include-written").checked;

    const status =
        document.getElementById("quiz-status");

    if (selectedQuizFiles.length === 0) {
        status.textContent = "Please upload your study material first.";
        return;
    }

    if (!includeMCQ && !includeWritten) {
        status.textContent = "Please select at least one question type.";
        return;
    }

    // Save the selected quiz settings
    const quizSettings = {
        difficulty: difficulty,
        questionCount: questionCount,
        includeMCQ: includeMCQ,
        includeWritten: includeWritten
    };

    console.log("Quiz Settings:", quizSettings);
    console.log("Selected Files:", selectedQuizFiles);

    status.textContent =
        "Your quiz settings are ready. AI connection is the next step.";

});
