const STORAGE_KEY = "wanyi-painting-studio-system-v2";

const views = {
  works: ["Studio Archive", "Works Archive"],
  critique: ["Process Memory", "Critique Log"],
  research: ["Thinking With Artists", "Artist Research"],
  music: ["Structure Translation", "Music Translation Lab"],
  portfolio: ["Slade Application", "Slade Portfolio Builder"],
  relational: ["Private Structures", "Relational Structures"],
  statement: ["Application Language", "Statement Lab"],
  interview: ["Speaking Practice", "Interview Prep"],
  weekly: ["Studio Rhythm", "Weekly Studio Plan"],
};

const modules = Object.keys(views);
const root = document.querySelector("#appRoot");
const viewKicker = document.querySelector("#viewKicker");
const viewTitle = document.querySelector("#viewTitle");
const saveState = document.querySelector("#saveState");
let activeView = "works";
let selectedWorkId = "";
let selectedProjectId = "project-1";
let editing = null;
let filters = { search: "", project: "all", status: "all" };

const options = {
  status: ["in progress", "resolved", "paused", "portfolio candidate", "not for portfolio"],
  stage: ["sketch", "study", "experiment", "main work", "reworked version", "final work"],
  source: ["observation", "memory", "music", "space", "text", "photograph", "dream", "mixed source"],
  photo: ["not photographed", "needs reshoot", "documented", "portfolio ready"],
  application: ["portfolio candidate", "process material", "needs revision", "hold back", "do not include"],
  relationalTheme: ["not related", "body distance", "shared space", "absence", "boundary", "dependency", "misreading", "memory"],
  critiqueCategory: ["composition", "material", "space", "theme", "rhythm", "portfolio strategy", "other"],
  priority: ["must change", "test first", "hold for now", "resolved"],
  relationType: ["self", "family", "partner", "friend", "absent person", "imagined relation", "shared space", "unclear"],
  distance: ["close", "separate", "overlap", "misaligned", "unreachable", "repeated approach", "blocked view"],
  statementType: ["personal statement", "project statement", "work description", "why Slade", "interview answer"],
  interviewCategory: ["work explanation", "why Slade", "painting position", "artist research", "music translation", "process", "future plan"],
  rehearsal: ["rough draft", "needs trimming", "ready to rehearse", "strong answer"],
  week: ["planned", "in progress", "reviewed"],
};

const uid = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
const esc = (value = "") => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
const svgEsc = (value = "") => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const sampleImage = (title, bg, fg) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="${bg}"/><path d="M0 410 C160 330 230 470 385 356 C520 258 610 300 800 214 L800 600 L0 600 Z" fill="${fg}" opacity=".76"/><path d="M92 88 L694 70 L650 508 L120 536 Z" fill="none" stroke="#f7f5f0" stroke-width="18" opacity=".48"/><path d="M160 168 C310 92 402 206 506 156 C596 112 646 178 704 144" fill="none" stroke="#1e1d1a" stroke-width="12" opacity=".48"/><text x="64" y="540" fill="#f7f5f0" font-family="Georgia, serif" font-size="46">${svgEsc(title)}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

