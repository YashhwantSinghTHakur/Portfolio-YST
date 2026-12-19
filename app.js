'use strict';
document.body.classList.add('js-ready');
const data = window.PORTFOLIO_DATA;
const repoBase = 'https://github.com/YashhwantSinghTHakur/';
const projectConfig = {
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
  const card = element('article', 'project-card');
  card.dataset.category = config.group;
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
  const source = element('a', '', 'View source');
  source.href = repoBase + config.repo;
  source.target = '_blank';
  source.rel = 'noopener noreferrer';
  source.setAttribute('aria-label', 'View ' + config.title + ' source on GitHub');
  links.append(details, source);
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
