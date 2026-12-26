import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = path.join(root, 'data');
const publicDir = path.join(root, 'public');
const srcPagesDir = path.join(root, 'src', 'pages');
const today = '2026-12-26';

// 1. Fix missing year labels in data/pyqs.json (e.g. "June" -> "June 2025")
const pyqsPath = path.join(dataDir, 'pyqs.json');
const pyqs = JSON.parse(await readFile(pyqsPath, 'utf8'));
let fixedPyqLabels = 0;
for (const list of Object.values(pyqs)) {
  for (const item of list) {
    if ((item.session === 'June' || item.session === 'December') && item.year) {
      item.session = `${item.session} ${item.year}`;
      fixedPyqLabels += 1;
    }
  }
}
await writeFile(pyqsPath, JSON.stringify(pyqs));
console.log(`Normalized ${fixedPyqLabels.toLocaleString()} session labels in data/pyqs.json.`);

const cleanPdfUrl = (url) => String(url || '').replace('egyankosh.ac.in//bitstream', 'egyankosh.ac.in/bitstream');

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch]);
}

function buildResourceTable({ units = [], egyankoshUrl = '', assignments = [], pyqItems = [], code }) {
  const unitRows = units.map((u) => `
    <tr>
      <td><span class="badge badge-green">${escapeHtml(u.unit)}</span></td>
      <td><strong>${escapeHtml(u.title)}</strong></td>
      <td><a href="${escapeHtml(cleanPdfUrl(u.pdf))}" target="_blank" rel="noopener noreferrer" class="btn btn-emerald btn-sm">Download Unit PDF ↗</a></td>
    </tr>`).join('');

  const asgRows = assignments.map((a) => `
    <tr>
      <td><strong>${escapeHtml(a.programme)}</strong></td>
      <td><span class="badge badge-blue">${escapeHtml(a.medium)}</span></td>
      <td>${escapeHtml(a.valid_for_session)}</td>
      <td>${a.due_date_june ? `June: ${escapeHtml(a.due_date_june)}<br>` : ''}${a.due_date_dec ? `Dec: ${escapeHtml(a.due_date_dec)}` : ''}</td>
      <td><a href="${escapeHtml(a.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Assignment PDF ↗</a></td>
    </tr>`).join('');

  const pyqRows = pyqItems.map((p) => `
    <tr>
      <td><span class="badge badge-amber">${escapeHtml(p.session)}</span></td>
      <td>${escapeHtml(p.lang)}</td>
      <td><a href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Download PYQ PDF ↗</a></td>
    </tr>`).join('');

  return `
<h2 id="egyankosh-units">${escapeHtml(code)} Official IGNOU eGyanKosh Book &amp; Unit PDFs</h2>
<p>All links below point directly to IGNOU's official eGyanKosh digital Self Learning Material (SLM) repository (${egyankoshUrl ? `<a href="${escapeHtml(egyankoshUrl)}" target="_blank" rel="noopener noreferrer">Open full ${escapeHtml(code)} eGyanKosh archive ↗</a>` : 'eGyanKosh'}).</p>
<div class="table-responsive mb-4">
  <table class="ignous-table">
    <thead><tr><th>Block / Book</th><th>Unit Title</th><th>Direct PDF</th></tr></thead>
    <tbody>${unitRows}</tbody>
  </table>
</div>

<h2 id="assignment-pdfs">${escapeHtml(code)} Assignment 2026–27 Question Paper PDFs</h2>
<div class="table-responsive mb-4">
  <table class="ignous-table">
    <thead><tr><th>Programme</th><th>Medium</th><th>Valid Session</th><th>Due Dates</th><th>Download</th></tr></thead>
    <tbody>${asgRows}</tbody>
  </table>
</div>

<h2 id="pyq-pdfs">${escapeHtml(code)} Previous Year Question Papers (PYQ PDFs)</h2>
<div class="table-responsive mb-4">
  <table class="ignous-table">
    <thead><tr><th>TEE Session</th><th>Language</th><th>Question Paper</th></tr></thead>
    <tbody>${pyqRows}</tbody>
  </table>
</div>`;
}

// Load real records for exact accuracy
const subs = JSON.parse(await readFile(path.join(dataDir, 'subjects_catalog.json'), 'utf8'));
const asgs = JSON.parse(await readFile(path.join(dataDir, 'assignments.json'), 'utf8'));
const norm = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const getData = (code, asgLimit = 4) => ({
  sub: subs.find((x) => norm(x.subject_code) === norm(code)),
  asg: asgs.filter((x) => norm(x.subject_code) === norm(code)).slice(0, asgLimit),
  pyq: (pyqs[code] || []).sort((a, b) => (b.year * 100 + b.month) - (a.year * 100 + a.month)),
});

const mps3 = getData('MPS-003', 2);
const bans184 = getData('BANS-184', 4);
const bpac104 = getData('BPAC-104', 4);
const begc102 = getData('BEGC-102', 3);
const bevae181 = getData('BEVAE-181', 4);