function demoState() {
  return normalize({
    works: [
      { id: "work-1", image: sampleImage("Threshold Study", "#6d7563", "#263a44"), title: "Threshold Study", year: "2025", size: "120 x 90 cm", material: "Oil, charcoal and linen", project: "Interior Distance", status: "portfolio candidate", stage: "main work", source: "space", coreQuestion: "How can a painting hold the feeling of being outside a room before entering it?", problem: "The image needs to stay open without becoming vague.", nextMove: "Test whether the lower edge can carry more weight without closing the space.", failurePoint: "The central threshold can become too theatrical if the contrast is pushed.", keepPoint: "The scraped lower left passage and the slow vertical tension.", formalKeywords: "threshold, blockage, shallow depth, delayed entry, quiet edge", photoStatus: "needs reshoot", applicationStatus: "portfolio candidate", relationalTheme: "boundary", notes: "A painting about delayed entry, blocked sightlines and uneven attention." },
      { id: "work-2", image: sampleImage("Repeated Room", "#b9b0a2", "#8a3b33"), title: "Repeated Room", year: "2025", size: "80 x 110 cm", material: "Oil and graphite on canvas", project: "Interior Distance", status: "in progress", stage: "reworked version", source: "memory", coreQuestion: "Can repetition describe a room without illustrating the room?", problem: "The verticals risk becoming decorative rather than structural.", nextMove: "Reduce two repeated divisions and make the remaining intervals less even.", failurePoint: "Too many marks make the painting read as pattern.", keepPoint: "The compressed lower band and unstable sense of scale.", formalKeywords: "repetition, compression, interval, cropped room, uneven rhythm", photoStatus: "not photographed", applicationStatus: "needs revision", relationalTheme: "shared space", notes: "The repeated verticals need to feel structural rather than decorative." },
      { id: "work-3", image: sampleImage("Pause Field", "#2f3d3d", "#a06f2b"), title: "Pause Field", year: "2024", size: "60 x 75 cm", material: "Acrylic, oil stick and paper", project: "Music Translation", status: "resolved", stage: "final work", source: "music", coreQuestion: "How can a pause become a spatial structure in painting?", problem: "The work must avoid becoming an illustration of sound.", nextMove: "Pair it with a denser work so the pause reads more actively.", failurePoint: "The empty areas can look merely unfinished if the edge is too soft.", keepPoint: "The large still field interrupted by compressed marks.", formalKeywords: "pause, density, interval, scraped surface, spatial delay", photoStatus: "documented", applicationStatus: "portfolio candidate", relationalTheme: "absence", notes: "Built from intervals, silence and compression instead of colour-mapping." },
    ],
    critiques: [{ id: "crit-1", workId: "work-1", date: "2026-01-18", coreSentence: "The painting works when entry is delayed rather than described.", feedbackCategory: "space", priority: "test first", changeHistory: "Reduced the central doorway and scraped back the lower left area.", tutorFeedback: "The painting is strongest when the viewer has to negotiate entry.", myJudgement: "The quiet parts are doing more work than the dramatic marks.", agreeWith: "The threshold should remain difficult and indirect.", resist: "I do not want to make the doorway too readable.", willTest: "Scrape back one bright passage and photograph the result before repainting.", nextStep: "Let the edge relationships hold tension before adding more incident.", revisit: "Check whether the lower left still feels active after one week." }],
    artists: [{ id: "artist-1", artistName: "Prunella Clough", whyThisArtist: "Useful for thinking about overlooked fragments and how small visual facts can hold a whole surface.", coreQuestion: "How can ordinary industrial fragments become quiet pictorial structures?", solvedProblem: "How to make modest, industrial or peripheral material feel pictorially exact.", visualLanguage: "Muted fields, cropped signs, ambiguous scale, restrained material attention.", whatICanLearn: "How to let a small visual event organize a whole painting.", transferableOperation: "Crop the source until the image becomes a structure rather than a subject.", imitationWarning: "Do not borrow the quiet palette as a shortcut for seriousness.", whatINotImitate: "The exact tonal restraint or surface manner as a style.", relatedWorks: ["work-1", "work-2"] }],
    music: [{ id: "music-1", title: "Repeated Room Listening Note", musicReference: "A short piano piece with recurring intervals", structureType: "return with variation", time: "A structure that returns, but each return arrives slightly altered.", repetition: "Repeated vertical divisions with small shifts in pressure and spacing.", density: "Dense lower half, thinner upper field, no even all-over pattern.", pause: "Unpainted or scraped pauses between heavy passages.", space: "The viewer moves through shallow layers rather than reading a scene.", paintingAction: "Cover, scrape, repeat, interrupt, leave one area deliberately under-resolved.", paintingStructure: "Three bands of attention: entrance, compression, release.", relatedWorks: ["work-2", "work-3"] }],
    portfolio: [
      { id: "project-1", title: "Project 1: Interior Distance", pageOrder: 1, selectedWorkIds: ["work-1", "work-2"], openingWorkId: "work-1", closingWorkId: "work-2", projectStatement: "This project studies thresholds, repeated rooms and the unstable distance between looking and entering.", statement50: "Threshold paintings about looking, delay and the unstable distance between viewer and room.", statement150: "This project develops paintings from interiors, thresholds and repeated rooms. I am interested in the moment before entry: how a surface can hold delay, blockage and partial recognition without becoming illustration.", orderReason: "Open with the clearest threshold image, then move into a more unstable repeated structure.", relationToOtherProjects: "Connects to the music project through interval, pause and spatial delay.", rhythmCheck: "Two works are close enough to read as a project but different enough in density." },
      { id: "project-2", title: "Project 2: Music As Structure", pageOrder: 2, selectedWorkIds: ["work-3"], openingWorkId: "work-3", closingWorkId: "work-3", projectStatement: "These works translate listening into time, repetition, density, pause and spatial organization.", statement50: "Paintings that translate music into time, density, repetition, pause and spatial structure.", statement150: "This project begins from listening, but avoids a direct sound-to-colour translation. Instead I treat music as a way to organize time, repeated intervals, compressed density and pause.", orderReason: "Use the quietest work first so the project reads as structural rather than expressive.", relationToOtherProjects: "Shares a concern with delayed looking and shallow space.", rhythmCheck: "Needs one additional dense work to make the pause more legible." },
      { id: "project-3", title: "Project 3: Surface Revision", pageOrder: 3, selectedWorkIds: [] },
      { id: "project-4", title: "Project 4: Selected Works", pageOrder: 4, selectedWorkIds: [] },
    ],
    relational: [{ id: "relation-1", title: "Boundary / Shared Room Study", relationType: "shared space", emotionalCore: "A room can feel close and distant at the same time.", distanceStructure: "blocked view", bodySpace: "Bodies are not described directly; they appear through furniture scale, threshold edges and compressed gaps.", boundary: "The boundary is the doorframe, but also the silence around the central opening.", privateLimit: "Keep specific biography outside the visible statement.", paintingMaterial: "Turn the experience into cropping, shallow depth, repeated verticals and withheld information.", visualStrategy: "Use obstruction, partial views, paired forms, narrow intervals and unfinished passages.", relatedWorks: ["work-1", "work-2"] }],
    statements: [{ id: "statement-1", title: "Why Slade draft", statementType: "why Slade", coreQuestion: "What kind of painting environment do I need now?", draft: "I want to study in a setting where painting is treated as a thinking process rather than a fixed style.", whySlade: "Slade matters because of its emphasis on rigorous studio practice, discussion and independent development.", paintingLogic: "My paintings use delay, compression, interval and scraping to make looking feel physical.", nextRevision: "Make this more specific to Slade Painting and less general about art school.", relatedWorks: ["work-1", "work-3"] }],
    interviews: [{ id: "interview-1", question: "How does music enter your painting without becoming illustration?", category: "music translation", answerDraft: "I use music as a way to think about structure: time, repetition, density, pause and spatial interval. I am not translating sound into colour.", weakPoint: "Needs one concrete example from a finished work.", followUp: "Mention Pause Field and explain the scraped pauses.", rehearsalStatus: "needs trimming", relatedWorks: ["work-3"] }],
    weeklyPlans: [{ id: "week-1", weekOf: "2026-06-08", status: "planned", focus: "Clarify the relationship between threshold paintings and music-structure paintings.", studioTasks: "1. Re-photograph Threshold Study.\n2. Make one small dense panel to pair with Pause Field.\n3. Reduce repeated divisions in Repeated Room.", researchTask: "Write one research card on how Clough uses cropped fragments.", portfolioTask: "Test Project 1 opening and closing images.", worksToPush: ["work-1", "work-2", "work-3"], review: "Decide whether the music project needs two or three works.", nextWeek: "Draft interview answers from the strongest project statement." }],
  });
}

