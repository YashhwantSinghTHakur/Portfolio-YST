const d = window.PORTFOLIO_DATA;
const $ = (sel) => document.querySelector(sel);
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};

// SEO
 document.title = d.seo.title;
 $("#meta-description").setAttribute("content", d.seo.description);
 $("#meta-keywords").setAttribute("content", d.seo.keywords);

// Header + hero
$("#brand-mark").textContent = d.person.initials;
$("#brand-name").textContent = d.person.shortName;
$("#availability").textContent = d.person.availability;
$("#hero-eyebrow").textContent = d.hero.eyebrow;
$("#hero-prefix").textContent = d.hero.titlePrefix;
$("#hero-description").textContent = d.hero.description;
$("#hero-primary").textContent = d.hero.primaryCta.label;
$("#hero-primary").href = d.hero.primaryCta.target;
$("#hero-secondary").textContent = d.hero.secondaryCta.label;
$("#hero-secondary").href = d.hero.secondaryCta.target;
$("#avatar-initials").textContent = d.person.initials;
$("#identity-role").textContent = d.person.role;
$("#header-resume").href = d.person.resumeFile;

const socialLinks = [
  ["GitHub ↗", d.person.github],
  ["LinkedIn ↗", d.person.linkedin],
  [d.person.email, `mailto:${d.person.email}`]
];
socialLinks.forEach(([label, href]) => {
  const a = el("a", "", label);
  a.href = href;
  if (!href.startsWith("mailto:")) { a.target = "_blank"; a.rel = "noreferrer"; }
  $("#social-row").appendChild(a);
});

// Rotating hero word
const words = d.hero.rotatingWords;
let wordIndex = 0;
const rotatingWord = $("#rotating-word");
rotatingWord.textContent = words[0];
setInterval(() => {
  wordIndex = (wordIndex + 1) % words.length;
  rotatingWord.animate([{opacity:0, transform:"translateY(7px)"},{opacity:1, transform:"translateY(0)"}], {duration: 320, easing:"ease-out"});
  rotatingWord.textContent = words[wordIndex];
}, 2300);

// Stats
d.quickFacts.forEach((fact) => {
  const item = el("div", "stat");
  item.innerHTML = `<strong>${fact.value}</strong><span>${fact.label}</span>`;
  $("#quick-facts").appendChild(item);
});

// About
$("#about-heading").textContent = d.about.heading;
d.about.paragraphs.forEach((text) => $("#about-copy").appendChild(el("p", "", text)));
d.about.interests.forEach((item) => $("#interest-row").appendChild(el("span", "chip", item)));

// Audience cards
d.audiences.forEach((item) => {
  const card = el("article", "audience-card");
  const chips = item.chips.map((chip) => `<span class="chip">${chip}</span>`).join("");
  card.innerHTML = `
    <div class="audience-label">${item.label}</div>
    <h3>${item.title}</h3>
    <p>${item.text}</p>
    <div class="chip-row">${chips}</div>`;
  $("#audiences").appendChild(card);
});

// Projects + filters
const projectTypes = ["All", ...new Set(d.projects.map((p) => p.type))];
projectTypes.forEach((type, idx) => {
  const button = el("button", `filter-button${idx === 0 ? " active" : ""}`, type);
  button.type = "button";
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter-button").forEach((b) => b.classList.remove("active"));
    button.classList.add("active");
    renderProjects(type);
  });
  $("#project-filters").appendChild(button);
});

function renderProjects(filter = "All") {
  const grid = $("#projects-grid");
  grid.innerHTML = "";
  d.projects.filter((p) => filter === "All" || p.type === filter).forEach((project) => {
    const card = el("article", "project-card");
    const stack = project.stack.slice(0, 6).map((s) => `<span>${s}</span>`).join("");
    card.innerHTML = `
      <div class="project-meta"><span>${project.type}</span><span>${project.period}</span></div>
      <h3>${project.title}</h3>
      <p>${project.summary}</p>
      <div class="project-stack">${stack}</div>
      <div class="project-footer"><span class="mini-label">${project.status}</span><button type="button">View case study →</button></div>`;
    card.querySelector("button").addEventListener("click", () => openProject(project));
    grid.appendChild(card);
  });
}
renderProjects();

// Project dialog
function openProject(project) {
  const contributions = project.contributions.map((c) => `<li>${c}</li>`).join("");
  const stack = project.stack.map((s) => `<span class="chip">${s}</span>`).join("");
  const repo = project.github ? `<a class="button button-primary" href="${project.github}" target="_blank" rel="noreferrer">View repository ↗</a>` : "";
  $("#dialog-content").innerHTML = `
    <div class="dialog-body">
      <p class="eyebrow">${project.type} • ${project.period}</p>
      <h2>${project.title}</h2>
      <p class="dialog-summary">${project.summary}</p>
      <div class="dialog-section"><h3>Problem</h3><p>${project.problem}</p></div>
      <div class="dialog-section"><h3>What I worked on</h3><ul>${contributions}</ul></div>
      <div class="dialog-section"><h3>Technology</h3><div class="chip-row">${stack}</div></div>
      ${repo}
    </div>`;
  $("#project-dialog").showModal();
}
$("#dialog-close").addEventListener("click", () => $("#project-dialog").close());
$("#project-dialog").addEventListener("click", (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const outside = e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
  if (outside) e.currentTarget.close();
});

// Skills
d.skills.forEach((group) => {
  const card = el("article", "skill-card");
  card.innerHTML = `<h3>${group.category}</h3><div class="skill-items">${group.items.map((x) => `<span>${x}</span>`).join("")}</div>`;
  $("#skills-grid").appendChild(card);
});

// Experience
d.experience.forEach((item) => {
  const row = el("article", "timeline-item");
  row.innerHTML = `
    <span class="timeline-dot"></span>
    <div class="timeline-top"><div><h3>${item.company}</h3><p class="timeline-role">${item.role} • ${item.location}</p></div><span class="timeline-period">${item.period}</span></div>
    <ul>${item.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>`;
  $("#experience-timeline").appendChild(row);
});

// Education
d.education.forEach((item) => {
  const card = el("article", "education-card");
  card.innerHTML = `<h3>${item.institution}</h3><p>${item.degree}</p><p>${item.location} • ${item.period}</p><p class="edu-detail">${item.detail}</p>`;
  $("#education-list").appendChild(card);
});

// Certifications
d.certifications.forEach((item, idx) => {
  const card = el("article", "cert-card");
  card.innerHTML = `<span>${String(idx + 1).padStart(2,"0")}</span><p>${item}</p>`;
  $("#cert-grid").appendChild(card);
});

// Contact
$("#collab-heading").textContent = d.collaboration.heading;
$("#collab-text").textContent = d.collaboration.text;
d.collaboration.prompts.forEach((item) => $("#collab-list").appendChild(el("div", "", item)));
$("#email-cta").href = `mailto:${d.person.email}?subject=Portfolio%20Inquiry`;
$("#linkedin-cta").href = d.person.linkedin;
$("#contact-email").textContent = d.person.email;

// Footer
$("#footer-copyright").textContent = d.footer.copyright;
$("#footer-note").textContent = d.footer.note;

// Theme
const themeToggle = $("#theme-toggle");
const savedTheme = localStorage.getItem("portfolio-theme");
if (savedTheme) document.documentElement.dataset.theme = savedTheme;
themeToggle.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("portfolio-theme", next);
});