const m3Articles = [
  {
    id: 32,
    title: 'IGNOU MPS-003 (India: Democracy and Development) — Detailed Book Notes, eGyanKosh PDFs, Assignment 2026–27 & PYQs',
    slug: 'ignou-mps-003-india-democracy-development-guide-books-pyq',
    type: 'post', category: 'Study Materials', programme: 'MPS', subject_code: 'MPS-003',
    course_name: 'India: Democracy and Development',
    thumbnail: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'In-depth IGNOU MPS-003 study guide built directly from IGNOU Book-I (Units 13–18): Political Parties, Workers & Peasant Movements, Media, Interest Groups, Identity Politics & Civil Society. Includes direct eGyanKosh PDFs, 2026–27 assignments & 4 PYQs.',
    meta_title: 'IGNOU MPS-003 (India: Democracy & Development) Notes, Book PDFs, Assignment & PYQ',
    meta_description: 'Complete IGNOU MPS-003 study guide with real eGyanKosh unit PDFs (Units 13–18), detailed concept notes on democracy & development in India, 2026–27 English/Hindi assignments & 4 PYQ PDFs.',
    keywords: 'mps 003, mps-003 ignou, mps 003 study material, mps 003 assignment 2026-27, india democracy and development ignou, mps 003 previous year question paper, mps3 ignou assignment',
    status: 'published', created_at: today, read_time: '9 min read', views: 0,
    toc: [
      { id: 'overview', text: 'What MPS-003 Covers (Core MA Political Science Course)' },
      { id: 'detailed-units', text: 'Unit-by-Unit Detailed Notes (IGNOU Book-I Units 13–18)' },
      { id: 'egyankosh-units', text: 'Direct eGyanKosh Unit PDFs' },
      { id: 'assignment-pdfs', text: 'MPS-003 Assignment 2026–27 PDFs' },
      { id: 'pyq-pdfs', text: 'Previous Year Question Papers (2024–2025)' },
      { id: 'important-questions', text: 'Top 8 Repeated Exam Questions & Answer Structure' },
      { id: 'faqs', text: 'MPS-003 FAQs' },
    ],
    takeaway: '<strong>MPS-003 Exam Blueprint:</strong> This 8-credit compulsory course carries <strong>54 indexed eGyanKosh units</strong> and pairs perfectly with UPSC GS Paper-II &amp; PSIR! Connect every question on caste, class, media, or civil society to post-1947 constitutional debates and real Indian movements (Chipko, Narmada Bachao, RTI, Trade Unions).',
    quick_links: [
      { label: 'MPS-003 PYQ Hub', href: '/subject/pyq/MPS-003/' },
      { label: 'MPS-003 Study Material Page', href: '/subject/study-material/MPS-003/' },
      { label: 'MPS-003 Assignment Page', href: '/subject/assignment/MPS-003/' },
      { label: 'Full MPS Programme Guide', href: '/blog/ignou-mps-ma-political-science-assignment-pyq-guide/' },
    ],
    blocks: [{ type: 'html', code: `<h2 id="overview">What MPS-003 Covers (Core MA Political Science Course)</h2>
<p><strong>MPS-003 (India: Democracy and Development)</strong> examines how India's constitutional democracy interacts with economic development, social inequality, political participation, and grassroots movements. Among all first-year compulsory courses in IGNOU's <strong>Master of Arts in Political Science (MPS)</strong>, MPS-003 is widely praised for its balanced analytical chapters grounded in Indian politics since Independence.</p>
<p>Unlike abstract theory papers, MPS-003 asks you to evaluate <em>institutions in action</em>: why regional parties reshaped Indian federalism, how peasant and labour movements negotiate with the state, when interest groups capture public policy, and how identity markers (caste, religion, language, ethnicity) mobilize democratic demands.</p>

<h2 id="detailed-units">Unit-by-Unit Detailed Notes (IGNOU Book-I Units 13–18)</h2>

<h3>Unit 13 — Political Parties and Political Participation</h3>
<p>The IGNOU textbook traces India's transition from the <strong>"Congress System"</strong> (one-party dominance described by Rajni Kothari) to competitive multi-party coalitions and federalized regional politics after 1967 and 1989. Key concepts include party organization, internal democracy, criminalization of politics, election funding, and voter turnout patterns across rural/urban and gender divides. <em>Exam angle:</em> Always contrast national catch-all parties with regional identity-based parties and explain how coalition politics expanded federal bargaining.</p>

<h3>Unit 14 — Workers and Peasant Movements in India</h3>
<p>Labour and agrarian mobilization represent two historic pillars of Indian democracy. Under workers' movements, the unit highlights early colonial trade unions (AITUC), post-Independence industrial unionism linked to political parties, and new challenges posed by liberalization, informalization, and gig/contract labour. Under peasant movements, distinguish between colonial anti-landlord struggles (Indigo, Champaran, Telangana, Tebhaga) and post-1980s "New Farmers' Movements" (led by BKU, Shetkari Sanghatana) demanding remunerative MSP, debt relief, and fair terms of trade.</p>

<h3>Unit 15 — Media and Public Policy</h3>
<p>IGNOU examines print, broadcast, and digital media as both a <strong>watchdog of democracy</strong> and an <strong>agenda-setter for public policy</strong>. Strong answers cover agenda-setting theory, investigative journalism, media ownership concentration, paid news concerns, and how televised/social-media debates speed up—or polarize—state policy responses (such as Right to Information, anti-corruption campaigns, and consumer protection).</p>

<h3>Unit 16 — Interest Groups and Policy Making</h3>
<p>Interest groups (pressure groups) differ from political parties because they seek to <em>influence</em> policy without directly contesting elections to form a government. Categorize them cleanly in exams: <strong>business associations</strong> (FICCI, CII, ASSOCHAM), <strong>agrarian lobbies</strong>, <strong>trade unions</strong>, <strong>professional bodies</strong> (IMA, Bar Council), and <strong>public-interest advocacy groups</strong>. Explain lobbying channels—parliamentary committees, expert consultations, memoranda, litigation (PIL), and protest politics.</p>

<h3>Unit 17 — Identity Politics in India (Caste, Religion, Language and Ethnicity)</h3>
<p>This is one of the <strong>highest-frequency exam units in MPS-003</strong>. The textbook explains that identity politics emerges when communities mobilize around shared cultural markers to claim dignity, representation, or resource justice:</p>
<ul>
  <li><strong>Caste:</strong> From Sanskritization and anti-caste reform (Phule, Ambedkar) to Mandal-era OBC reservation and Dalit political assertion.</li>
  <li><strong>Language:</strong> States Reorganization Act (1956), anti-Hindi agitation, and how linguistic federalism ultimately strengthened national unity.</li>
  <li><strong>Religion &amp; Ethnicity:</strong> Debates on secularism, minority rights, tribal autonomy (Fifth &amp; Sixth Schedules), and North-East identity movements.</li>
</ul>

<h3>Unit 18 — Civil Societies: Social Movements, NGOs and Voluntary Action</h3>
<p>Civil society occupies the space between the state, the market, and the family. IGNOU distinguishes <strong>traditional voluntary action</strong> (Gandhian constructive work, charitable trusts), <strong>modern development NGOs</strong> (often donor-funded, service-delivery focused), and <strong>rights-based new social movements</strong> (Chipko, Narmada Bachao Andolan, Mazdoor Kisan Shakti Sangathan / RTI movement). Discuss both strengths (grassroots accountability, empowerment) and critiques (NGO-ization, foreign-funding regulation, uneven accountability).</p>

${buildResourceTable({ units: mps3.sub.units, egyankoshUrl: mps3.sub.egyankosh_url, assignments: mps3.asg, pyqItems: mps3.pyq, code: 'MPS-003' })}

<h2 id="important-questions">Top 8 Repeated Exam Questions &amp; Answer Structure</h2>
<ol>
  <li>Trace the evolution of India's party system from one-party dominance to coalition federalism.</li>
  <li>Compare pre-Independence peasant struggles with the "New Farmers' Movements" of the 1980s.</li>
  <li>Examine the role of media in shaping public opinion and public policy in India.</li>
  <li>How do business chambers and trade unions differ in their strategies to influence policy?</li>
  <li>Analyze the impact of caste mobilization on Indian electoral democracy after 1990.</li>
  <li>Discuss linguistic reorganization of Indian states as a conflict-management success.</li>
  <li>Differentiate between development NGOs and rights-based social movements within Indian civil society.</li>
  <li>Explain the relationship between democracy and inclusive economic development in India.</li>
</ol>
<p><strong>Scoring tip:</strong> Always divide your 20-mark answer into <em>Introduction (context + key scholar) → 4–5 analytical subheadings → Balanced critique → 3-line conclusion</em>, and verify you answer at least 2 questions from Section I and Section II respectively.</p>` }],
    faqs: [
      { q: 'Where can I download IGNOU MPS-003 official eGyanKosh book PDFs?', a: 'Use the direct unit PDF table in this guide or visit ignous.in/subject/study-material/MPS-003/ to open IGNOU Book-I units (including Units 13–18) directly from eGyanKosh.' },
      { q: 'What is the weightage and passing marks for IGNOU MPS-003?', a: 'MPS-003 is a postgraduate 8-credit course with 30% TMA Assignment weightage and 70% Term-End Exam weightage. You need at least 40% separately in both components to pass.' },
      { q: 'Is MPS-003 available in both English and Hindi medium?', a: 'Yes! Both English and Hindi medium 2026–27 assignment question papers and bilingual June/December TEE question papers are linked directly above.' },
    ],
  },

  {
    id: 33,
    title: 'IGNOU BANS-184 (Public Health and Epidemiology) — Complete Book Notes, eGyanKosh PDFs, Assignments & PYQs',
    slug: 'ignou-bans-184-public-health-epidemiology-guide-books-pyq',
    type: 'post', category: 'Study Materials', programme: 'BAG', subject_code: 'BANS-184',
    course_name: 'Public Health and Epidemiology',
    thumbnail: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'Detailed IGNOU BANS-184 study guide directly from Block-1 & Block-2 eGyanKosh textbooks: Epidemiology, Public Health, Environmental Health, Theory & Methods. Includes verified PDFs, 2026–27 assignments & 4 PYQs.',
    meta_title: 'IGNOU BANS-184 (Public Health & Epidemiology) Book Notes, PDFs, Assignment & PYQ',
    meta_description: 'Complete IGNOU BANS-184 study guide with official eGyanKosh Block-1 & Block-2 PDFs, detailed notes on epidemiology, public health & environmental health, 2026–27 assignments & PYQs.',
    keywords: 'bans 184, bans-184 ignou, bans 184 study material, public health and epidemiology ignou, bans 184 assignment 2026-27, bans 184 previous year question paper',
    status: 'published', created_at: today, read_time: '8 min read', views: 0,
    toc: [
      { id: 'overview', text: 'BANS-184 Course Overview (BAG, BAM & BSCANH)' },
      { id: 'detailed-units', text: 'Block-by-Block Detailed Notes from the IGNOU Book' },
      { id: 'egyankosh-units', text: 'Direct eGyanKosh Book & Unit PDFs' },
      { id: 'assignment-pdfs', text: 'BANS-184 Assignment 2026–27 PDFs' },
      { id: 'pyq-pdfs', text: 'Previous Year Question Papers (2024–2025)' },
      { id: 'important-questions', text: 'Most Important BANS-184 Exam Topics' },
      { id: 'faqs', text: 'BANS-184 FAQs' },
    ],
    takeaway: '<strong>BANS-184 Quick Formula Tip:</strong> Memorize the difference between <strong>Incidence</strong> (new cases in a period) vs. <strong>Prevalence</strong> (all existing cases at a point/period), and always draw the <strong>Epidemiological Triad</strong> (<em>Agent — Host — Environment</em>)!',
    quick_links: [
      { label: 'BANS-184 Study Material Page', href: '/subject/study-material/BANS-184/' },
      { label: 'BANS-184 PYQ Page', href: '/subject/pyq/BANS-184/' },
      { label: 'BANS-184 Assignment Page', href: '/subject/assignment/BANS-184/' },
      { label: 'BSCANH / BAG Programme Hub', href: '/programme/BAG/' },
    ],
    blocks: [{ type: 'html', code: `<h2 id="overview">BANS-184 Course Overview (BAG, BAM &amp; BSCANH)</h2>
<p><strong>BANS-184 (Public Health and Epidemiology)</strong> is a popular 4-credit Skill Enhancement Course (SEC) offered across IGNOU's <strong>BAG, BAM, and BSCANH (B.Sc Honours Anthropology)</strong> programmes. Because it connects biological disease patterns with human behaviour, environment, and health policy, it is both practical and high-scoring — even for students from non-science backgrounds.</p>

<h2 id="detailed-units">Block-by-Block Detailed Notes from the IGNOU Book</h2>

<h3>Block 1, Unit 1 — Epidemiology: Meaning, Measures &amp; Study Designs</h3>
<p>Epidemiology studies the <strong>distribution and determinants of health-related states or events</strong> in specified populations, and applies that knowledge to control health problems. From the IGNOU book, lock down four core pillars:</p>
<ul>
  <li><strong>Epidemiological Triad:</strong> Disease arises from interaction among <em>Agent</em> (virus, bacteria, toxin), <em>Host</em> (age, immunity, genetics, nutrition), and <em>Environment</em> (sanitation, climate, crowding, socio-economic status).</li>
  <li><strong>Key Frequency Measures:</strong> <em>Crude Mortality Rate</em>, <em>Infant Mortality Rate (IMR)</em>, <em>Incidence Rate</em> (rate of <strong>new</strong> cases), and <em>Prevalence</em> (proportion of total existing cases).</li>
  <li><strong>Study Designs:</strong> Descriptive (person, place, time), Analytical (<em>Case-Control</em> — starts from disease and looks back; <em>Cohort</em> — follows exposed vs. unexposed groups forward), and Experimental (Randomized Controlled Trials).</li>
</ul>

<h3>Block 1, Unit 2 — Public Health &amp; Levels of Prevention</h3>
<p>Public health shifts focus from curing one individual patient to <strong>protecting entire communities</strong>. Structure any prevention answer using the classic three-tier model:</p>
<ul>
  <li><strong>Primary Prevention:</strong> Stops disease <em>before</em> it occurs (immunization, safe drinking water, health education, mosquito control).</li>
  <li><strong>Secondary Prevention:</strong> Early detection and prompt treatment to halt progression (TB sputum screening, blood pressure checks, cancer screening).</li>
  <li><strong>Tertiary Prevention:</strong> Reduces disability and restores function after illness (rehabilitation, physiotherapy, diabetes complication care).</li>
</ul>
<p>Also review the evolution of Indian public health milestones—Bhore Committee (1946), Primary Health Centres (PHCs), Alma-Ata Declaration (1978, "Health for All"), and National Health Mission (NHM).</p>

<h3>Block 1, Unit 3 — Environmental Health</h3>
<p>Environmental health examines how physical, chemical, and biological surroundings shape human wellbeing. Key exam sub-topics include <strong>air pollution</strong> (PM2.5, respiratory diseases), <strong>waterborne pathogens</strong> (cholera, typhoid, fluorosis, arsenic contamination), <strong>solid &amp; biomedical waste management</strong>, <strong>occupational hazards</strong> (silicosis, noise-induced hearing loss), and vector-borne diseases linked to climate shifts (malaria, dengue, chikungunya).</p>

<h3>Block 2, Unit 6 — Theory and Methods of Public Health</h3>
<p>Block 2 moves from germs to people: why do communities accept or resist vaccines, sanitation, or nutrition advice? IGNOU introduces <strong>behavioural and social frameworks</strong> (Health Belief Model, Theory of Planned Behaviour, Social Ecological Model) alongside <strong>mixed-method research</strong> (KAP surveys—Knowledge, Attitude, Practice—focus group discussions, in-depth interviews, participatory rural appraisal, and ethical consent in community research).</p>

${buildResourceTable({ units: bans184.sub.units, egyankoshUrl: bans184.sub.egyankosh_url, assignments: bans184.asg, pyqItems: bans184.pyq, code: 'BANS-184' })}

<h2 id="important-questions">Most Important BANS-184 Exam Topics</h2>
<ol>
  <li>Define epidemiology and explain the Epidemiological Triad with an example (e.g., malaria or COVID-19).</li>
  <li>Distinguish between Incidence and Prevalence, and between Case-Control and Cohort studies.</li>
  <li>Explain Primary, Secondary, and Tertiary levels of prevention in public health.</li>
  <li>Discuss the major environmental health hazards affecting urban and rural India.</li>
  <li>Examine the role of social, cultural, and behavioural factors in health-seeking behaviour.</li>
  <li>Explain the Health Belief Model and how health promotion campaigns use KAP surveys.</li>
</ol>` }],
    faqs: [
      { q: 'Where can I download IGNOU BANS-184 Block-1 and Block-2 PDFs?', a: 'Click the direct eGyanKosh PDF buttons in the table above to download Block-1, Block-2, Unit-1, Unit-2, Unit-3, and Unit-6 directly.' },
      { q: 'Which IGNOU programmes include BANS-184?', a: 'BANS-184 is offered across BAG, BAM, and BSCANH (B.Sc Honours Anthropology) programmes.' },
      { q: 'What are the passing marks for BANS-184?', a: 'As an undergraduate 4-credit course, BANS-184 requires 35% separately in both the Assignment (30% weightage) and the Term-End Theory Exam (70% weightage).' },
    ],
  },

  {
    id: 34,
    title: 'IGNOU BPAC-104 (Administrative System at State and District Levels) — Book Notes, PDFs, Assignments & PYQs',
    slug: 'ignou-bpac-104-state-district-administration-guide-books-pyq',
    type: 'post', category: 'Study Materials', programme: 'BAPAH', subject_code: 'BPAC-104',
    course_name: 'Administrative System at State and District Levels',
    thumbnail: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'Comprehensive IGNOU BPAC-104 guide based directly on eGyanKosh Block-1 & Block-2 textbooks: Historical Evolution, Constitutional Profile, State Secretariat & Directorates. Direct PDFs, 2026–27 assignments & 4 PYQs included.',
    meta_title: 'IGNOU BPAC-104 (State & District Administration) Notes, Book PDFs, Assignment & PYQ',
    meta_description: 'Download IGNOU BPAC-104 eGyanKosh books, 2026–27 assignments (English & Hindi) & 4 PYQ PDFs. Clear textbook notes on State Secretariat, Directorates, Governor, CM & District Collector.',
    keywords: 'bpac 104, bpac104, bpac-104 ignou, bpac 104 study material, bpac 104 assignment 2026-27, administrative system at state and district levels ignou',
    status: 'published', created_at: today, read_time: '8 min read', views: 0,
    toc: [
      { id: 'overview', text: 'BPAC-104 Course Overview (BAPAH, BAFPA & BAM)' },
      { id: 'detailed-units', text: 'Detailed Notes from IGNOU Book Blocks 1 & 2' },
      { id: 'egyankosh-units', text: 'Direct eGyanKosh Book & Unit PDFs' },
      { id: 'assignment-pdfs', text: 'BPAC-104 Assignment 2026–27 PDFs' },
      { id: 'pyq-pdfs', text: 'Previous Year Question Papers (2024–2025)' },
      { id: 'important-questions', text: 'High-Frequency Exam Questions' },
      { id: 'faqs', text: 'BPAC-104 FAQs' },
    ],
    takeaway: '<strong>BPAC-104 Scoring Trick:</strong> Remember the clean distinction — <strong>State Secretariat</strong> = <em>Policy formulation ("Brain / Staff Agency")</em>, whereas <strong>Directorates</strong> = <em>Policy execution ("Arms / Line Agency")</em>. Examiners award quick full marks for crisp comparison tables!',
    quick_links: [
      { label: 'BPAC-104 Study Material Page', href: '/subject/study-material/BPAC-104/' },
      { label: 'BPAC-104 PYQ Page', href: '/subject/pyq/BPAC-104/' },
      { label: 'BPAC-104 Assignment Page', href: '/subject/assignment/BPAC-104/' },
      { label: 'BAPAH Programme Hub', href: '/programme/BAPAH/' },
    ],
    blocks: [{ type: 'html', code: `<h2 id="overview">BPAC-104 Course Overview (BAPAH, BAFPA &amp; BAM)</h2>
<p><strong>BPAC-104 (Administrative System at State and District Levels)</strong> is a foundational Public Administration core paper across <strong>BAPAH, BAFPA, and BAM</strong> (and overlaps richly with Indian Polity / State PCS syllabi!). It unpacks how constitutional authority, state-level bureaucracy, and district administration actually deliver law and order, welfare schemes, and development to citizens.</p>

<h2 id="detailed-units">Detailed Notes from IGNOU Book Blocks 1 &amp; 2</h2>

<h3>Block 1, Unit 1 — State and District Administration: Evolution</h3>
<p>Trace the administrative lineage cleanly across three eras: <strong>Ancient India</strong> (Mauryan provincial/district units like <em>Vishayas</em> and <em>Aharas</em> under <em>Rajukas</em>), <strong>Medieval Era</strong> (Mughal <em>Suba → Sarkar → Pargana → Village</em> revenue/law structure), and <strong>British Colonial Period</strong> (creation of the <strong>District Collector / Magistrate in 1772</strong> under Warren Hastings, Montagu–Chelmsford Reforms of 1919 introducing dyarchy, and Government of India Act 1935 establishing provincial autonomy). After Independence, the Collector's role shifted from purely regulatory tax collection to <em>welfare &amp; development coordination</em>.</p>

<h3>Block 2, Unit 2 — Constitutional Profile of State Administration</h3>
<p>Under Part VI of the Indian Constitution (Articles 152–237), state administration mirrors the parliamentary executive model:</p>
<ul>
  <li><strong>Governor (Arts. 153–167):</strong> Constitutional head appointed by the President; exercises executive powers on aid and advice of the Council of Ministers, plus select discretionary roles (reserving bills, recommending Art. 356, hung assembly decisions).</li>
  <li><strong>Chief Minister &amp; Council of Ministers:</strong> Real political executive responsible collectively to the State Legislative Assembly (<em>Vidhan Sabha</em>).</li>
  <li><strong>Chief Secretary:</strong> Head of the state civil service, Cabinet Secretary at the state level, and vital link connecting ministers, departments, district collectors, and the Union Government.</li>
</ul>

<h3>Block 2, Unit 3 — State Secretariat: Organisation and Functions</h3>
<p>The <strong>State Secretariat</strong> is the nerve centre of policy making inside every state capital. Organized hierarchically (<em>Minister → Secretary / Principal Secretary → Special/Additional Secretary → Joint Secretary → Deputy Secretary → Under Secretary → Section Officer</em>), its core functions include drafting policies and bills, preparing the annual state budget, coordinating inter-departmental programmes, framing rules/regulations, answering legislative assembly questions, and evaluating field performance.</p>

<h3>Block 2, Unit 4 — Relationship between Secretariat and Directorates</h3>
<p>One of the <strong>most frequently repeated BPAC-104 questions</strong> compares the Secretariat (generalist IAS officers focused on policy) with the Directorates / Executive Departments (specialist heads such as Director of Health, Agriculture, or Education focused on field implementation). Review the <strong>five classic friction points</strong> highlighted in the IGNOU book:</p>
<ul>
  <li>Over-interference by secretariat officers in routine operational decisions.</li>
  <li>Delays caused by repeated file movement ("noting" culture) between generalist deputies and technical directors.</li>
  <li>Status gap and pay/protocol asymmetry between IAS secretaries and technical specialists.</li>
  <li>Dual/unclear accountability when schemes fail on the ground.</li>
  <li>Reforms proposed by Administrative Reforms Commissions (ARC): clearer delegation of financial/operational powers, integrated staffing models, and tenure stability.</li>
</ul>

${buildResourceTable({ units: bpac104.sub.units, egyankoshUrl: bpac104.sub.egyankosh_url, assignments: bpac104.asg, pyqItems: bpac104.pyq, code: 'BPAC-104' })}

<h2 id="important-questions">High-Frequency Exam Questions</h2>
<ol>
  <li>Trace the evolution of the District Collector's office from 1772 to post-Independence development administration.</li>
  <li>Explain the constitutional powers and discretionary role of the State Governor.</li>
  <li>Describe the organizational hierarchy and key functions of the State Secretariat.</li>
  <li>Analyze the role of the Chief Secretary as the lynchpin of state administration.</li>
  <li>Examine the pattern of relationship and conflict areas between the Secretariat and Directorates.</li>
  <li>Suggest practical reforms (citing ARC recommendations) to improve state-to-district policy delivery.</li>
</ol>` }],
    faqs: [
      { q: 'Where can I download IGNOU BPAC-104 eGyanKosh PDFs?', a: 'Use the Block-1 and Block-2 direct PDF download links in the table above, covering Evolution, Constitutional Profile, State Secretariat, and Secretariat–Directorate relations.' },
      { q: 'What is the main difference between State Secretariat and Directorate?', a: 'The State Secretariat is a policy-making staff agency headed by generalist civil servants, while Directorates are executive line agencies headed by specialists responsible for field implementation.' },
      { q: 'Is BPAC-104 useful for UPSC/State PCS exams?', a: 'Yes! Its coverage of Governor, Chief Minister, Chief Secretary, Secretariat, and District Collector aligns directly with General Studies Paper-II and Public Administration optionals.' },
    ],
  },

  {
    id: 35,
    title: 'IGNOU BEGC-102 (European Classical Literature) — Iliad, Oedipus Rex Notes, Book PDFs, Assignments & PYQs',
    slug: 'ignou-begc-102-european-classical-literature-guide-books-pyq',
    type: 'post', category: 'Study Materials', programme: 'BAEGH', subject_code: 'BEGC-102',
    course_name: 'European Classical Literature',
    thumbnail: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'Rich IGNOU BEGC-102 guide directly from eGyanKosh Block-1 (Homer: The Iliad) & Block-2 (Sophocles: Oedipus Rex): Homeric hero, war ethics, Greek tragedy, hamartia & catharsis. Includes direct PDFs, assignments & 4 PYQs.',
    meta_title: 'IGNOU BEGC-102 (European Classical Literature) Notes, Book PDFs, Assignment & PYQ',
    meta_description: 'Download IGNOU BEGC-102 eGyanKosh PDFs (Homer Iliad & Sophocles Oedipus Rex), 2026–27 assignments & 4 PYQ papers. Complete analytical notes for BA English Honours students.',
    keywords: 'begc 102, begc 102 ignou, begc 102 assignment 2026, begc-102 question paper, european classical literature ignou, homeric hero iliad notes, oedipus rex ignou notes',
    status: 'published', created_at: today, read_time: '8 min read', views: 0,
    toc: [
      { id: 'overview', text: 'BEGC-102 Overview (BAEGH & BAFEG Core Paper)' },
      { id: 'detailed-units', text: 'Detailed Notes from IGNOU Book Blocks 1 & 2' },
      { id: 'egyankosh-units', text: 'Direct eGyanKosh Book & Unit PDFs' },
      { id: 'assignment-pdfs', text: 'BEGC-102 Assignment 2026–27 PDFs' },
      { id: 'pyq-pdfs', text: 'Previous Year Question Papers (2024–2025)' },
      { id: 'important-questions', text: 'Top Exam Questions & Critical Essay Tips' },
      { id: 'faqs', text: 'BEGC-102 FAQs' },
    ],
    takeaway: '<strong>BEGC-102 Top Rule:</strong> Never write plot summaries of <em>The Iliad</em> or <em>Oedipus Rex</em>! Build every answer around classical concepts like <strong><em>kleos</em> (glory), <em>time</em> (honour), <em>hubris</em> (excessive pride), <em>hamartia</em> (tragic flaw), <em>peripeteia</em> (reversal), and <em>catharsis</em></strong>.',
    quick_links: [
      { label: 'BEGC-102 Study Material Page', href: '/subject/study-material/BEGC-102/' },
      { label: 'BEGC-102 PYQ Page', href: '/subject/pyq/BEGC-102/' },
      { label: 'BEGC-102 Assignment Page', href: '/subject/assignment/BEGC-102/' },
      { label: 'BAEGH / BEGC Series Hub', href: '/blog/ignou-baegh-begc-subjects-assignments-pyq-guide/' },
    ],
    blocks: [{ type: 'html', code: `<h2 id="overview">BEGC-102 Overview (BAEGH &amp; BAFEG Core Paper)</h2>
<p><strong>BEGC-102 (European Classical Literature)</strong> introduces BA English Honours students to the foundational texts of Western epic poetry and drama—starting with Homer's <em>The Iliad</em> and Sophocles' <em>Oedipus Rex</em>, alongside Aristotle's dramatic principles and classical comedy/satire. Because evaluators expect crisp critical vocabulary rather than storytelling, mastering the exact themes inside IGNOU's Block-1 and Block-2 units makes scoring 75%+ surprisingly achievable.</p>

<h2 id="detailed-units">Detailed Notes from IGNOU Book Blocks 1 &amp; 2</h2>

<h3>Block 1, Unit 1 — Approaching The Iliad, the Epic &amp; Homeric Tradition</h3>
<p>Composed around the 8th century BCE within an oral bardic tradition (rhapsodes), <em>The Iliad</em> opens <em>in medias res</em> (in the middle of the action) during the tenth year of the Trojan War. Notice its signature epic conventions: invocation to the Muse, extended Homeric similes, recurring epithets ("swift-footed Achilles", "grey-eyed Athena"), catalogues of ships/warriors, and direct divine intervention shaping mortal events. Crucially, the epic revolves not around the whole war, but specifically around the <strong><em>menis</em> (wrath) of Achilles</strong>.</p>

<h3>Block 1, Unit 2 — The Homeric Hero</h3>
<p>In Homeric warrior society, personal worth is publicly earned and measured through two inseparable values: <strong><em>time</em></strong> (tangible honour/war prizes like Briseis) and <strong><em>kleos</em></strong> (immortal glory won through heroic death in battle). When Agamemnon strips Achilles of Briseis, he shatters Achilles' public honour—triggering Achilles' withdrawal. Compare <strong>Achilles</strong> (intense, prideful, tragically aware of his short glorious fate) with <strong>Hector</strong> (duty-bound defender of Troy, loving husband and father, fighting out of civic responsibility rather than personal ego).</p>

<h3>Block 1, Unit 3 — War in the Homeric Age: Honour Versus Horror</h3>
<p>Unlike simplistic war propaganda, Homer refuses to hide the brutal cost of battle. Even as the poem celebrates martial courage, it exposes grief, widowhood, orphanhood, and senseless slaughter—culminating in <strong>Book 24</strong>, where Achilles finally shows shared human pity for King Priam weeping over Hector's body. That shift from vengeance to empathy gives <em>The Iliad</em> its timeless anti-war depth.</p>

<h3>Block 1, Unit 4 — Towards a Political Ethics: Moral Philosophy or Cultural Norms</h3>
<p>Analyze whether Achilles' rage follows selfish vanity or exposes flaws in tribal gift-exchange politics and leadership authority. Agamemnon abuses royal power without earned merit, while Achilles questions whether any war prize equals human life. Linking leadership ethics to cultural norms makes your essay answers stand far above basic character sketches.</p>

<h3>Block 2, Unit 1 — Greek Theatre &amp; Sophocles' Oedipus Rex</h3>
<p>Classical Athenian drama grew out of religious festivals honoring <strong>Dionysus</strong> (the City Dionysia), featuring masked male actors, a commenting <strong>Chorus</strong>, and outdoor amphitheatres. Three towering tragedians—<strong>Aeschylus, Sophocles, and Euripides</strong>—shaped tragedy. In Aristotle's <em>Poetics</em>, Sophocles' <em>Oedipus Rex</em> serves as the model tragedy because of:</p>
<ul>
  <li><strong>Dramatic Irony:</strong> The audience knows Oedipus killed his father and married his mother long before Oedipus discovers it.</li>
  <li><strong><em>Hamartia</em> &amp; <em>Hubris</em>:</strong> Oedipus' tragic error/hasty temper combined with relentless pursuit of truth.</li>
  <li><strong><em>Peripeteia</em> &amp; <em>Anagnorisis</em>:</strong> Sudden reversal of fortune coinciding with tragic self-recognition.</li>
  <li><strong><em>Catharsis</em>:</strong> Emotional cleansing of pity and fear experienced by spectators.</li>
</ul>

${buildResourceTable({ units: begc102.sub.units, egyankoshUrl: begc102.sub.egyankosh_url, assignments: begc102.asg, pyqItems: begc102.pyq, code: 'BEGC-102' })}

<h2 id="important-questions">Top Exam Questions &amp; Critical Essay Tips</h2>
<ol>
  <li>Discuss the defining features of the Homeric epic with special reference to <em>The Iliad</em>.</li>
  <li>Compare Achilles and Hector as contrasting models of the Homeric hero.</li>
  <li>How does Homer balance heroic glory with the horror and grief of war in <em>The Iliad</em>?</li>
  <li>Explain Aristotle's concepts of <em>hamartia</em>, <em>peripeteia</em>, <em>anagnorisis</em>, and <em>catharsis</em> in <em>Oedipus Rex</em>.</li>
  <li>Examine the role of dramatic irony and the Chorus in Sophocles' <em>Oedipus Rex</em>.</li>
  <li>Discuss the origins and social significance of classical Greek theatre in Athens.</li>
</ol>` }],
    faqs: [
      { q: 'Where can I download IGNOU BEGC-102 eGyanKosh book PDFs?', a: 'Click any Unit PDF link in the table above to download Block-1 (Homer: The Iliad) and Block-2 (Greek Theatre / Oedipus Rex) directly from eGyanKosh.' },
      { q: 'How do I score high in BEGC-102 Reference to Context (RTC) questions?', a: 'Identify the text, book/act, speaker, and exact classical theme (kleos, hubris, fate vs. free will, dramatic irony) instead of retelling the story.' },
    ],
  },

  {
    id: 36,
    title: 'IGNOU BEVAE-181 (Environmental Studies AECC) — Complete Book Notes, MCQ Tips, PDFs, Assignments & PYQs',
    slug: 'ignou-bevae-181-environmental-studies-aecc-guide-books-pyq',
    type: 'post', category: 'Study Materials', programme: 'BAG', subject_code: 'BEVAE-181',
    course_name: 'Ability Enhancement Compulsory Course (AECC) on Environmental Studies',
    thumbnail: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'Master IGNOU BEVAE-181 (Environmental Studies) — the #1 compulsory UG course across BAG, BCOMG, BSCG, BCA_NEW & BBA! Notes from Block-1 & Block-2 eGyanKosh PDFs, MCQ exam hacks, 14 assignments & 4 PYQs.',
    meta_title: 'IGNOU BEVAE-181 (Environmental Studies) Notes, Book PDFs, MCQ Strategy & PYQ',
    meta_description: 'Complete IGNOU BEVAE-181 study guide with official eGyanKosh Block-1 & Block-2 PDFs (Ecosystems, Major Ecosystems, Forest Resources), MCQ exam tips, 2026–27 assignments & 4 PYQs.',
    keywords: 'bevae 181, bevae-181 ignou, bevae 181 study material, bevae 181 previous year question paper, bevae 181 mcq, bevae 181 assignment 2026-27, environmental studies ignou',
    status: 'published', created_at: today, read_time: '8 min read', views: 0,
    toc: [
      { id: 'overview', text: 'Why Almost Every IGNOU UG Student Must Clear BEVAE-181' },
      { id: 'detailed-units', text: 'Detailed Notes from IGNOU Book Blocks 1 & 2' },
      { id: 'egyankosh-units', text: 'Direct eGyanKosh Book & Unit PDFs' },
      { id: 'assignment-pdfs', text: 'BEVAE-181 Assignment 2026–27 PDFs' },
      { id: 'pyq-pdfs', text: 'Previous Year Question Papers (2024–2025)' },
      { id: 'mcq-strategy', text: 'BEVAE-181 Objective MCQ Exam Strategy (50 Marks)' },
      { id: 'faqs', text: 'BEVAE-181 FAQs' },
    ],
    takeaway: '<strong>CRITICAL EXAM ALERT:</strong> Unlike almost all other IGNOU papers, the <strong>BEVAE-181 Term-End Exam is 100% Objective MCQ (50 Questions × 1 Mark, OMR Sheet, 2 Hours, NO Negative Marking!)</strong> — memorizing key facts, dates, acts, and definitions guarantees an easy pass!',
    quick_links: [
      { label: 'BEVAE-181 Assignment Page', href: '/subject/assignment/BEVAE-181/' },
      { label: 'BEVAE-181 PYQ Page', href: '/subject/pyq/BEVAE-181/' },
      { label: 'BEVAE-181 Study Material Page', href: '/subject/study-material/BEVAE-181/' },
      { label: 'Grade Card Calculator', href: '/grade-card-calculator/' },
    ],
    blocks: [{ type: 'html', code: `<h2 id="overview">Why Almost Every IGNOU UG Student Must Clear BEVAE-181</h2>
<p><strong>BEVAE-181 (Ability Enhancement Compulsory Course on Environmental Studies)</strong> is taken by lakhs of first-year IGNOU undergraduate students across <strong>BAG, BCOMG, BSCG, BCA_NEW, BBA, BAFSM, BAAPS, BBARIL, and BCOMAPS</strong>. Even though it is only 4 credits, it is compulsory—and because its Term-End Exam uses an <strong>OMR-based Multiple Choice Question (MCQ) format</strong>, it rewards precise factual revision from the IGNOU textbook rather than long essay writing.</p>

<h2 id="detailed-units">Detailed Notes from IGNOU Book Blocks 1 &amp; 2</h2>

<h3>Block 1, Unit 1 — Our Environment</h3>
<p>Understand the exact definition of <strong>environment</strong> (biotic living components + abiotic physical/chemical factors), the four interacting spheres (<em>lithosphere, hydrosphere, atmosphere, biosphere</em>), and the core human-environment approaches: <strong>determinism</strong>, <strong>possibilism</strong>, and <strong>sustainable development</strong> (popularized by the <strong>1987 Brundtland Report, "Our Common Future"</strong>—"meeting the needs of the present without compromising the ability of future generations to meet their own needs").</p>

<h3>Block 1, Unit 2 — Ecosystems</h3>
<p>This single unit generates <strong>6–10 MCQs in almost every BEVAE-181 exam</strong>! Memorize these facts cold:</p>
<ul>
  <li><strong>Term "Ecosystem":</strong> Coined by <strong>A.G. Tansley (1935)</strong>.</li>
  <li><strong>Trophic Levels &amp; 10% Law:</strong> Producers (autotrophs) → Primary consumers (herbivores) → Secondary consumers → Tertiary consumers + Decomposers. According to <strong>Lindeman's 10% Law</strong>, only ~10% of energy passes from one trophic level to the next.</li>
  <li><strong>Food Chains:</strong> Grazing food chain vs. Detritus food chain; interconnected chains form a Food Web.</li>
  <li><strong>Ecological Pyramids:</strong> Pyramid of Energy is <em>always upright</em>; Pyramid of Biomass can be inverted in aquatic ecosystems (phytoplankton vs. fish).</li>
  <li><strong>Ecological Succession:</strong> Primary (bare rock/new land, pioneer species like lichens) vs. Secondary (disturbed forest/farmland); final stable stage = <em>Climax Community</em>.</li>
</ul>

<h3>Block 1, Unit 3 — Major Ecosystems</h3>
<p>Distinguish India's major terrestrial and aquatic biomes clearly: <strong>Forest Ecosystems</strong> (Tropical Evergreen, Tropical Deciduous, Coniferous, Mangrove), <strong>Grasslands</strong> (Terai, Shola, Banni), <strong>Desert Ecosystems</strong> (Thar, Ladakh cold desert), and <strong>Aquatic Ecosystems</strong> (lentic standing water like lakes/ponds vs. lotic flowing water like rivers/streams, plus estuaries and coral reefs). Memorize <em>eutrophication</em> (excess nutrients → algal bloom → oxygen depletion) and <em>BOD</em> (Biological Oxygen Demand).</p>

<h3>Block 2, Unit 5 — Forest Resources &amp; Natural Resources</h3>
<p>Differentiate <strong>renewable</strong> (solar, wind, forests, fresh water) vs. <strong>non-renewable resources</strong> (coal, petroleum, minerals). Key forest MCQ targets include ecological functions (carbon sink, watershed protection, soil binding), causes of deforestation (shifting cultivation, mining, dams, agriculture), landmark conservation movements (<strong>Chipko Movement 1973, Appiko Movement 1983, Silent Valley</strong>), <strong>Joint Forest Management (JFM)</strong>, and Social Forestry.</p>

${buildResourceTable({ units: bevae181.sub.units, egyankoshUrl: bevae181.sub.egyankosh_url, assignments: bevae181.asg, pyqItems: bevae181.pyq, code: 'BEVAE-181' })}

<h2 id="mcq-strategy">BEVAE-181 Objective MCQ Exam Strategy (50 Marks)</h2>
<ol>
  <li><strong>Never leave a bubble blank!</strong> There is <strong>no negative marking</strong> in BEVAE-181 OMR exams — attempt all 50 questions carefully.</li>
  <li><strong>Memorize key Environmental Acts &amp; International Treaties:</strong> Wildlife Protection Act (1972), Water Act (1974), Forest Conservation Act (1980), Air Act (1981), Environment Protection Act (1986), Montreal Protocol (1987 — ozone), Kyoto Protocol (1997 — GHGs), Paris Agreement (2015).</li>
  <li><strong>Practice all 4 PYQs above before exam day:</strong> Exact factual questions (Brundtland Commission, Tansley, 10% Law, Ramsar Wetlands, hotspots in India) repeat frequently!</li>
  <li><strong>Fill the OMR sheet with a blue/black ballpoint pen only</strong> and double-check your Enrollment Number &amp; question booklet code.</li>
</ol>` }],
    faqs: [
      { q: 'Is the IGNOU BEVAE-181 exam MCQ or descriptive?', a: 'The BEVAE-181 Term-End Exam is an objective MCQ exam on an OMR sheet (50 questions, 50 marks, 2 hours, no negative marking).' },
      { q: 'Is there negative marking in BEVAE-181?', a: 'No! There is no negative marking, so always attempt every single question.' },
      { q: 'What are the passing marks for BEVAE-181?', a: 'For most UG programmes, you need at least 18 out of 50 (35%) in the TEE exam and 35% separately in the TMA Assignment.' },
    ],
  },
];