function normalize(data = {}) {
  const arr = (key) => Array.isArray(data[key]) ? data[key] : [];
  return {
    works: arr("works").map((x) => ({ image: "", title: "", year: "", size: "", material: "", project: "", status: "in progress", stage: "", source: "", coreQuestion: "", problem: "", nextMove: "", failurePoint: "", keepPoint: "", formalKeywords: "", photoStatus: "not photographed", applicationStatus: "", relationalTheme: "not related", notes: "", ...x })),
    critiques: arr("critiques").map((x) => ({ workId: "", date: "", coreSentence: "", feedbackCategory: "other", priority: "test first", changeHistory: "", tutorFeedback: "", myJudgement: "", agreeWith: "", resist: "", willTest: "", nextStep: "", revisit: "", ...x })),
    artists: arr("artists").map((x) => ({ artistName: "", whyThisArtist: "", coreQuestion: "", solvedProblem: "", visualLanguage: "", whatICanLearn: "", transferableOperation: "", imitationWarning: "", whatINotImitate: "", relatedWorks: [], ...x })),
    music: arr("music").map((x) => ({ title: "", musicReference: "", structureType: "", time: "", repetition: "", density: "", pause: "", space: "", paintingAction: "", paintingStructure: "", relatedWorks: [], ...x })),
    portfolio: (arr("portfolio").length ? arr("portfolio") : [1,2,3,4].map((n) => ({ id: `project-${n}`, title: `Project ${n}`, pageOrder: n, selectedWorkIds: [] }))).map((x) => ({ selectedWorkIds: [], projectStatement: "", statement50: "", statement150: "", orderReason: "", openingWorkId: "", closingWorkId: "", relationToOtherProjects: "", rhythmCheck: "", ...x })),
    relational: arr("relational").map((x) => ({ title: "", relationType: "unclear", emotionalCore: "", distanceStructure: "", bodySpace: "", boundary: "", privateLimit: "", paintingMaterial: "", visualStrategy: "", relatedWorks: [], ...x })),
    statements: arr("statements").map((x) => ({ title: "", statementType: "personal statement", coreQuestion: "", draft: "", whySlade: "", paintingLogic: "", nextRevision: "", relatedWorks: [], ...x })),
    interviews: arr("interviews").map((x) => ({ question: "", category: "work explanation", answerDraft: "", weakPoint: "", followUp: "", rehearsalStatus: "rough draft", relatedWorks: [], ...x })),
    weeklyPlans: arr("weeklyPlans").map((x) => ({ weekOf: "", status: "planned", focus: "", studioTasks: "", researchTask: "", portfolioTask: "", worksToPush: [], review: "", nextWeek: "", ...x })),
  };
}

let state = loadState();
selectedWorkId = state.works[0]?.id || "";

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("wanyi-painting-studio-system-v1");
    return saved ? normalize(JSON.parse(saved)) : demoState();
  } catch {
    return demoState();
  }
}
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  saveState.textContent = `Saved locally at ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
}
function toast(message) {
  document.querySelector(".toast")?.remove();
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2400);
}
function workById(id) { return state.works.find((w) => w.id === id); }
function workTitle(id) { return id ? workById(id)?.title || "Unlinked work" : "Not selected"; }
function setView(view) {
  activeView = modules.includes(view) ? view : "works";
  editing = null;
  const [kicker, title] = views[activeView];
  viewKicker.textContent = kicker;
  viewTitle.textContent = title;
  document.querySelectorAll(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.view === activeView));
  render();
}

function field(name, label, value = "", type = "text", choices = null) {
  if (choices) {
    const all = value && !choices.includes(value) ? [value, ...choices] : choices;
    return `<label>${label}<select name="${name}"><option value="" ${value ? "" : "selected"}>Not set</option>${all.map((x) => `<option value="${esc(x)}" ${x === value ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`;
  }
  if (type === "textarea") return `<label class="span-2">${label}<textarea name="${name}">${esc(value)}</textarea></label>`;
  return `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" /></label>`;
}
function optionalWorkSelect(name, label, value = "") {
  return `<label>${label}<select name="${name}"><option value="">Not selected</option>${state.works.map((w) => `<option value="${w.id}" ${w.id === value ? "selected" : ""}>${esc(w.title)}</option>`).join("")}</select></label>`;
}
function relatedPicker(selected = [], name = "relatedWorks") {
  if (!state.works.length) return `<p class="empty">Add works first.</p>`;
  return state.works.map((w) => `<label class="pick-card"><img src="${w.image || sampleImage(w.title || "Untitled", "#c8c0b3", "#254b65")}" alt="${esc(w.title)}" /><span><input type="checkbox" name="${name}" value="${w.id}" ${selected.includes(w.id) ? "checked" : ""} /> ${esc(w.title)}</span></label>`).join("");
}
const checked = (form, name) => [...form.querySelectorAll(`input[name="${name}"]:checked`)].map((x) => x.value);
const dataOf = (form) => Object.fromEntries(new FormData(form).entries());

