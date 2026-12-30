'use strict';
document.body.classList.add('js-ready');
const data = window.PORTFOLIO_DATA;
const repoBase = 'https://github.com/YashhwantSinghTHakur/';
const projectConfig = {
  careerlens: {
    title: 'CareerLens AI', group: 'ai', wide: true, demo: 'careerlens.html', art: 'signal',
    label: 'CAREER PLANNING · LOCAL AI', caption: 'From job requirements to interview practice',
    visual: `<svg viewBox="0 0 380 134" fill="none" aria-hidden="true" focusable="false">
      <g stroke="#17483f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <rect x="65" y="10" width="95" height="114" rx="9" fill="#fff"/>
        <circle cx="89" cy="36" r="10" fill="#d9edb8"/>
        <path d="M111 32h31m-31 9h21M82 61h61M82 76h48M82 91h32M82 106h45"/>
        <path d="M174 88h44V66h43V44h44" stroke-dasharray="4 6"/>
        <circle cx="218" cy="88" r="7" fill="#fff"/><circle cx="261" cy="66" r="7" fill="#fff"/>
        <circle cx="305" cy="44" r="19" fill="#ffc360"/><path d="m296 44 6 6 12-13"/>
        <path d="m175 93 24 25" stroke-width="10"/>
        <circle cx="156" cy="73" r="29" fill="#d9edb8" stroke-width="5"/>
        <path d="m144 73 8 8 16-17" stroke-width="5"/>
      </g>
    </svg>`
  },
  safesignal: {
    title: 'SafeSignal AI', group: 'data', repo: 'SafeSignalAI', art: 'signal',
    label: 'TRAFFIC ANALYSIS · NLP', caption: 'From incident report to operator review',
    visual: `<svg viewBox="0 0 380 134" fill="none" aria-hidden="true" focusable="false">
      <g stroke="#b6cfc4" stroke-width="2">
        <path d="M0 28H380M0 106H380M58 0V134M325 0V134M116 0V134M260 0V134"/>
        <path d="M0 106L106 0M274 134L380 28"/>
      </g>
      <path d="M0 108H99Q120 108 137 91L177 51Q194 34 218 34H380" stroke="#17483f" stroke-width="30"/>
      <path d="M0 108H99Q120 108 137 91L177 51Q194 34 218 34H380" stroke="#fff" stroke-width="2" stroke-dasharray="10 8"/>
      <circle cx="58" cy="108" r="7" fill="#d9edb8" stroke="#fff" stroke-width="3"/>
      <circle cx="192" cy="42" r="33" fill="#eca441" opacity=".27"/>
      <path d="M186 22Q192 12 198 22L217 55Q221 63 212 63H172Q163 63 167 55Z" fill="#ffc360" stroke="#173b36" stroke-width="3"/>
      <path d="M192 32V45M192 53V54" stroke="#173b36" stroke-width="5" stroke-linecap="round"/>
      <circle cx="325" cy="34" r="15" fill="#d9edb8" stroke="#17483f" stroke-width="3"/>
      <path d="M318 34L323 39L332 29" stroke="#17483f" stroke-width="3" stroke-linecap="round"/>
    </svg>`
  },
  ragenius: { title: 'RAGenius · Video to knowledge', group: 'ai', repo: 'RAGenius-Ganrative-Ai-Context-Engine', art: 'rag', label: 'LOCAL AI · CONTEXT-AWARE LEARNING', caption: 'Course videos. Searchable knowledge. Helpful answers.', visual: '<div class="pipeline" aria-hidden="true"><span><b>▤</b>Video</span><i></i><span><b>⌘</b>Retrieval</span><i></i><span><b>✳</b>Answers</span></div>' },
  'house-price': { title: 'California housing prediction', group: 'data', repo: 'House-Price-Prediction', art: 'housing', label: 'MACHINE LEARNING · REGRESSION', caption: 'Explore. Engineer. Train. Evaluate.', visual: '<div class="chart" aria-hidden="true">' + [29,45,40,65,79,100,112].map(h => '<span style="height:'+h+'px"></span>').join('') + '</div>' },
  'freemium-gaming': { title: 'Understanding player retention', group: 'data', repo: 'Freemium-Gaming-Monetization-Player-Retention', art: 'gaming', label: 'DATA ANALYTICS · PLAYER BEHAVIOR', caption: 'Engagement, monetization, and churn analysis.', visual: '<div class="cohorts" aria-hidden="true">' + '<span></span>'.repeat(28) + '</div>' },
  'deepfake-interception': { title: 'Deepfake & voice detection', group: 'ai', repo: 'AI-Based-RealTime-DeepFake-And-Voice-Interception-System', art: 'deepfake', label: 'ONGOING TEAM PROJECT · MULTIMODAL AI', caption: 'Exploring authenticity across video and audio.', visual: '<div class="wave" aria-hidden="true">' + [12,22,37,58,35,70,95,65,43,80,110,72,46,83,60,36,58,28,17,10].map(h => '<span style="height:'+h+'px"></span>').join('') + '</div>' }
};
function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}
const grid = document.querySelector('#project-grid');
for (const slug of Object.keys(projectConfig)) {
  const config = projectConfig[slug];
  const project = data.projects.find(p => p.slug === slug);
  if (!project) continue;
  const card = element('article', 'project-card');
  card.dataset.category = config.group;
  if (config.wide || project.evaluation) card.classList.add('project-feature');
  const art = element('div', 'project-art art-' + config.art);
  art.append(element('span', 'art-label', config.label));
  const visual = element('div');
  visual.innerHTML = config.visual;
  art.append(visual, element('span', 'art-caption', config.caption));
  const body = element('div', 'project-body');
  body.append(element('div', 'project-meta', project.period + ' · ' + (slug === 'deepfake-interception' ? 'In development' : project.type)), element('h3', '', config.title));
  const summary = slug === 'deepfake-interception' ? 'An ongoing team project exploring computer vision and audio analysis to detect manipulated video and synthetic speech.' : project.summary;
  body.append(element('p', '', summary));
  const tags = element('div', 'tags');
  project.stack.slice(0, 4).forEach(skill => tags.append(element('span', '', skill)));
  body.append(tags);
  const links = element('div', 'project-links');
  const details = element('details');
  details.append(element('summary', '', 'Project details'), element('p', '', project.problem));
  const approach = slug === 'deepfake-interception'
    ? 'Current focus: preprocessing, video and voice analysis, model evaluation, and integration. Real-time detection is a project objective; the system is still under development.'
    : project.contributions.join(' ');
  details.append(element('p', '', approach));
  if (slug === 'freemium-gaming') details.append(element('p', '', 'Repository documentation credits Razesh Soni. See the source for attribution and project history.'));
  if (project.evaluation) {
    const evaluation = element('a', 'evaluation-link', 'Read the model evaluation');
    evaluation.href = project.evaluation;
    details.append(evaluation);
  }
  links.append(details);
  if (config.demo) {
    const demo = element('a', '', 'Try demo');
    demo.href = config.demo;
    demo.setAttribute('aria-label', 'Try demo for ' + config.title);
    links.append(demo);
  }
  if (config.repo) {
    const source = element('a', '', 'View source');
    source.href = repoBase + config.repo;
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    source.setAttribute('aria-label', 'View ' + config.title + ' source on GitHub');
    links.append(source);
  }
  body.append(links);
  card.append(art, body);
  grid.append(card);
}
document.querySelectorAll('[data-filter]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    let count = 0;
    document.querySelectorAll('.project-card').forEach(card => {
      card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter;
      if (!card.hidden) count++;
    });
    document.querySelector('#project-count').textContent = count + ' projects shown';
  });
});
data.skills.slice(0, 4).forEach(skill => {
  const group = element('div', 'skill-group');
  group.append(element('h3', '', skill.category), element('p', '', skill.items.join(' · ')));
  document.querySelector('#skills').append(group);
});
data.experience.forEach(job => {
  const row = element('article', 'experience-row');
  const description = element('div');
  description.append(element('h3', '', job.company), element('p', 'experience-role', job.role), element('p', '', job.bullets.slice(0, 2).join(' ')));
  row.append(element('span', 'experience-date', job.period), description);
  document.querySelector('#experience-list').append(row);
});
data.certifications.forEach(certification => document.querySelector('#certifications').append(element('li', '', certification)));
const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeMenu() { toggle.setAttribute('aria-expanded', 'false'); navigation.classList.remove('is-open'); }
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('is-open', open);
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { closeMenu(); toggle.focus(); } });
document.addEventListener('click', event => { if (!event.target.closest('.header')) closeMenu(); });
document.querySelector('#year').textContent = new Date().getFullYear();