// Merge into data/posts.json
const postsPath = path.join(dataDir, 'posts.json');
const existingPosts = JSON.parse(await readFile(postsPath, 'utf8'));
const map = new Map();
for (const p of existingPosts) map.set(p.slug, p);
for (const p of m3Articles) map.set(p.slug, p);
const merged = [...map.values()].sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')) || b.id - a.id);
await writeFile(postsPath, `${JSON.stringify(merged, null, 2)}\n`);
console.log(`Updated data/posts.json: ${merged.length} total published articles (+${m3Articles.length} Milestone 3 subject deep-dives).`);

// Extract shell header/footer from src/pages/index.astro
const indexAstro = await readFile(path.join(srcPagesDir, 'index.astro'), 'utf8');
const idxHtml = Buffer.from(indexAstro.match(/Buffer\.from\('([^']+)',\s*'base64'\)/)[1], 'base64').toString('utf8');
const hs = idxHtml.indexOf('<!-- Main Sticky Header -->');
const he = idxHtml.indexOf('</header>', hs);
const fsPos = idxHtml.indexOf('<!-- SEO Silo Links & Main Footer -->');
const blogHeader = idxHtml.slice(hs, he + '</header>'.length)
  .replace('class="nav-link active"', 'class="nav-link "')
  .replace('href="/blog/" class="nav-link "', 'href="/blog/" class="nav-link active"');
const shellFooter = idxHtml.slice(fsPos);

const NEW_FAVICONS_HTML = `<!-- Brand Favicon & App Icons -->
    <link rel="icon" href="/favicon.ico" sizes="any">
    <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32x32.png">
    <link rel="icon" type="image/png" sizes="16x16" href="/assets/favicon-16x16.png">
    <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
    <link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png">
    <link rel="manifest" href="/site.webmanifest">
    <meta name="theme-color" content="#5B47F5">`;
const NON_BLOCKING_FA = `<link rel="preload" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
    <noscript><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"></noscript>`;

function renderBlogBlocks(post) {
  const parts = [];
  if (Array.isArray(post.blocks)) {
    for (const block of post.blocks) {
      if (block.type === 'heading') parts.push(`<${['h2','h3','h4'].includes(block.level)?block.level:'h2'}>${escapeHtml(block.text)}</${['h2','h3','h4'].includes(block.level)?block.level:'h2'}>`);
      else if (block.type === 'paragraph') parts.push(`<div class="el-paragraph">${block.content || ''}</div>`);
      else if (block.type === 'html') parts.push(block.code || '');
      else if (block.type === 'notice') parts.push(`<div class="el-notice el-notice-${['info','success','warning','danger'].includes(block.style)?block.style:'info'}"><strong><i class="fa-solid fa-circle-info"></i> ${escapeHtml(block.title || 'Important IGNOU Update')}</strong><p>${escapeHtml(block.text || '')}</p></div>`);
      else if (block.type === 'cta_app') parts.push(`<div class="el-app-cta"><div class="el-app-cta-content"><span class="badge badge-amber"><i class="fa-solid fa-star"></i> IGNOUS Official App</span><h3>${escapeHtml(block.title || 'Download IGNOUS Mobile App')}</h3><p>${escapeHtml(block.subtitle || '')}</p></div><a href="https://play.google.com/store/apps/details?id=com.amitonmission.ignou_free_materials" target="_blank" rel="noopener noreferrer" class="btn btn-amber btn-lg"><i class="fa-brands fa-google-play"></i> Get it on Google Play</a></div>`);
    }
  }
  return parts.join('\n');
}

// Rebuild ALL 36 static blog pages with enhanced Course + LearningResource + BlogPosting + BreadcrumbList + FAQPage Schema.org!
for (const post of merged.filter((p) => (p.status || 'published') === 'published')) {
  const slugDir = path.join(publicDir, 'blog', post.slug);
  await mkdir(slugDir, { recursive: true });
  const canonicalUrl = `https://ignous.in/blog/${encodeURIComponent(post.slug)}/`;
  const title = post.meta_title || `${post.title} | IGNOUS`;
  const description = post.meta_description || post.excerpt || '';
  const imageUrl = post.thumbnail || 'https://ignous.in/assets/logo.png';
  const datePublished = post.created_at || today;
  const dateModified = post.updated_at || datePublished;

  const tocHtml = Array.isArray(post.toc) && post.toc.length
    ? `<nav class="blog-toc" aria-label="Table of Contents"><div class="blog-toc-title"><i class="fa-solid fa-list-ul"></i> In This Guide</div><ol>${post.toc.map((t) => `<li><a href="#${escapeHtml(t.id)}">${escapeHtml(t.text)}</a></li>`).join('')}</ol></nav>`
    : '';
  const takeawayHtml = post.takeaway ? `<div class="blog-takeaway">${post.takeaway}</div>` : '';
  const quickLinksHtml = Array.isArray(post.quick_links) && post.quick_links.length
    ? `<div class="blog-cta-grid">${post.quick_links.map((ql) => `<a href="${escapeHtml(ql.href)}" class="blog-quick-link"><span>${escapeHtml(ql.label)}</span><i class="fa-solid fa-arrow-right"></i></a>`).join('')}</div>`
    : '';
  const faqsHtml = Array.isArray(post.faqs) && post.faqs.length
    ? `<h2 id="faqs">Frequently Asked Questions</h2><div class="el-faq-list">${post.faqs.map((f, idx) => `<details class="faq-item"${idx === 0 ? ' open' : ''}><summary>${escapeHtml(f.q)}</summary><div class="faq-body"><p>${escapeHtml(f.a)}</p></div></details>`).join('')}</div>`
    : '';
  const related = merged.filter((p) => p.slug !== post.slug).slice(0, 3);
  const relatedHtml = `<section class="related-posts-section"><h2>Keep Reading: More IGNOU Guides</h2><div class="grid-3 mt-3">${related.map((r) => `<article class="card" style="padding:18px;display:flex;flex-direction:column;justify-content:space-between;"><div><span class="badge badge-blue mb-2">${escapeHtml(r.category || 'IGNOU')}</span><h3 style="font-size:1rem;margin-bottom:8px;"><a href="/blog/${encodeURIComponent(r.slug)}/" style="color:var(--slate-900);">${escapeHtml(r.title)}</a></h3><p style="font-size:0.84rem;color:var(--slate-600);">${escapeHtml((r.excerpt || '').slice(0, 120))}...</p></div><a href="/blog/${encodeURIComponent(r.slug)}/" class="btn btn-outline btn-sm mt-3">Read Guide →</a></article>`).join('')}</div></section>`;

  const schemaGraph = [
    {
      '@type': 'BlogPosting',
      headline: post.title,
      description,
      image: imageUrl,
      datePublished,
      dateModified,
      author: { '@type': 'Organization', name: 'IGNOUS Editorial Team', url: 'https://ignous.in/about/' },
      publisher: { '@type': 'Organization', name: 'IGNOUS', url: 'https://ignous.in', logo: { '@type': 'ImageObject', url: 'https://ignous.in/assets/logo.png' } },
      mainEntityOfPage: canonicalUrl,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://ignous.in/' },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://ignous.in/blog/' },
        { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl },
      ],
    },
  ];
  // Add Course + LearningResource schema for subject-specific articles!
  if (post.subject_code && post.subject_code !== 'ALL') {
    schemaGraph.push({
      '@type': 'Course',
      courseCode: post.subject_code,
      name: `IGNOU ${post.subject_code}${post.course_name ? `: ${post.course_name}` : ''}`,
      description,
      provider: { '@type': 'CollegeOrUniversity', name: 'Indira Gandhi National Open University (IGNOU)', sameAs: 'https://www.ignou.ac.in/' },
    });
    schemaGraph.push({
      '@type': 'LearningResource',
      name: post.title,
      description,
      educationalLevel: 'Higher Education',
      learningResourceType: 'Study Guide',
      url: canonicalUrl,
      isAccessibleForFree: true,
      inLanguage: ['en-IN', 'hi-IN'],
    });
  }
  if (Array.isArray(post.faqs) && post.faqs.length) {
    schemaGraph.push({
      '@type': 'FAQPage',
      mainEntity: post.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    });
  }

  const pageHtml = `<!DOCTYPE html>
<html lang="en-IN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <meta name="keywords" content="${escapeHtml(post.keywords || 'IGNOU, IGNOUS, ignous.in')}">
    <meta name="author" content="IGNOUS (ignous.in)">
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
    <link rel="canonical" href="${canonicalUrl}">
    ${NEW_FAVICONS_HTML}
    <meta property="og:type" content="article">
    <meta property="og:site_name" content="IGNOUS - IGNOU Student Resource Hub">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:url" content="${canonicalUrl}">
    <meta property="og:image" content="${escapeHtml(imageUrl)}">
    <meta property="og:locale" content="en_IN">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(title)}">
    <meta name="twitter:description" content="${escapeHtml(description)}">
    <meta name="twitter:image" content="${escapeHtml(imageUrl)}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&amp;family=Plus+Jakarta+Sans:wght@600;700;800&amp;display=swap" rel="stylesheet">
    ${NON_BLOCKING_FA}
    <link rel="stylesheet" href="/assets/css/style.css?v=3.2">
    <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': schemaGraph })}</script>
</head>
<body data-static-article="true">
    ${blogHeader}
    <main id="main-content" class="section-pad" style="padding-top:26px;">
        <div class="container" style="max-width:980px;">
            <nav aria-label="Breadcrumb" class="breadcrumb-nav">
                <a href="/">Home</a><span>/</span><a href="/blog/">Blog</a><span>/</span><strong>${escapeHtml(post.subject_code && post.subject_code !== 'ALL' ? post.subject_code : (post.category || 'Guide'))}</strong>
            </nav>
            <article class="article-box">
                <div class="d-flex gap-2 flex-wrap align-center">
                    <span class="badge badge-blue">${escapeHtml(post.category || 'IGNOU Guide')}</span>
                    ${post.subject_code && post.subject_code !== 'ALL' ? `<span class="badge badge-amber">${escapeHtml(post.subject_code)}</span>` : ''}
                </div>
                <h1 class="mt-2" style="font-size:clamp(1.55rem,3vw,2.15rem);line-height:1.25;">${escapeHtml(post.title)}</h1>
                <div class="blog-meta-bar">
                    <span><i class="fa-regular fa-user"></i> IGNOUS Editorial Team</span>
                    <span><i class="fa-regular fa-calendar"></i> Updated ${escapeHtml(dateModified)}</span>
                    ${post.read_time ? `<span><i class="fa-regular fa-clock"></i> ${escapeHtml(post.read_time)}</span>` : ''}
                </div>
                ${post.thumbnail ? `<img class="blog-hero-img" src="${escapeHtml(post.thumbnail)}" alt="${escapeHtml(post.title)}" width="920" height="360" loading="eager">` : ''}
                ${takeawayHtml}
                ${quickLinksHtml}
                ${tocHtml}
                <div class="blog-content">
                    ${renderBlogBlocks(post)}
                    <div class="ad-container ad-placeholder-box ad-slot-inarticle" aria-label="Advertisement" style="margin:24px 0;"></div>
                    ${faqsHtml}
                </div>
                ${relatedHtml}
            </article>
        </div>
    </main>
    ${shellFooter}`;
  await writeFile(path.join(slugDir, 'index.html'), pageHtml);
}