function render() {
  if (activeView === "works") return renderWorks();
  if (activeView === "critique") return renderCritique();
  if (activeView === "portfolio") return renderPortfolio();
  if (activeView === "weekly") return renderWeekly();
  renderGeneric();
}

function renderWorks() {
  const projects = [...new Set(state.works.map((w) => w.project).filter(Boolean))];
  const filtered = state.works.filter((w) => {
    const text = Object.values(w).join(" ").toLowerCase();
    return text.includes(filters.search.toLowerCase()) && (filters.project === "all" || w.project === filters.project) && (filters.status === "all" || w.status === filters.status);
  });
  const formWork = editing?.type === "work" ? state.works.find((w) => w.id === editing.id) : null;
  root.innerHTML = `<div class="toolbar"><div class="toolbar-group"><button class="primary-button" data-action="new-work">New Work</button><input id="worksSearch" placeholder="Search works" value="${esc(filters.search)}" /><select id="projectFilter"><option value="all">All projects</option>${projects.map((p) => `<option value="${esc(p)}" ${p === filters.project ? "selected" : ""}>${esc(p)}</option>`).join("")}</select><select id="statusFilter"><option value="all">All status</option>${options.status.map((s) => `<option value="${s}" ${s === filters.status ? "selected" : ""}>${s}</option>`).join("")}</select></div><p class="meta">${filtered.length} works in view</p></div>${editing?.type === "work" || editing?.type === "new-work" ? workForm(formWork) : ""}<div class="grid works-grid">${filtered.map(workCard).join("") || `<p class="empty">No works match this view.</p>`}</div>`;
}
function workCard(w) {
  const tone = w.status === "resolved" ? "green" : w.status === "portfolio candidate" ? "gold" : "";
  return `<article class="card"><img class="work-image" src="${w.image || sampleImage(w.title || "Untitled", "#c8c0b3", "#254b65")}" alt="${esc(w.title)}" /><div class="card-body"><h3>${esc(w.title || "Untitled work")}</h3><p class="meta">${esc(w.year)} · ${esc(w.size)} · ${esc(w.material)}</p><p class="meta">${esc(w.project || "No project")}</p>${w.coreQuestion ? `<p class="work-question">${esc(w.coreQuestion)}</p>` : ""}<span class="badge ${tone}">${esc(w.status)}</span>${w.applicationStatus ? `<span class="badge">${esc(w.applicationStatus)}</span>` : ""}${w.relationalTheme && w.relationalTheme !== "not related" ? `<span class="badge">${esc(w.relationalTheme)}</span>` : ""}${w.nextMove ? `<p class="meta"><strong>Next:</strong> ${esc(w.nextMove)}</p>` : ""}<div class="card-actions"><button class="tiny-button" data-action="edit-work" data-id="${w.id}">Edit</button><button class="tiny-button" data-action="open-critique" data-id="${w.id}">Critique</button><button class="tiny-button danger" data-action="delete-work" data-id="${w.id}">Delete</button></div></div></article>`;
}
function workForm(w) {
  const d = w || { title: "", year: "", size: "", material: "", project: "", status: "in progress", stage: "", source: "", photoStatus: "not photographed", applicationStatus: "", relationalTheme: "not related", coreQuestion: "", problem: "", nextMove: "", failurePoint: "", keepPoint: "", formalKeywords: "", notes: "", image: "" };
  return `<form class="panel" id="workForm" data-id="${w?.id || ""}"><div class="panel-header"><div><h3>${w ? "Edit Work" : "New Work"}</h3><p class="meta">Keep the record factual, but leave room for studio thinking.</p></div><button type="button" class="tiny-button" data-action="cancel-edit">Close</button></div>${d.image ? `<img class="image-preview" id="workImagePreview" src="${d.image}" alt="Work preview" />` : `<div class="empty" id="workImagePreview">Image preview</div>`}<label>Image<input name="imageFile" type="file" accept="image/*" /><input name="image" type="hidden" value="${esc(d.image)}" /></label><div class="form-grid">${field("title", "Title", d.title)}${field("year", "Year", d.year)}${field("size", "Size", d.size)}${field("material", "Material", d.material)}${field("project", "Project", d.project)}${field("status", "Status", d.status, "text", options.status)}${field("stage", "Work stage", d.stage, "text", options.stage)}${field("source", "Source", d.source, "text", options.source)}${field("photoStatus", "Photo status", d.photoStatus, "text", options.photo)}${field("applicationStatus", "Application status", d.applicationStatus, "text", options.application)}${field("relationalTheme", "Relational theme", d.relationalTheme, "text", options.relationalTheme)}${field("coreQuestion", "Core question", d.coreQuestion, "textarea")}${field("problem", "Problem / unresolved", d.problem, "textarea")}${field("nextMove", "Next move", d.nextMove, "textarea")}${field("failurePoint", "Failure point", d.failurePoint, "textarea")}${field("keepPoint", "Must keep", d.keepPoint, "textarea")}${field("formalKeywords", "Formal keywords", d.formalKeywords, "textarea")}${field("notes", "Notes", d.notes, "textarea")}</div><button class="primary-button" type="submit">${w ? "Save Work" : "Add Work"}</button></form>`;
}

function renderCritique() {
  const work = workById(selectedWorkId) || state.works[0];
  if (work) selectedWorkId = work.id;
  const entries = state.critiques.filter((x) => x.workId === selectedWorkId).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const edit = editing?.type === "critique" ? state.critiques.find((x) => x.id === editing.id) : null;
  root.innerHTML = `<div class="two-column"><section class="panel"><h3>Works</h3><div class="list">${state.works.map((w) => `<button class="list-row ${w.id === selectedWorkId ? "selected" : ""}" data-action="select-work" data-id="${w.id}"><h3>${esc(w.title)}</h3><p class="meta">${esc(w.project || "No project")} · ${esc(w.status)}</p></button>`).join("")}</div></section><section class="panel"><div class="panel-header"><div><h3>${work ? esc(work.title) : "Critique Log"}</h3><p class="meta">${work ? esc(`${work.year} · ${work.material}`) : "No work selected"}</p></div>${work ? `<button class="primary-button" data-action="new-critique">New Entry</button>` : ""}</div>${editing?.type === "critique" || editing?.type === "new-critique" ? critiqueForm(edit, work) : ""}<div class="grid">${entries.map(critiqueCard).join("") || `<p class="empty">No critique entries yet.</p>`}</div></section></div>`;
}
function critiqueForm(e, work) {
  const d = e || { workId: work?.id || selectedWorkId, date: new Date().toISOString().slice(0, 10), coreSentence: "", feedbackCategory: "other", priority: "test first", changeHistory: "", tutorFeedback: "", myJudgement: "", agreeWith: "", resist: "", willTest: "", nextStep: "", revisit: "" };
  return `<form class="panel" id="critiqueForm" data-id="${e?.id || ""}"><div class="form-grid">${field("workId", "Work", d.workId, "text", state.works.map((w) => w.id))}${field("date", "Date", d.date, "date")}${field("coreSentence", "Core sentence", d.coreSentence, "textarea")}${field("feedbackCategory", "Feedback category", d.feedbackCategory, "text", options.critiqueCategory)}${field("priority", "Priority", d.priority, "text", options.priority)}${field("changeHistory", "Modification history", d.changeHistory, "textarea")}${field("tutorFeedback", "Tutor feedback", d.tutorFeedback, "textarea")}${field("myJudgement", "My judgement", d.myJudgement, "textarea")}${field("agreeWith", "I agree with", d.agreeWith, "textarea")}${field("resist", "I resist / question", d.resist, "textarea")}${field("willTest", "I will test", d.willTest, "textarea")}${field("nextStep", "Next plan", d.nextStep, "textarea")}${field("revisit", "One-week revisit", d.revisit, "textarea")}</div><button class="primary-button" type="submit">${e ? "Save Entry" : "Add Entry"}</button></form>`;
}
function critiqueCard(e) {
  return `<article class="card"><div class="card-body"><div class="panel-header"><div><h3>${esc(e.date)}</h3><p class="meta">${esc(e.feedbackCategory)} · ${esc(e.priority)}</p></div><div class="row-actions"><button class="tiny-button" data-action="edit-critique" data-id="${e.id}">Edit</button><button class="tiny-button danger" data-action="delete-critique" data-id="${e.id}">Delete</button></div></div><div class="note-grid">${["coreSentence:Core sentence","changeHistory:Modification history","tutorFeedback:Tutor feedback","myJudgement:My judgement","agreeWith:I agree with","resist:I resist / question","willTest:I will test","nextStep:Next plan","revisit:One-week revisit"].map((pair) => { const [k,l] = pair.split(":"); return `<p class="note"><strong>${l}</strong>${esc(e[k])}</p>`; }).join("")}</div></div></article>`;
}