// Pre-render all 36 blog cards statically on src/pages/blog/index.astro
const blogIndexPath = path.join(srcPagesDir, 'blog', 'index.astro');
const blogAstro = await readFile(blogIndexPath, 'utf8');
const blogM = blogAstro.match(/^---\r?\nconst html = Buffer\.from\('([^']+)',\s*'base64'\)\.toString\('utf8'\);\r?\n---/);
if (blogM) {
  let bHtml = Buffer.from(blogM[1], 'base64').toString('utf8');
  const cardsHtml = merged.filter((p) => (p.status || 'published') === 'published').map((post) => {
    const url = `/blog/${encodeURIComponent(post.slug)}/`;
    const thumb = post.thumbnail ? `<a href="${url}"><img src="${escapeHtml(post.thumbnail)}" alt="${escapeHtml(post.title)}" width="400" height="200" loading="lazy" style="width:100%;height:200px;object-fit:cover;"></a>` : '';
    return `<article class="card" style="padding:0;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;">
      <div>${thumb}<div style="padding:20px;">
        <div class="d-flex justify-between align-center mb-2">
          <span class="badge badge-blue">${escapeHtml(post.subject_code && post.subject_code !== 'ALL' ? post.subject_code : (post.category || 'IGNOU'))}</span>
          <small style="color:var(--slate-500);">${escapeHtml(post.created_at || '')}${post.read_time ? ` • ${escapeHtml(post.read_time)}` : ''}</small>
        </div>
        <h2 style="font-size:1.12rem;margin-bottom:8px;"><a href="${url}" style="color:var(--slate-900);">${escapeHtml(post.title)}</a></h2>
        <p style="font-size:0.88rem;color:var(--slate-600);">${escapeHtml(post.excerpt || '')}</p>
      </div></div>
      <div style="padding:0 20px 20px;"><a href="${url}" class="btn btn-primary btn-sm" style="width:100%;">Read Complete Article <i class="fa-solid fa-arrow-right"></i></a></div>
    </article>`;
  }).join('\n');
  bHtml = bHtml.replace(
    /(<div class="grid-3">)[\s\S]*?(<\/div>\s*<\/div>\s*<\/section>)/,
    `$1\n${cardsHtml}\n$2`,
  );
  await writeFile(blogIndexPath, blogAstro.replace(blogM[1], Buffer.from(bHtml, 'utf8').toString('base64')));
  console.log('Updated src/pages/blog/index.astro with all 36 static blog cards.');
}
console.log('Milestone 3 complete: 5 book-backed subject deep-dives + Course/LearningResource Schema.org built!');