const genericConfig = {
  research: { key: "artists", singular: "artist", title: "Artist Research", fields: [["artistName","Artist"],["whyThisArtist","Why this artist now","textarea"],["coreQuestion","Core question","textarea"],["solvedProblem","Problem this artist solved","textarea"],["visualLanguage","Visual language","textarea"],["whatICanLearn","What I can learn","textarea"],["transferableOperation","Operation I can transfer","textarea"],["imitationWarning","Danger imitation reminder","textarea"],["whatINotImitate","What I should not imitate","textarea"]] },
  music: { key: "music", singular: "music", title: "Translation Note", fields: [["title","Title"],["musicReference","Music reference"],["structureType","Structure type"],["time","Time","textarea"],["repetition","Repetition","textarea"],["density","Density","textarea"],["pause","Pause","textarea"],["space","Space","textarea"],["paintingAction","Painting action","textarea"],["paintingStructure","Painting structure","textarea"]] },
  relational: { key: "relational", singular: "relational", title: "Structure Note", fields: [["title","Title"],["relationType","Relation type","select","relationType"],["distanceStructure","Distance structure","select","distance"],["emotionalCore","Emotional core","textarea"],["bodySpace","Body / space","textarea"],["boundary","Boundary","textarea"],["privateLimit","What stays private","textarea"],["paintingMaterial","What can become painting","textarea"],["visualStrategy","Visual strategy","textarea"]] },
  statement: { key: "statements", singular: "statement", title: "Statement Draft", fields: [["title","Title"],["statementType","Statement type","select","statementType"],["coreQuestion","Core question","textarea"],["draft","Draft","textarea"],["whySlade","Why Slade","textarea"],["paintingLogic","Painting logic","textarea"],["nextRevision","Next revision","textarea"]] },
  interview: { key: "interviews", singular: "interview", title: "Interview Answer", fields: [["question","Question","textarea"],["category","Category","select","interviewCategory"],["rehearsalStatus","Rehearsal status","select","rehearsal"],["answerDraft","Answer draft","textarea"],["weakPoint","Weak point","textarea"],["followUp","Follow-up / example","textarea"]] },
};
function renderGeneric() {
  const cfg = genericConfig[activeView];
  const edit = editing?.type === cfg.singular ? state[cfg.key].find((x) => x.id === editing.id) : null;
  root.innerHTML = `<div class="toolbar"><button class="primary-button" data-action="new-generic" data-type="${cfg.singular}">New ${cfg.title}</button><p class="meta">${state[cfg.key].length} records</p></div>${editing?.type === cfg.singular || editing?.type === `new-${cfg.singular}` ? genericForm(cfg, edit) : ""}<div class="grid">${state[cfg.key].map((item) => genericCard(cfg, item)).join("") || `<p class="empty">No records yet.</p>`}</div>`;
}
function genericForm(cfg, item) {
  const d = item || {};
  return `<form class="panel" id="genericForm" data-key="${cfg.key}" data-type="${cfg.singular}" data-id="${item?.id || ""}"><div class="panel-header"><div><h3>${item ? "Edit" : "New"} ${cfg.title}</h3><p class="meta">Connect this note back to actual works whenever possible.</p></div><button type="button" class="tiny-button" data-action="cancel-edit">Close</button></div><div class="form-grid">${cfg.fields.map(([name, label, type, optKey]) => field(name, label, d[name] || "", type === "textarea" ? "textarea" : "text", type === "select" ? options[optKey] : null)).join("")}</div><div><p class="field-note">Related works</p><div class="work-picker">${relatedPicker(d.relatedWorks || [])}</div></div><button class="primary-button" type="submit">${item ? "Save" : "Add"}</button></form>`;
}
function genericCard(cfg, item) {
  const heading = item.title || item.artistName || item.question || "Untitled";
  const body = cfg.fields.filter(([name]) => item[name]).map(([name, label]) => `<p class="note"><strong>${label}</strong>${esc(item[name])}</p>`).join("");
  return `<article class="card"><div class="card-body"><h3>${esc(heading)}</h3><div class="note-grid">${body}<p class="note"><strong>Related works</strong>${(item.relatedWorks || []).map(workTitle).map(esc).join(", ") || "None"}</p></div><div class="card-actions"><button class="tiny-button" data-action="edit-generic" data-key="${cfg.key}" data-type="${cfg.singular}" data-id="${item.id}">Edit</button><button class="tiny-button danger" data-action="delete-generic" data-key="${cfg.key}" data-id="${item.id}">Delete</button></div></div></article>`;
}

function renderPortfolio() {
  const projects = [...state.portfolio].sort((a, b) => (a.pageOrder || 0) - (b.pageOrder || 0));
  const p = state.portfolio.find((x) => x.id === selectedProjectId) || projects[0];
  if (!p) return root.innerHTML = `<p class="empty">No portfolio projects found.</p>`;
  selectedProjectId = p.id;
  root.innerHTML = `<div class="tabs">${projects.map((x) => `<button class="secondary-button ${x.id === p.id ? "active" : ""}" data-action="select-project" data-id="${x.id}">${esc(x.title || `Project ${x.pageOrder}`)}</button>`).join("")}</div><div class="portfolio-builder"><form class="panel" id="portfolioForm" data-id="${p.id}"><h3>Project Page ${esc(p.pageOrder)}</h3><div class="form-grid">${field("title","Project title",p.title)}${field("pageOrder","Page order",p.pageOrder,"number")}${optionalWorkSelect("openingWorkId","Opening image",p.openingWorkId)}${optionalWorkSelect("closingWorkId","Closing image",p.closingWorkId)}${field("projectStatement","Project statement",p.projectStatement,"textarea")}${field("statement50","50-word statement",p.statement50,"textarea")}${field("statement150","150-word statement",p.statement150,"textarea")}${field("orderReason","Work order reason",p.orderReason,"textarea")}${field("relationToOtherProjects","Relation to other projects",p.relationToOtherProjects,"textarea")}${field("rhythmCheck","Portfolio rhythm check",p.rhythmCheck,"textarea")}</div><p class="field-note">Selected works</p><div class="work-picker">${relatedPicker(p.selectedWorkIds || [], "selectedWorkIds")}</div><button class="primary-button" type="submit">Save Project Page</button></form><section class="preview"><div><p class="kicker">Preview</p><h3>${esc(p.title)}</h3><p class="meta">${esc(p.projectStatement)}</p></div><div class="note-grid"><p class="note"><strong>50-word version</strong>${esc(p.statement50)}</p><p class="note"><strong>150-word version</strong>${esc(p.statement150)}</p><p class="note"><strong>Opening image</strong>${esc(workTitle(p.openingWorkId))}</p><p class="note"><strong>Closing image</strong>${esc(workTitle(p.closingWorkId))}</p><p class="note"><strong>Order reason</strong>${esc(p.orderReason)}</p><p class="note"><strong>Project relation</strong>${esc(p.relationToOtherProjects)}</p></div>${(p.selectedWorkIds || []).map((id) => previewWork(workById(id))).join("") || `<p class="empty">Select works to build this page.</p>`}</section></div>`;
}
function previewWork(w) {
  if (!w) return "";
  return `<article class="preview-work"><img src="${w.image}" alt="${esc(w.title)}" /><div><h3>${esc(w.title)}</h3><p class="meta">${esc(w.year)} · ${esc(w.size)}</p><p class="meta">${esc(w.material)}</p>${w.coreQuestion ? `<p><strong>Core question:</strong> ${esc(w.coreQuestion)}</p>` : ""}<p>${esc(w.notes)}</p></div></article>`;
}
function renderWeekly() {
  const edit = editing?.type === "week" ? state.weeklyPlans.find((x) => x.id === editing.id) : null;
  const plans = [...state.weeklyPlans].sort((a, b) => (b.weekOf || "").localeCompare(a.weekOf || ""));
  root.innerHTML = `<div class="toolbar"><button class="primary-button" data-action="new-week">New Weekly Plan</button><p class="meta">Keep studio tasks, research and portfolio work moving together.</p></div>${editing?.type === "week" || editing?.type === "new-week" ? weeklyForm(edit) : ""}<div class="grid">${plans.map(weeklyCard).join("") || `<p class="empty">No weekly plans yet.</p>`}</div>`;
}
function weeklyForm(item) {
  const d = item || { weekOf: new Date().toISOString().slice(0, 10), status: "planned", focus: "", studioTasks: "", researchTask: "", portfolioTask: "", worksToPush: [], review: "", nextWeek: "" };
  return `<form class="panel" id="weeklyForm" data-id="${item?.id || ""}"><div class="form-grid">${field("weekOf","Week of",d.weekOf,"date")}${field("status","Status",d.status,"text",options.week)}${field("focus","Focus",d.focus,"textarea")}${field("studioTasks","Studio tasks",d.studioTasks,"textarea")}${field("researchTask","Research task",d.researchTask,"textarea")}${field("portfolioTask","Portfolio task",d.portfolioTask,"textarea")}${field("review","End-of-week review",d.review,"textarea")}${field("nextWeek","Carry into next week",d.nextWeek,"textarea")}</div><p class="field-note">Works to push</p><div class="work-picker">${relatedPicker(d.worksToPush || [], "worksToPush")}</div><button class="primary-button" type="submit">${item ? "Save Plan" : "Add Plan"}</button></form>`;
}
function weeklyCard(x) {
  return `<article class="card"><div class="card-body"><h3>Week of ${esc(x.weekOf || "Not dated")}</h3><span class="badge">${esc(x.status)}</span><p class="work-question">${esc(x.focus)}</p><div class="note-grid"><p class="note"><strong>Studio tasks</strong>${esc(x.studioTasks)}</p><p class="note"><strong>Research task</strong>${esc(x.researchTask)}</p><p class="note"><strong>Portfolio task</strong>${esc(x.portfolioTask)}</p><p class="note"><strong>Works to push</strong>${(x.worksToPush || []).map(workTitle).map(esc).join(", ") || "None"}</p><p class="note"><strong>End-of-week review</strong>${esc(x.review)}</p><p class="note"><strong>Carry into next week</strong>${esc(x.nextWeek)}</p></div><div class="card-actions"><button class="tiny-button" data-action="edit-week" data-id="${x.id}">Edit</button><button class="tiny-button danger" data-action="delete-week" data-id="${x.id}">Delete</button></div></div></article>`;
}

document.querySelector(".nav").addEventListener("click", (event) => {
  const button = event.target.closest("[data-view]");
  if (button) setView(button.dataset.view);
});
root.addEventListener("click", (event) => {
  const b = event.target.closest("[data-action]");
  if (!b) return;
  const { action, id, key, type } = b.dataset;
  if (action === "cancel-edit") { editing = null; return render(); }
  if (action === "new-work") { editing = { type: "new-work" }; return renderWorks(); }
  if (action === "edit-work") { editing = { type: "work", id }; return renderWorks(); }
  if (action === "delete-work" && confirm("Delete this work and its linked notes?")) {
    state.works = state.works.filter((w) => w.id !== id);
    state.critiques = state.critiques.filter((x) => x.workId !== id);
    ["artists","music","relational","statements","interviews"].forEach((k) => state[k] = state[k].map((x) => ({ ...x, relatedWorks: (x.relatedWorks || []).filter((wid) => wid !== id) })));
    state.weeklyPlans = state.weeklyPlans.map((x) => ({ ...x, worksToPush: (x.worksToPush || []).filter((wid) => wid !== id) }));
    state.portfolio = state.portfolio.map((x) => ({ ...x, selectedWorkIds: (x.selectedWorkIds || []).filter((wid) => wid !== id), openingWorkId: x.openingWorkId === id ? "" : x.openingWorkId, closingWorkId: x.closingWorkId === id ? "" : x.closingWorkId }));
    selectedWorkId = state.works[0]?.id || "";
    save(); return render();
  }
  if (action === "open-critique") { selectedWorkId = id; return setView("critique"); }
  if (action === "select-work") { selectedWorkId = id; editing = null; return renderCritique(); }
  if (action === "new-critique") { editing = { type: "new-critique" }; return renderCritique(); }
  if (action === "edit-critique") { editing = { type: "critique", id }; return renderCritique(); }
  if (action === "delete-critique") { state.critiques = state.critiques.filter((x) => x.id !== id); save(); return renderCritique(); }
  if (action === "select-project") { selectedProjectId = id; return renderPortfolio(); }
  if (action === "new-generic") { editing = { type: `new-${type}` }; return renderGeneric(); }
  if (action === "edit-generic") { editing = { type, id }; return renderGeneric(); }
  if (action === "delete-generic") { state[key] = state[key].filter((x) => x.id !== id); save(); return renderGeneric(); }
  if (action === "new-week") { editing = { type: "new-week" }; return renderWeekly(); }
  if (action === "edit-week") { editing = { type: "week", id }; return renderWeekly(); }
  if (action === "delete-week") { state.weeklyPlans = state.weeklyPlans.filter((x) => x.id !== id); save(); return renderWeekly(); }
});
root.addEventListener("input", (event) => {
  if (event.target.id === "worksSearch") { filters.search = event.target.value; renderWorks(); }
});
root.addEventListener("change", (event) => {
  if (event.target.id === "projectFilter") { filters.project = event.target.value; renderWorks(); }
  if (event.target.id === "statusFilter") { filters.status = event.target.value; renderWorks(); }
  if (event.target.name === "imageFile") {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const form = event.target.closest("form");
      form.elements.image.value = reader.result;
      document.querySelector("#workImagePreview").outerHTML = `<img class="image-preview" id="workImagePreview" src="${reader.result}" alt="Work preview" />`;
    };
    reader.readAsDataURL(file);
  }
});
root.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target;
  const data = dataOf(form);
  if (form.id === "workForm") {
    const payload = { ...data, title: data.title || "Untitled work", status: data.status || "in progress", image: data.image || sampleImage(data.title || "Untitled", "#c8c0b3", "#254b65") };
    state.works = form.dataset.id ? state.works.map((x) => x.id === form.dataset.id ? { ...x, ...payload } : x) : [{ id: uid("work"), ...payload }, ...state.works];
    editing = null; save(); return renderWorks();
  }
  if (form.id === "critiqueForm") {
    const payload = { ...data, date: data.date || new Date().toISOString().slice(0, 10) };
    selectedWorkId = payload.workId;
    state.critiques = form.dataset.id ? state.critiques.map((x) => x.id === form.dataset.id ? { ...x, ...payload } : x) : [{ id: uid("crit"), ...payload }, ...state.critiques];
    editing = null; save(); return renderCritique();
  }
  if (form.id === "genericForm") {
    const key = form.dataset.key;
    const payload = { ...data, relatedWorks: checked(form, "relatedWorks") };
    state[key] = form.dataset.id ? state[key].map((x) => x.id === form.dataset.id ? { ...x, ...payload } : x) : [{ id: uid(form.dataset.type), ...payload }, ...state[key]];
    editing = null; save(); return renderGeneric();
  }
  if (form.id === "portfolioForm") {
    const payload = { ...data, pageOrder: Number(data.pageOrder) || 1, selectedWorkIds: checked(form, "selectedWorkIds") };
    state.portfolio = state.portfolio.map((x) => x.id === form.dataset.id ? { ...x, ...payload } : x);
    save(); return renderPortfolio();
  }
  if (form.id === "weeklyForm") {
    const payload = { ...data, worksToPush: checked(form, "worksToPush") };
    state.weeklyPlans = form.dataset.id ? state.weeklyPlans.map((x) => x.id === form.dataset.id ? { ...x, ...payload } : x) : [{ id: uid("week"), ...payload }, ...state.weeklyPlans];
    editing = null; save(); return renderWeekly();
  }
});

document.querySelector("#exportJson").addEventListener("click", () => download(`wanyi-painting-studio-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(state, null, 2), "application/json", "JSON exported"));
document.querySelector("#exportSnapshot").addEventListener("click", () => {
  const seed = `<script>localStorage.setItem("${STORAGE_KEY}", ${JSON.stringify(JSON.stringify(normalize(state)))});<\/script>`;
  const cleanHtml = document.documentElement.outerHTML.replace(/\s*<script>localStorage\.setItem\("wanyi-painting-studio-system-v2"[\s\S]*?<\/script>/, "");
  const html = `<!doctype html>\n${cleanHtml.replace('<script src="./assets/app.js"></script>', `${seed}\n    <script src="./assets/app.js"></script>`)}`;
  download("index.html", html, "text/html", "GitHub page exported");
});
document.querySelector("#importJson").addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try { state = normalize(JSON.parse(reader.result)); selectedWorkId = state.works[0]?.id || ""; save(); render(); toast("JSON imported"); }
    catch { toast("Import failed"); }
  };
  reader.readAsText(file);
  event.target.value = "";
});
document.querySelector("#resetDemo").addEventListener("click", () => {
  if (!confirm("Reset local data to the demo archive?")) return;
  state = demoState();
  selectedWorkId = state.works[0]?.id || "";
  selectedProjectId = "project-1";
  editing = null;
  save();
  render();
  toast("Demo data restored");
});
function download(filename, content, type, message) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
  toast(message);
}

save();
setView("works");
