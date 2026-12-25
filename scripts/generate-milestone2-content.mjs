import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const postsPath = path.join(root, 'data', 'posts.json');
const today = '2026-12-25';

const existing = JSON.parse(await readFile(postsPath, 'utf8'));

const m2Articles = [
  {
    id: 17,
    title: 'IGNOU MSW (Master of Social Work) Guide 2026–27: Subjects, Assignments, Fieldwork & PYQs',
    slug: 'ignou-msw-ma-social-work-guide-assignments-pyq',
    type: 'post', category: 'Study Materials', programme: 'MSW', subject_code: 'ALL',
    thumbnail: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'Complete IGNOU MSW (MA Social Work) roadmap covering MSW-001 to MSW-016 theory papers, 2026–27 assignments, fieldwork journal rules, and verified PYQ PDF downloads.',
    meta_title: 'IGNOU MSW Guide 2026–27: Assignments, PYQ PDFs, Fieldwork & Study Material',
    meta_description: 'Download IGNOU MSW assignments 2026–27, previous year question papers (PYQ), and eGyanKosh study materials. Includes practical fieldwork journal tips for social work students.',
    keywords: 'msw assignment 2026, msw ignou assignment 2026, msw paper 2026, master in social work ignou, ignou msw syllabus, ignou social work study material',
    status: 'published', created_at: today, read_time: '6 min read', views: 0,
    toc: [
      { id: 'overview', text: 'About IGNOU MSW (Master of Social Work)' },
      { id: 'core-papers', text: 'Core Theory Papers & Fieldwork Component' },
      { id: 'downloads', text: 'MSW Assignments, PYQs & Study Material Links' },
      { id: 'fieldwork', text: 'How to Clear MSW Fieldwork (MSWL-001 / MSWL-002) Smoothly' },
      { id: 'faqs', text: 'MSW Student FAQs' },
    ],
    takeaway: '<strong>MSW Key Rule:</strong> Never leave your <strong>Fieldwork Practicum Journal</strong> until the last month — IGNOU requires concurrent fieldwork logs signed regularly by your approved supervisor, plus viva-voce clearance.',
    quick_links: [
      { label: 'Full MSW Programme Hub', href: '/programme/MSW/' },
      { label: 'MSW Assignments 2026–27', href: '/assignments/?programme=MSW' },
      { label: 'Search MSW PYQ PDFs', href: '/pyq/' },
      { label: 'Grade Card Calculator', href: '/grade-card-calculator/' },
    ],
    blocks: [{ type: 'html', code: `<h2 id="overview">About IGNOU MSW (Master of Social Work)</h2>
<p>IGNOU's <strong>Master of Social Work (MSW)</strong> is designed for students aiming for careers in NGOs, CSR departments, healthcare social work, community development, counseling, and government welfare missions. It blends academic social science theory with real-world community practice.</p>
<h2 id="core-papers">Core Theory Papers &amp; Fieldwork Component</h2>
<ul>
  <li><strong>Year 1 Core Courses:</strong> <code>MSW-001</code> (Origin &amp; Development of Social Work), <code>MSW-002</code> (Professional Social Work: Indian Perspectives), <code>MSW-003</code> (Basic Social Science Concepts), <code>MSW-004</code> (Social Work and Social Development), <code>MSW-005</code> (Social Work Practicum &amp; Supervision), <code>MSW-006</code> (Social Work Research), plus <code>MSWL-001</code> (Fieldwork Journal).</li>
  <li><strong>Year 2 Courses:</strong> Casework &amp; Groupwork (<code>MSW-007</code>, <code>MSW-008</code>), Community Organization (<code>MSW-009</code>), electives in HIV/AIDS, Counseling, or NGO Management, Dissertation (<code>MSWP-001</code>), and <code>MSWL-002</code> (Fieldwork).</li>
</ul>
<h2 id="downloads">MSW Assignments, PYQs &amp; Study Material Links</h2>
<ul>
  <li><a href="/programme/MSW/"><strong>IGNOU MSW Programme Hub</strong></a> — Browse all subject-wise PDFs in one place.</li>
  <li><a href="/assignments/?programme=MSW"><strong>MSW Assignments 2026–27</strong></a> — Check English &amp; Hindi medium TMA question papers and due dates.</li>
  <li><a href="/study-materials/?programme=MSW"><strong>MSW eGyanKosh Study Material PDFs</strong></a> — Free block-wise digital books.</li>
</ul>
<h2 id="fieldwork">How to Clear MSW Fieldwork Smoothly</h2>
<ol>
  <li>Get your Fieldwork Supervisor and Agency approved early through your Study Centre.</li>
  <li>Maintain neat <strong>concurrent visit reports</strong> (orientation visits, 45+ concurrent visits, individual &amp; group conferences, self-evaluation).</li>
  <li>Link theory (e.g., confidentiality, empathy, community mobilization) directly into your reflections — examiners love real examples!</li>
</ol>` }],
    faqs: [
      { q: 'Where can I download IGNOU MSW 2026–27 assignments?', a: 'Open ignous.in/programme/MSW/ or ignous.in/assignments/?programme=MSW to download verified MSW TMA question papers.' },
      { q: 'Is fieldwork mandatory in IGNOU MSW?', a: 'Yes, concurrent fieldwork journals (MSWL-001 & MSWL-002) and viva-voce are mandatory alongside theory exams and assignments.' },
    ],
  },
  {
    id: 18,
    title: 'IGNOU MSO (MA Sociology) Complete Guide: MSO-001 to MSO-004, Assignments 2026–27 & PYQs',
    slug: 'ignou-mso-ma-sociology-guide-assignments-pyq',
    type: 'post', category: 'PYQ', programme: 'MSO', subject_code: 'MSO-001',
    thumbnail: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'Everything IGNOU MSO (MA Sociology) students need: MSO-001, MSO-002, MSO-003, MSO-004 assignments 2026–27, PYQ PDFs, thinker revision strategy, and UPSC Sociology overlap.',
    meta_title: 'IGNOU MSO (MA Sociology) Assignments 2026–27, PYQs & Study Material PDF',
    meta_description: 'Download IGNOU MSO previous year question papers (PYQ), 2026–27 assignments & eGyanKosh study materials for MSO-001, MSO-002, MSO-003, MSO-004 & 2nd year MSOE papers.',
    keywords: 'ignou mso, ignou mso pyq, mso 101 previous year question paper, mso 2nd year assignment 2026, ma sociology ignou, mso 001 question papers',
    status: 'published', created_at: today, read_time: '6 min read', views: 0,
    toc: [
      { id: 'overview', text: 'MSO Year 1 & Year 2 Overview' },
      { id: 'core-links', text: 'Direct Subject Links (MSO-001 to MSO-004)' },
      { id: 'thinkers', text: 'How to Score 70%+ Using Sociological Thinkers' },
      { id: 'faqs', text: 'FAQs' },
    ],
    takeaway: '<strong>MSO Distinction Formula:</strong> Pair every topic with <strong>2 classic/modern thinkers</strong> (Marx, Weber, Durkheim, Parsons, Merton, Srinivas, Ambedkar, Andre Beteille) plus <strong>1 contemporary Indian social example</strong>.',
    quick_links: [
      { label: 'Full MSO Programme Hub', href: '/programme/MSO/' },
      { label: 'MSO-001 PYQ PDFs', href: '/subject/pyq/MSO-001/' },
      { label: 'MSO-004 PYQ PDFs', href: '/subject/pyq/MSO-004/' },
      { label: 'MSO Assignments 2026–27', href: '/assignments/?programme=MSO' },
    ],
    blocks: [{ type: 'html', code: `<h2 id="overview">MSO Year 1 &amp; Year 2 Overview</h2>
<p><strong>MSO (Master of Arts in Sociology)</strong> is one of IGNOU's most searched programmes — especially among working professionals and UPSC Sociology optional aspirants. Its eGyanKosh books are widely recommended even outside IGNOU for crisp conceptual clarity.</p>
<h2 id="core-links">Direct Subject Links (MSO-001 to MSO-004)</h2>
<ul>
  <li><a href="/subject/pyq/MSO-001/"><strong>MSO-001 — Sociological Theories and Concepts</strong></a> (<a href="/subject/assignment/MSO-001/">Assignment</a> | <a href="/subject/study-material/MSO-001/">Books</a>)</li>
  <li><a href="/subject/pyq/MSO-002/"><strong>MSO-002 — Research Methodologies and Methods</strong></a> (<a href="/subject/assignment/MSO-002/">Assignment</a> | <a href="/subject/study-material/MSO-002/">Books</a>)</li>
  <li><a href="/subject/pyq/MSO-003/"><strong>MSO-003 — Sociology of Development</strong></a> (<a href="/subject/assignment/MSO-003/">Assignment</a> | <a href="/subject/study-material/MSO-003/">Books</a>)</li>
  <li><a href="/subject/pyq/MSO-004/"><strong>MSO-004 — Sociology in India</strong></a> (<a href="/subject/assignment/MSO-004/">Assignment</a> | <a href="/subject/study-material/MSO-004/">Books</a>)</li>
</ul>
<p>Year 2 electives (<code>MSOE-001</code> to <code>MSOE-004</code>, <code>MPA-016</code>, <code>MPS-003</code>) are all indexed inside our <a href="/programme/MSO/"><strong>IGNOU MSO Programme Hub</strong></a>.</p>
<h2 id="thinkers">How to Score 70%+ Using Sociological Thinkers</h2>
<ol>
  <li><strong>Avoid generic "essay writing":</strong> Frame every argument through sociological perspectives — Functionalist, Conflict, Symbolic Interactionist, or Feminist.</li>
  <li><strong>Master MSO-002 concepts early:</strong> Positivism, Participant Observation, Survey Sampling, Quantitative vs. Qualitative debate repeat in virtually every exam.</li>
  <li><strong>Practice Section I &amp; Section II balance:</strong> Always check the question paper instruction requiring a minimum number of answers per section.</li>
</ol>` }],
    faqs: [
      { q: 'Where can I download IGNOU MSO previous year question papers?', a: 'Open ignous.in/programme/MSO/ or search MSO-001 through MSO-004 on ignous.in/pyq/ for verified June & December TEE PDFs.' },
      { q: 'Are IGNOU MSO notes good for UPSC Sociology optional?', a: 'Yes, MSO-001 (Thinkers) and MSO-004 (Sociology in India) align closely with UPSC Sociology Papers I and II.' },
    ],
  },
  {
    id: 19,
    title: 'IGNOU M.Com Guide 2026–27: Subject List, MCO-01 to MCO-24 Assignments, PYQs & MCOP-001',
    slug: 'ignou-mcom-subjects-assignments-pyq-synopsis-guide',
    type: 'post', category: 'Assignments', programme: 'MCOM', subject_code: 'MCO-01',
    thumbnail: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'Complete IGNOU M.Com (Semester mode) guide: full subject list, MCO-01, MCO-04, MCO-22, MCO-15 assignments 2026–27, PYQ PDFs, and MCOP-001 project synopsis tips.',
    meta_title: 'IGNOU M.Com Subjects, Assignments 2026–27, PYQ PDFs & MCOP-001 Guide',
    meta_description: 'Download IGNOU M.Com assignments, PYQ question papers & study materials for MCO-01 to MCO-24 and MCOP-001 project. Clear semester-wise subject list included.',
    keywords: 'ignou mcom assignment, mcom ignou subjects, ignou mcom pyq, mco 04 ignou assignment 2026, mco 22 previous question papers, mcop 001, ignou mcom synopsis',
    status: 'published', created_at: today, read_time: '6 min read', views: 0,
    toc: [
      { id: 'semesters', text: 'IGNOU M.Com Semester-Wise Subject List' },
      { id: 'downloads', text: 'Direct PDF Links (Assignments, PYQs & Books)' },
      { id: 'project', text: 'MCOP-001 Project Synopsis & Viva Tips' },
      { id: 'faqs', text: 'FAQs' },
    ],
    takeaway: '<strong>M.Com Exam Tip:</strong> Numerical papers like <code>MCO-03</code> (Research/Stats), <code>MCO-05</code> (Accounting), and <code>MCO-07</code> (Financial Management) award full step marks — always show formulas and neat working tables!',
    quick_links: [
      { label: 'Full MCOM Programme Hub', href: '/programme/MCOM/' },
      { label: 'MCOM Assignments 2026–27', href: '/assignments/?programme=MCOM' },
      { label: 'MCO-04 Subject Hub', href: '/subject/assignment/MCO-04/' },
      { label: 'Grade Card Calculator', href: '/grade-card-calculator/' },
    ],
    blocks: [{ type: 'html', code: `<h2 id="semesters">IGNOU M.Com Semester-Wise Subject List</h2>
<p>IGNOU's updated <strong>Master of Commerce (M.Com)</strong> runs on a 4-semester structure blending management, accounting, economics, international trade, and a mandatory project:</p>
<ul>
  <li><strong>Semester 1:</strong> <code>MCO-01</code> (Organization Theory &amp; Behaviour), <code>MCO-04</code> (Business Environment), <code>MCO-05</code> (Accounting for Managerial Decisions), <code>MCO-21</code> (Managerial Economics).</li>
  <li><strong>Semester 2:</strong> <code>MCO-06</code> (Marketing Management), <code>MCO-22</code> (Quantitative Analysis for Managerial Applications), <code>MCO-23</code> (Strategic Management), <code>MCO-24</code> (Business Ethics &amp; CSR).</li>
  <li><strong>Semester 3:</strong> <code>MCO-03</code> (Research Methodology &amp; Statistical Analysis), <code>MCO-07</code> (Financial Management), <code>IBO-01</code> (International Business Environment), <code>IBO-06</code> (International Business Finance).</li>
  <li><strong>Semester 4:</strong> <code>IBO-02</code> (International Marketing), <code>IBO-03</code> (India's Foreign Trade), <code>IBO-04</code> (Export-Import Procedures), <code>IBO-05</code> (International Marketing Logistics), <code>MCOP-001</code> (Project Work).</li>
</ul>
<h2 id="downloads">Direct PDF Links (Assignments, PYQs &amp; Books)</h2>
<p>Grab every verified PDF directly from <a href="/programme/MCOM/"><strong>IGNOU M.Com Programme Hub</strong></a> or search individual codes like <code>MCO-04</code>, <code>MCO-15</code>, and <code>MCO-22</code> on <a href="/pyq/">IGNOUS PYQ Hub</a>.</p>
<h2 id="project">MCOP-001 Project Synopsis &amp; Viva Tips</h2>
<ol>
  <li>Pick a clear finance, marketing, HR, or CSR topic with real survey or financial-statement data (avoid overly broad topics).</li>
  <li>Include problem statement, objectives, sample size, research methodology, and draft questionnaire in your synopsis before submitting to your Regional Centre.</li>
  <li>Save soft copies of your approved synopsis + guide bio-data + approval letter to attach inside your final bound project report.</li>
</ol>` }],
    faqs: [
      { q: 'Is IGNOU M.Com semester-wise or annual?', a: 'The latest IGNOU M.Com curriculum is semester-wise across 4 semesters (2 years minimum).' },
      { q: 'Where can I get IGNOU M.Com solved/question paper PDFs?', a: 'Visit ignous.in/programme/MCOM/ for verified M.Com assignments, PYQs, and eGyanKosh study materials.' },
    ],
  },
  {
    id: 20,
    title: 'IGNOU MAEC / MEC (MA Economics) Guide: MEC-101, 102, 104, 203 PYQs & Assignments',
    slug: 'ignou-maec-mec-ma-economics-guide-pyq-notes',
    type: 'post', category: 'PYQ', programme: 'MAEC', subject_code: 'MEC-101',
    thumbnail: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'Complete guide for IGNOU MA Economics (MAEC / MEC) students: core papers, numerical prep for Microeconomics, Macroeconomics & Quantitative Methods, PYQs & 2026–27 assignments.',
    meta_title: 'IGNOU MAEC / MEC (MA Economics) PYQ Papers, Assignments 2026–27 & Study Guide',
    meta_description: 'Download IGNOU MA Economics (MAEC/MEC) previous year question papers and assignments for MEC-101, MEC-102, MEC-104, MEC-203 & more.',
    keywords: 'maec, ignou maec assignment 2026, mec ignou, ignou ma economics previous year question paper, mec 102 june 2026 question paper, mec 203 june 2026 question paper',
    status: 'published', created_at: today, read_time: '5 min read', views: 0,
    toc: [
      { id: 'overview', text: 'MAEC (New NEP/Semester) vs. Old MEC Codes' },
      { id: 'prep-tips', text: 'How to Score Well in Quantitative Economics Papers' },
      { id: 'downloads', text: 'Direct Links for MAEC/MEC Materials' },
      { id: 'faqs', text: 'FAQs' },
    ],
    takeaway: '<strong>Economics Scoring Secret:</strong> Draw clean, labeled <strong>graphs (axes, curves, equilibrium points, shifts)</strong> on every Micro/Macro question — visual rigor adds instant credibility and marks.',
    quick_links: [
      { label: 'MAEC Programme Hub', href: '/programme/MAEC/' },
      { label: 'MEC-101 PYQ PDFs', href: '/subject/pyq/MEC-101/' },
      { label: 'MEC-102 PYQ PDFs', href: '/subject/pyq/MEC-102/' },
      { label: 'MAEC Assignments 2026–27', href: '/assignments/?programme=MAEC' },
    ],
    blocks: [{ type: 'html', code: `<h2 id="overview">MAEC vs. Old MEC Codes</h2>
<p><strong>MAEC</strong> is IGNOU's updated semester-wise <strong>Master of Arts in Economics</strong> programme (succeeding the older annual <strong>MEC</strong> structure). Many core foundations — Microeconomic Analysis, Macroeconomic Analysis, Quantitative Methods, Growth &amp; Development, and Econometrics — remain closely aligned.</p>
<h2 id="prep-tips">How to Score Well in Quantitative Economics Papers</h2>
<ol>
  <li><strong>Practice derivations step by step:</strong> Lagrangian optimization, IS-LM equilibrium shifts, Solow growth model steady-state equations, and elasticity formulas repeat almost every session.</li>
  <li><strong>Always check calculator permission:</strong> Review the front box of past papers on <a href="/pyq/">IGNOUS PYQ Hub</a> to confirm whether a non-programmable calculator is allowed for your paper.</li>
  <li><strong>Mix diagrams + economic intuition:</strong> Never leave a mathematical equation unexplained — add 2 lines stating what the result means in the real economy.</li>
</ol>
<h2 id="downloads">Direct Links for MAEC/MEC Materials</h2>
<ul>
  <li><a href="/programme/MAEC/"><strong>IGNOU MAEC Programme Hub</strong></a> — Browse all indexed MA Economics papers, assignments &amp; eGyanKosh units.</li>
  <li><a href="/assignments/?programme=MAEC"><strong>MAEC Assignments 2026–27 PDFs</strong></a></li>
  <li><a href="/subject/pyq/MEC-101/"><strong>MEC-101 PYQs</strong></a> | <a href="/subject/pyq/MEC-102/"><strong>MEC-102 PYQs</strong></a> | <a href="/subject/pyq/MEC-203/"><strong>MEC-203 PYQs</strong></a></li>
</ul>` }],
    faqs: [
      { q: 'Where can I download MEC-101, MEC-102, and MEC-203 question papers?', a: 'Use the dedicated subject PYQ pages on IGNOUS (e.g., ignous.in/subject/pyq/MEC-102/) to download verified June and December TEE PDFs.' },
    ],
  },
  {
    id: 21,
    title: 'IGNOU MEG (MA English) Complete Guide: MEG-01 to MEG-18 Assignments 2026–27 & PYQs',
    slug: 'ignou-meg-ma-english-assignments-pyq-guide',
    type: 'post', category: 'Assignments', programme: 'MEG', subject_code: 'MEG-01',
    thumbnail: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'Complete IGNOU MEG (Master of Arts in English) guide covering MEG-01, MEG-02, MEG-05, MEG-08, MEG-10, MEG-18 assignments 2026–27, PYQ PDFs, and literary criticism tips.',
    meta_title: 'IGNOU MEG (MA English) Assignments 2026–27, PYQ PDFs & Study Guide',
    meta_description: 'Download IGNOU MEG assignments 2026–27, previous year question papers & study materials for MEG-01 British Poetry, MEG-02 British Drama, MEG-08, MEG-10 & MEG-18.',
    keywords: 'ignou meg, meg 01 assignment 2026-27, meg 02 assignment 2026-27, ignou meg pyq, meg 10 previous question papers, ignou assignment ma english 2026',
    status: 'published', created_at: today, read_time: '6 min read', views: 0,
    toc: [
      { id: 'overview', text: 'MEG Programme Structure & Compulsory Papers' },
      { id: 'popular-papers', text: 'Direct Links for Popular MEG Courses' },
      { id: 'rtw-strategy', text: 'How to Score Full Marks in Reference-to-Context (RTC)' },
      { id: 'faqs', text: 'FAQs' },
    ],
    takeaway: '<strong>MEG Top Tip:</strong> In <code>MEG-01</code> (British Poetry), always recognize the stanza\'s poet, poem, meter/tone, and historical movement (Metaphysical, Romantic, Victorian, Modern) — RTC questions alone decide first division!',
    quick_links: [
      { label: 'Full MEG Programme Hub', href: '/programme/MEG/' },
      { label: 'MEG-01 Assignment & PYQ', href: '/subject/assignment/MEG-01/' },
      { label: 'MEG-02 Assignment & PYQ', href: '/subject/assignment/MEG-02/' },
      { label: 'MEG Assignments 2026–27', href: '/assignments/?programme=MEG' },
    ],
    blocks: [{ type: 'html', code: `<h2 id="overview">MEG Programme Structure &amp; Compulsory Papers</h2>
<p>IGNOU's <strong>MEG (Master of Arts in English)</strong> is one of the largest English literature postgraduate cohorts in India. Compulsory core courses include <code>MEG-01</code> (British Poetry), <code>MEG-02</code> (British Drama), <code>MEG-03</code> (British Novel), <code>MEG-04</code> (Aspects of Language), and <code>MEG-05</code> (Literary Criticism &amp; Theory), alongside rich electives like <code>MEG-06</code> (American Literature), <code>MEG-07</code> (Indian English Literature), <code>MEG-08</code> (New Literatures in English), <code>MEG-10</code> (English Studies in India), <code>MEG-14</code> (Contemporary Indian Literature), and <code>MEG-18</code> (American Poetry).</p>
<h2 id="popular-papers">Direct Links for Popular MEG Courses</h2>
<ul>
  <li><a href="/subject/assignment/MEG-01/"><strong>MEG-01</strong></a> (<a href="/subject/pyq/MEG-01/">PYQ</a> | <a href="/subject/study-material/MEG-01/">Books</a>)</li>
  <li><a href="/subject/assignment/MEG-02/"><strong>MEG-02</strong></a> (<a href="/subject/pyq/MEG-02/">PYQ</a> | <a href="/subject/study-material/MEG-02/">Books</a>)</li>
  <li><a href="/subject/assignment/MEG-08/"><strong>MEG-08</strong></a> (<a href="/subject/pyq/MEG-08/">PYQ</a>)</li>
  <li><a href="/subject/assignment/MEG-10/"><strong>MEG-10</strong></a> (<a href="/subject/pyq/MEG-10/">PYQ</a>)</li>
  <li><a href="/subject/assignment/MEG-18/"><strong>MEG-18</strong></a> (<a href="/subject/pyq/MEG-18/">PYQ</a>)</li>
</ul>
<h2 id="rtw-strategy">How to Score Full Marks in Reference-to-Context (RTC)</h2>
<ol>
  <li><strong>Reference:</strong> Exact poem/play title, author name, and literary period.</li>
  <li><strong>Context:</strong> Who is speaking, to whom, and what triggers these lines.</li>
  <li><strong>Explanation:</strong> Unpack imagery, irony, metaphor, and philosophical argument.</li>
  <li><strong>Critical Comment:</strong> Add 2–3 lines on meter, diction, literary device, or critical reception (e.g., Eliot's "objective correlative" or Donne's metaphysical conceit).</li>
</ol>` }],
    faqs: [
      { q: 'Where can I download MEG-01 and MEG-02 2026–27 assignment question papers?', a: 'Visit ignous.in/programme/MEG/ or ignous.in/assignments/?programme=MEG for verified MEG TMA PDFs.' },
    ],
  },
  {
    id: 22,
    title: 'IGNOU BSCM & BSCG Full Form, Subjects, Assignments 2026–27, Practicals & PYQ Guide',
    slug: 'ignou-bscm-bscg-full-form-subjects-assignments-pyq',
    type: 'post', category: 'Study Materials', programme: 'BSCM', subject_code: 'ALL',
    thumbnail: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'Confused between IGNOU BSCM and BSCG? Learn exact full forms, subject combinations (Botany, Zoology, Chemistry, Physics, Maths), lab practical rules, assignments 2026–27 & PYQs.',
    meta_title: 'IGNOU BSCM & BSCG Full Form, Subjects, Assignments 2026–27 & PYQ PDFs',
    meta_description: 'Clear guide to IGNOU BSCM (FYUP) vs BSCG (CBCS): full forms, discipline choices, practical lab attendance rules, assignment downloads & previous year question papers.',
    keywords: 'bscm, bscm full form in ignou, bscg full form, ignou bscm assignment 2026, bscm ignou, bscg ignou, ignou assignment bscm 2026',
    status: 'published', created_at: today, read_time: '5 min read', views: 0,
    toc: [
      { id: 'full-forms', text: 'BSCM vs. BSCG Full Form & Difference' },
      { id: 'practicals', text: 'How IGNOU Science Lab Practicals Work' },
      { id: 'downloads', text: 'Direct PDF Links (BSCM & BSCG)' },
      { id: 'faqs', text: 'FAQs' },
    ],
    takeaway: '<strong>Quick Answer:</strong> <strong>BSCM</strong> = Bachelor of Science (Multidisciplinary — new FYUP/NEP programme). <strong>BSCG</strong> = Bachelor of Science (General — older CBCS programme). Always match your exact programme code when downloading assignments!',
    quick_links: [
      { label: 'BSCM Programme Hub', href: '/programme/BSCM/' },
      { label: 'BSCG Programme Hub', href: '/programme/BSCG/' },
      { label: 'BSCM Assignments 2026–27', href: '/assignments/?programme=BSCM' },
      { label: 'BSCG Assignments 2026–27', href: '/assignments/?programme=BSCG' },
    ],
    blocks: [{ type: 'html', code: `<h2 id="full-forms">BSCM vs. BSCG Full Form &amp; Difference</h2>
<ul>
  <li><strong>BSCM (Bachelor of Science — Multidisciplinary):</strong> Offered under IGNOU's NEP-aligned Four-Year Undergraduate Programme (FYUP), giving students flexible exit options (Certificate / Diploma / 3-year Degree / 4-year Honours).</li>
  <li><strong>BSCG (Bachelor of Science — General):</strong> Earlier 3-year CBCS undergraduate degree structured across 6 semesters with 3 chosen science disciplines (e.g., Physics, Chemistry, Maths or Botany, Zoology, Chemistry).</li>
</ul>
<h2 id="practicals">How IGNOU Science Lab Practicals Work</h2>
<p>In both BSCM and BSCG, lab courses (ending in <code>L</code>, e.g. <code>BCHCL-132</code>, <code>BPHCL-132</code>, <code>BBYCL-132</code>) are <strong>separate mandatory credits</strong>:</p>
<ol>
  <li>Track your Regional Centre's website regularly for <strong>practical schedule notices</strong> — lab slots fill quickly!</li>
  <li>Maintain a clean lab record notebook with diagrams, observations, error calculations, and dates.</li>
  <li>Remember: you usually need <strong>minimum 75% attendance</strong> in the scheduled lab sessions to sit for the unguided practical exam.</li>
</ol>
<h2 id="downloads">Direct PDF Links (BSCM &amp; BSCG)</h2>
<ul>
  <li><a href="/programme/BSCM/"><strong>IGNOU BSCM Programme Hub</strong></a> | <a href="/assignments/?programme=BSCM">BSCM Assignments 2026–27</a></li>
  <li><a href="/programme/BSCG/"><strong>IGNOU BSCG Programme Hub</strong></a> | <a href="/assignments/?programme=BSCG">BSCG Assignments 2026–27</a></li>
</ul>` }],
    faqs: [
      { q: 'What is the full form of BSCM in IGNOU?', a: 'BSCM stands for Bachelor of Science (Multidisciplinary), IGNOU\'s FYUP/NEP-aligned undergraduate science programme.' },
      { q: 'Are practicals compulsory in IGNOU BSCM and BSCG?', a: 'Yes, all laboratory courses carrying practical credits must be attended at your designated Study Centre and cleared separately.' },
    ],
  },
  {
    id: 23,
    title: 'IGNOU B.Ed Guide 2026–27: Study Material (Hindi/English), Assignments & PYQ PDFs',
    slug: 'ignou-bed-study-material-assignments-pyq-guide',
    type: 'post', category: 'Study Materials', programme: 'B.ED', subject_code: 'ALL',
    thumbnail: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'Complete IGNOU B.Ed guide covering BES core subjects, Hindi & English study material PDFs, 2026–27 assignments, school internship & workshop tips, and PYQ downloads.',
    meta_title: 'IGNOU B.Ed Study Material (Hindi & English), Assignments 2026–27 & PYQ PDF',
    meta_description: 'Download IGNOU B.Ed assignments, eGyanKosh study materials (Hindi & English), and previous year question papers. Practical internship & workshop checklist included.',
    keywords: 'ignou bed assignment 2026, ignou bed study material, ignou b ed study material in hindi pdf, ignou bed notes, b ed assignments free download, ignou b.ed previous year question paper',
    status: 'published', created_at: today, read_time: '5 min read', views: 0,
    toc: [
      { id: 'overview', text: 'IGNOU B.Ed Structure (Theory + Practical + Workshops)' },
      { id: 'downloads', text: 'Direct Links for B.Ed PDFs' },
      { id: 'workshops', text: 'School Internship & Workshop Attendance Rules' },
      { id: 'faqs', text: 'FAQs' },
    ],
    takeaway: '<strong>B.Ed Essential:</strong> Workshops (<code>BESL-131</code> / <code>BESL-132</code>) carry compulsory attendance — missing even 1 day can push your completion back by a full year, so confirm your RC workshop calendar early!',
    quick_links: [
      { label: 'Full B.ED Programme Hub', href: '/programme/B.ED/' },
      { label: 'B.Ed Assignments 2026–27', href: '/assignments/?programme=B.ED' },
      { label: 'Hindi Study Materials', href: '/study-materials/?lang=Hindi' },
      { label: 'Grade Card Calculator', href: '/grade-card-calculator/' },
    ],
    blocks: [{ type: 'html', code: `<h2 id="overview">IGNOU B.Ed Structure (Theory + Practical + Workshops)</h2>
<p>IGNOU's <strong>Bachelor of Education (B.Ed)</strong> is tailored for in-service teachers with NCTE-recognized face-to-face teacher education diplomas. Core courses include childhood &amp; growing up (<code>BES-121</code>), contemporary India &amp; education (<code>BES-122</code>), learning &amp; teaching (<code>BES-123</code>), language across the curriculum (<code>BES-124</code>), understanding disciplines (<code>BES-125</code>), pedagogy electives, and mandatory school internships.</p>
<h2 id="downloads">Direct Links for B.Ed PDFs</h2>
<ul>
  <li><a href="/programme/B.ED/"><strong>IGNOU B.Ed Programme Hub</strong></a> — Browse all indexed B.Ed course codes, assignments &amp; PYQs.</li>
  <li><a href="/assignments/?programme=B.ED"><strong>B.Ed Assignment Question Papers 2026–27</strong></a></li>
  <li><a href="/study-materials/?lang=Hindi"><strong>B.Ed / IGNOU Hindi Medium Study Material PDFs</strong></a></li>
</ul>
<h2 id="workshops">School Internship &amp; Workshop Attendance Rules</h2>
<ol>
  <li>Complete all lesson plans neatly before your mentor's observation visits.</li>
  <li>Maintain separate files for Internship I, Internship II, micro-teaching logs, and action research reports.</li>
  <li>Verify workshop dates directly on your assigned Regional Centre website (check <a href="/rc-centres/">IGNOU RC Centres Directory</a>).</li>
</ol>` }],
    faqs: [
      { q: 'Where can I download IGNOU B.Ed study material in Hindi and English?', a: 'Open ignous.in/programme/B.ED/ or ignous.in/study-materials/ and filter by language to access free eGyanKosh PDF blocks.' },
    ],
  },
  {
    id: 24,
    title: 'IGNOU DECE Guide 2026–27: DECE-01, DECE-02, DECE-03 Assignments, Project Work & PYQs',
    slug: 'ignou-dece-diploma-assignments-project-guide',
    type: 'post', category: 'Assignments', programme: 'DECE', subject_code: 'DECE-01',
    thumbnail: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'Complete IGNOU DECE (Diploma in Early Childhood Care & Education) guide: DECE-01, DECE-02, DECE-03 assignments 2026–27, Odia/Hindi/English PDFs, DECE-04 project tips & PYQs.',
    meta_title: 'IGNOU DECE Guide: DECE-01, DECE-02, DECE-03 Assignments 2026–27 & PYQ PDFs',
    meta_description: 'Download IGNOU DECE-01, DECE-02 & DECE-03 assignment question papers (English, Hindi & Odia) and PYQs. Includes practical tips for DECE-04 preschool project work.',
    keywords: 'dece 2 assignment, dece 3 assignment question paper 2026, dece odia assignment pdf, dece question paper 2026 pdf download, ignou dece project guide',
    status: 'published', created_at: today, read_time: '5 min read', views: 0,
    toc: [
      { id: 'overview', text: 'DECE Courses (DECE-01 to DECE-04)' },
      { id: 'downloads', text: 'Direct PDF Links for DECE' },
      { id: 'project', text: 'How to Complete DECE-04 Project Without Rejection' },
      { id: 'faqs', text: 'FAQs' },
    ],
    takeaway: '<strong>DECE-04 Project Warning:</strong> Always attach your <strong>original preschool guide certificate, daily activity plan logs, and genuine photographs</strong> of children/activities (avoid copied PDFs — IGNOU rejects duplicate project files!).',
    quick_links: [
      { label: 'DECE-002 Assignment Hub', href: '/subject/assignment/DECE-002/' },
      { label: 'DECE-003 Assignment Hub', href: '/subject/assignment/DECE-003/' },
      { label: 'DECE Programme Hub', href: '/programme/DECE/' },
      { label: 'Browse All PYQs', href: '/pyq/' },
    ],
    blocks: [{ type: 'html', code: `<h2 id="overview">DECE Courses (DECE-01 to DECE-04)</h2>
<p><strong>DECE (Diploma in Early Childhood Care and Education)</strong> is one of IGNOU's most popular diplomas for preschool teachers, Anganwadi workers, and early-childhood educators — available in English, Hindi, and select regional mediums.</p>
<ul>
  <li><strong>DECE-01:</strong> Organizing Child Care Services</li>
  <li><strong>DECE-02:</strong> Child Health and Nutrition</li>
  <li><strong>DECE-03:</strong> Services and Programmes for Children</li>
  <li><strong>DECE-04:</strong> Project Work (Working with Young Children in a Pre-School Setting)</li>
</ul>
<h2 id="downloads">Direct PDF Links for DECE</h2>
<ul>
  <li><a href="/programme/DECE/"><strong>IGNOU DECE Programme Hub</strong></a> — Browse all indexed DECE PDFs together.</li>
  <li><a href="/subject/assignment/DECE-002/"><strong>DECE-002 Assignment 2026–27</strong></a> | <a href="/subject/assignment/DECE-003/"><strong>DECE-003 Assignment 2026–27</strong></a></li>
  <li><a href="/assignments/?programme=DECE"><strong>Search All DECE Assignments (English/Hindi/Odia)</strong></a></li>
</ul>
<h2 id="project">How to Complete DECE-04 Project Without Rejection</h2>
<ol>
  <li>Complete all <strong>three phases</strong> carefully: Phase 1 (Observation of preschool guide), Phase 2 (Planning &amp; conducting activities), Phase 3 (Conducting full preschool sessions independently).</li>
  <li>Write your own activity reports in simple, honest language — evaluators specifically look for real observations rather than textbook paragraphs.</li>
  <li>Submit with the required Annexure sheets signed &amp; stamped by the preschool principal/guide.</li>
</ol>` }],
    faqs: [
      { q: 'Where can I download DECE-02 and DECE-03 assignment question papers?', a: 'Open ignous.in/subject/assignment/DECE-002/ and ignous.in/subject/assignment/DECE-003/ for verified TMA PDFs.' },
    ],
  },
  {
    id: 25,
    title: 'IGNOU PGDCA_NEW & MSCIS Guide 2026–27: Subjects, MCS PYQs, Assignments & Practicals',
    slug: 'ignou-pgdca-new-mscis-guide-subjects-pyq',
    type: 'post', category: 'PYQ', programme: 'PGDCA_NEW', subject_code: 'MCS-201',
    thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'Complete IGNOU PGDCA_NEW & MSCIS (M.Sc Information Security) roadmap: MCS-201, MCS-202, MCS-203, practical lab exams, assignments 2026–27 & PYQ downloads.',
    meta_title: 'IGNOU PGDCA_NEW & MSCIS Guide: Subjects, MCS PYQs & Assignments 2026–27',
    meta_description: 'Download IGNOU PGDCA_NEW & MSCIS assignments, PYQ PDFs & study materials for MCS-201, MCS-202, MCS-203, MSE-031 & lab practical tips.',
    keywords: 'pgdca from ignou, ignou pgdca books pdf, mscis, ignou mscis program guide, mcs202 pyq, ignou mscis assignment 2026',
    status: 'published', created_at: today, read_time: '5 min read', views: 0,
    toc: [
      { id: 'pgdca', text: 'PGDCA_NEW Semester Overview' },
      { id: 'mscis', text: 'MSCIS (M.Sc Information Security) Highlights' },
      { id: 'downloads', text: 'Direct PDF Links' },
      { id: 'faqs', text: 'FAQs' },
    ],
    takeaway: '<strong>Tech Exam Tip:</strong> For IGNOU computer lab exams (<code>MCSL</code> courses), practice writing clean compilable syntax by hand on paper AND bring a neat printed lab record file — viva questions almost always come straight from your lab exercises!',
    quick_links: [
      { label: 'PGDCA_NEW Programme Hub', href: '/programme/PGDCA_NEW/' },
      { label: 'MSCIS Programme Hub', href: '/programme/MSCIS/' },
      { label: 'MCS-023 DBMS Guide', href: '/blog/ignou-mcs-023-bca-mca-dbms-pyq-study-guide/' },
      { label: 'MCS-202 PYQ PDFs', href: '/subject/pyq/MCS-202/' },
    ],
    blocks: [{ type: 'html', code: `<h2 id="pgdca">PGDCA_NEW Semester Overview</h2>
<p><strong>PGDCA_NEW (Post Graduate Diploma in Computer Applications)</strong> is a 1-year (2-semester) bridge programme for graduates entering IT — and directly feeds into MCA lateral progression. Core courses include <code>MCS-201</code> (Programming in C and Python), <code>MCS-202</code> (Computer Organisation), <code>MCS-203</code> (Operating Systems), <code>MCS-207</code> (Database Management Systems), <code>MCS-208</code> (Data Structures &amp; Algorithms), and companion <code>MCSL</code> practical labs.</p>
<h2 id="mscis">MSCIS (M.Sc Information Security) Highlights</h2>
<p>IGNOU's <strong>MSCIS</strong> is a high-demand cybersecurity postgraduate degree covering cryptography, network security, digital forensics, ethical hacking, and cloud security (<code>MSEI</code> / <code>MSE</code> series). Combine theory study with hands-on virtual-lab practice (Wireshark, Linux CLI, Nmap basics) to excel in both exams and interviews.</p>
<h2 id="downloads">Direct PDF Links</h2>
<ul>
  <li><a href="/programme/PGDCA_NEW/"><strong>PGDCA_NEW Programme Hub</strong></a> | <a href="/subject/pyq/MCS-201/">MCS-201 PYQs</a> | <a href="/subject/pyq/MCS-202/">MCS-202 PYQs</a></li>
  <li><a href="/programme/MSCIS/"><strong>MSCIS Programme Hub</strong></a> | <a href="/subject/study-material/MSE-031/">MSE-031 Study Material</a></li>
</ul>` }],
    faqs: [
      { q: 'Where can I download IGNOU PGDCA_NEW books and PYQs?', a: 'Open ignous.in/programme/PGDCA_NEW/ for all subject-wise assignments, eGyanKosh study materials, and PYQ PDFs.' },
    ],
  },
  {
    id: 26,
    title: 'IGNOU BAHIH (BA History Honours) Guide: BHIC-101 to 114 Assignments, PYQs & Notes',
    slug: 'ignou-bahih-ba-history-honours-guide-bhic-pyq',
    type: 'post', category: 'Assignments', programme: 'BAHIH', subject_code: 'BHIC-108',
    thumbnail: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'Complete IGNOU BAHIH (BA History Honours) guide covering BHIC-106, BHIC-108, BHIC-110 assignments 2026–27, PYQ PDFs, timeline notes, and scoring answer structures.',
    meta_title: 'IGNOU BAHIH (BA History Honours) Guide: BHIC Assignments 2026–27 & PYQ PDF',
    meta_description: 'Download IGNOU BAHIH assignments & PYQs for BHIC-101 to BHIC-114. Learn how to write analytical History answers with dates, historiography & maps.',
    keywords: 'bahih, bahih ignou assignment 2026, ignou bahih assignment 2026, bhic 108, bhic 110 previous year question, bhic 106 assignment 2025-26, ignou ba history',
    status: 'published', created_at: today, read_time: '5 min read', views: 0,
    toc: [
      { id: 'overview', text: 'BAHIH Core Course Structure (BHIC Series)' },
      { id: 'downloads', text: 'Popular BHIC Subject Links' },
      { id: 'tips', text: 'How to Score 70%+ in IGNOU History Papers' },
      { id: 'faqs', text: 'FAQs' },
    ],
    takeaway: '<strong>History Top Tip:</strong> Examiners love <strong>historiography</strong>! Mentioning how two historians interpret an event differently (e.g., Colonial vs. Nationalist vs. Marxist view) instantly boosts your 20-mark essay answers.',
    quick_links: [
      { label: 'Full BAHIH Programme Hub', href: '/programme/BAHIH/' },
      { label: 'BAHIH Assignments 2026–27', href: '/assignments/?programme=BAHIH' },
      { label: 'BHIC-108 Subject Hub', href: '/subject/pyq/BHIC-108/' },
      { label: 'BHIC-110 Subject Hub', href: '/subject/pyq/BHIC-110/' },
    ],
    blocks: [{ type: 'html', code: `<h2 id="overview">BAHIH Core Course Structure (BHIC Series)</h2>
<p><strong>BAHIH (Bachelor of Arts Honours — History)</strong> is one of IGNOU's highest-traffic humanities programmes. The <code>BHIC</code> core sequence spans Ancient India, Medieval India, Modern India, World History, and European History — giving huge synergy with UPSC/State PCS History preparation.</p>
<h2 id="downloads">Popular BHIC Subject Links</h2>
<ul>
  <li><a href="/subject/assignment/BHIC-106/"><strong>BHIC-106</strong></a> (Rise of the Modern West) — <a href="/subject/pyq/BHIC-106/">PYQ</a></li>
  <li><a href="/subject/assignment/BHIC-108/"><strong>BHIC-108</strong></a> (Rise of Modern West – II) — <a href="/subject/pyq/BHIC-108/">PYQ</a></li>
  <li><a href="/subject/assignment/BHIC-110/"><strong>BHIC-110</strong></a> (History of India 1757–1857) — <a href="/subject/pyq/BHIC-110/">PYQ</a></li>
  <li>Browse all BAHIH courses together on the <a href="/programme/BAHIH/"><strong>IGNOU BAHIH Programme Hub</strong></a>.</li>
</ul>
<h2 id="tips">How to Score 70%+ in IGNOU History Papers</h2>
<ol>
  <li><strong>Add a mini timeline</strong> at the top of major essay answers (4–5 key years/events in order).</li>
  <li><strong>Organize by themes:</strong> Political, Economic, Social, Cultural — never just story narration.</li>
  <li><strong>Name 1–2 primary sources or historians</strong> (e.g., Arthashastra, Abul Fazl, R.S. Sharma, Irfan Habib, Bipan Chandra).</li>
</ol>` }],
    faqs: [
      { q: 'Where can I get IGNOU BAHIH 2026–27 assignment question papers?', a: 'Visit ignous.in/programme/BAHIH/ or ignous.in/assignments/?programme=BAHIH for verified English & Hindi medium TMA PDFs.' },
    ],
  },
  // ==== 5 HINDI / BILINGUAL HIGH-CTR SEO GUIDES ====
  {
    id: 27,
    title: 'इग्नू असाइनमेंट 2026–27 कैसे बनाएं और जमा करें? (Front Page, A4 Sheet & 90+ अंक टिप्स)',
    slug: 'ignou-assignment-kaise-banaye-hindi-guide-2026-27',
    type: 'post', category: 'Assignments', programme: 'ALL', subject_code: 'ALL',
    thumbnail: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'इग्नू असाइनमेंट (TMA) 2026–27 डाउनलोड, सही सत्र (July 2026 / Jan 2027) चुनने, फ्रंट पेज लगाने, A4 शीट नियम और 90+ अंक लाने के आसान तरीके हिंदी में।',
    meta_title: 'इग्नू असाइनमेंट 2026–27 कैसे बनाएं? (Download, Front Page & Submission Guide)',
    meta_description: 'इग्नू असाइनमेंट प्रश्न पत्र 2026 पीडीएफ डाउनलोड करें और जानें कि सुंदर असाइनमेंट कैसे लिखें, कौन सा पेन/शीट उपयोग करें और Study Centre में कैसे जमा करें।',
    keywords: 'इग्नू असाइनमेंट, इग्नू असाइनमेंट 2026, इग्नू असाइनमेंट प्रश्न पत्र 2026 पीडीएफ डाउनलोड, ignou assignment kaise banaye, ignou front page hindi',
    status: 'published', created_at: today, read_time: '5 min read', views: 0,
    toc: [
      { id: 'weightage', text: 'असाइनमेंट क्यों ज़रूरी हैं? (30% वेटेज नियम)' },
      { id: 'steps', text: 'इग्नू असाइनमेंट बनाने के 6 आसान नियम' },
      { id: 'file-order', text: 'असाइनमेंट फाइल में पेज लगाने का सही क्रम' },
      { id: 'faqs', text: 'अक्सर पूछे जाने वाले सवाल (FAQs)' },
    ],
    takeaway: '<strong>सबसे ज़रूरी बात:</strong> कभी भी पुराना असाइनमेंट मत लिखें! डाउनलोड करते समय <strong>"Valid for Session" (July 2026 / January 2027)</strong> ज़रूर चेक करें और जमा करते समय <strong>हस्ताक्षरित रसीद (Submission Receipt)</strong> लेना न भूलें।',
    quick_links: [
      { label: 'सभी 5,720+ असाइनमेंट PDF', href: '/assignments/' },
      { label: 'हिंदी स्टडी मटेरियल', href: '/study-materials/?lang=Hindi' },
      { label: 'PYQ प्रश्न पत्र डाउनलोड', href: '/pyq/' },
      { label: 'ग्रेड कार्ड कैलकुलेटर', href: '/grade-card-calculator/' },
    ],
    blocks: [{ type: 'html', code: `<h2 id="weightage">असाइनमेंट क्यों ज़रूरी हैं? (30% वेटेज नियम)</h2>
<p>इंदिरा गांधी राष्ट्रीय मुक्त विश्वविद्यालय (IGNOU) में हर थ्योरी विषय के लिए <strong>Tutor Marked Assignment (TMA)</strong> जमा करना अनिवार्य है। आपके फाइनल ग्रेड कार्ड में असाइनमेंट के <strong>30% अंक</strong> और टर्म-एंड परीक्षा (TEE) के <strong>70% अंक</strong> जुड़ते हैं। यानी एक अच्छी तरह लिखा असाइनमेंट आपकी पूरी डिग्री का प्रतिशत 10–15% तक बढ़ा सकता है।</p>
<h2 id="steps">इग्नू असाइनमेंट बनाने के 6 आसान नियम</h2>
<ol>
  <li><strong>सही प्रश्न पत्र डाउनलोड करें:</strong> <a href="/assignments/">IGNOUS Assignments पेज</a> पर अपना Subject Code डालकर 2026–27 का नया PDF डाउनलोड करें।</li>
  <li><strong>A4 साइज शीट उपयोग करें:</strong> सफेद रूल्ड (lines वाली) या प्लेन A4 शीट सबसे अच्छी मानी जाती है।</li>
  <li><strong>सिर्फ नीले और काले पेन का इस्तेमाल करें:</strong> प्रश्न <em>काले पेन</em> से और उत्तर <em>नीले बॉल/जेल पेन</em> से लिखें। लाल या हरे पेन से बचें।</li>
  <li><strong>अपनी हैंडराइटिंग में लिखें:</strong> टाइप किए हुए या दूसरे से कॉपी किए असाइनमेंट रिजेक्ट हो सकते हैं।</li>
  <li><strong>शब्द सीमा (Word Limit) का ध्यान रखें:</strong> हर उत्तर में भूमिका, मुख्य बिंदु (बुलेट/हेडिंग) और निष्कर्ष ज़रूर लिखें।</li>
  <li><strong>हर पेज पर बेसिक जानकारी लिखें:</strong> कोने में Enrollment Number और Page Number लिखना सुरक्षित रहता है।</li>
</ol>
<h2 id="file-order">असाइनमेंट फाइल में पेज लगाने का सही क्रम</h2>
<ul>
  <li>1. भरा हुआ <strong>IGNOU Front Page</strong> (नाम, एनरोलमेंट नं., प्रोग्राम कोड, कोर्स कोड, स्टडी सेंटर कोड, मोबाइल नं., हस्ताक्षर)</li>
  <li>2. <strong>IGNOU Student ID Card</strong> की फोटोकॉपी</li>
  <li>3. डाउनलोड किया हुआ <strong>असाइनमेंट प्रश्न पत्र</strong></li>
  <li>4. आपके हाथ से लिखे गए <strong>उत्तर के पेज</strong> (क्रम में)</li>
</ul>` }],
    faqs: [
      { q: 'इग्नू असाइनमेंट जमा करने की रसीद क्यों संभालनी चाहिए?', a: 'कभी-कभी स्टडी सेंटर से अंक पोर्टल पर अपडेट होने में समय लगता है। ऐसी स्थिति में रसीद (Receipt Slip) आपके जमा करने का एकमात्र पक्का सबूत होती है।' },
      { q: 'क्या इग्नू असाइनमेंट ऑनलाइन जमा होते हैं या ऑफलाइन?', a: 'यह आपके Regional Centre (RC) के निर्देश पर निर्भर करता है। कुछ RC Google Form से ऑनलाइन लेते हैं जबकि कई स्टडी सेंटर सीधे ऑफलाइन जमा करते हैं।' },
    ],
  },
  {
    id: 28,
    title: 'इग्नू परीक्षा में पास होने के आसान तरीके (2026–27): PYQ + Short Notes स्मार्ट रणनीति',
    slug: 'ignou-exam-pass-karne-ke-tarike-hindi-guide',
    type: 'post', category: 'Exam Tips', programme: 'ALL', subject_code: 'ALL',
    thumbnail: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'नौकरी या पढ़ाई के साथ इग्नू परीक्षा की तैयारी कैसे करें? जानिए पिछले वर्षों के प्रश्न पत्र (PYQ), छोटे नोट्स और सही उत्तर लेखन से कम समय में अच्छे अंक लाने की ट्रिक।',
    meta_title: 'इग्नू परीक्षा में पास होने के आसान तरीके | IGNOU Exam Tips in Hindi (2026–27)',
    meta_description: 'कम समय में IGNOU Term-End Exam कैसे पास करें? PYQ रणनीति, शॉर्ट नोट्स बनाने का तरीका और एग्जाम हॉल में उत्तर लिखने के बेहतरीन टिप्स हिंदी में।',
    keywords: 'ignou exam tips hindi, ignou me pass hone ka tarika, ignou short notes hindi, ignou pyq hindi, ignou exam preparation hindi',
    status: 'published', created_at: today, read_time: '5 min read', views: 0,
    toc: [
      { id: 'pyq-rule', text: '1. पिछले 4–6 सेशन के PYQ सबसे पहले देखें' },
      { id: 'unit-summary', text: '2. पूरी किताब नहीं, हर यूनिट का सारांश पढ़ें' },
      { id: 'writing', text: '3. कॉपी भरने नहीं, साफ हेडिंग में लिखने के नंबर मिलते हैं' },
      { id: 'faqs', text: 'FAQs' },
    ],
    takeaway: '<strong>स्मार्ट ट्रिक:</strong> IGNOU के थ्योरी पेपर में अक्सर <strong>पिछले 3–5 साल के विषयों से 70%+ सवाल दोहराए जाते हैं</strong>। तैयारी हमेशा <a href="/pyq/">PYQ PDFs</a> से शुरू करें!',
    quick_links: [
      { label: 'PYQ प्रश्न पत्र डाउनलोड करें', href: '/pyq/' },
      { label: '7-Day Revision Plan (English)', href: '/blog/ignou-short-notes-exam-revision-7-day-plan/' },
      { label: 'हिंदी स्टडी मटेरियल', href: '/study-materials/?lang=Hindi' },
      { label: 'एग्जाम हॉल दस्तावेज़ लिस्ट', href: '/blog/ignou-exam-hall-documents-rules-calculator-guide/' },
    ],
    blocks: [{ type: 'html', code: `<h2 id="pyq-rule">1. पिछले 4–6 सेशन के PYQ सबसे पहले देखें</h2>
<p>किताब खोलने से पहले <a href="/pyq/">IGNOUS PYQ पेज</a> पर जाकर अपने विषय कोड के पिछले जून और दिसंबर के प्रश्न पत्र डाउनलोड करें। जिन टॉपिक्स पर बार-बार सवाल आए हैं, उन्हें एक कागज़ पर नोट कर लें। यही आपकी सबसे बड़ी परीक्षा सूची है।</p>
<h2 id="unit-summary">2. पूरी किताब नहीं, हर यूनिट का सारांश पढ़ें</h2>
<p>हर IGNOU यूनिट के अंत में <strong>"सारांश (Let Us Sum Up)"</strong> दिया होता है। यह एक पेज आपको पूरे अध्याय की भाषा और मुख्य बिंदु 5 मिनट में समझा देता है।</p>
<h2 id="writing">3. कॉपी भरने नहीं, साफ हेडिंग में लिखने के नंबर मिलते हैं</h2>
<ul>
  <li>हर उत्तर की शुरुआत <strong>2–3 लाइन के परिचय (परिभाषा)</strong> से करें।</li>
  <li>लंबे पैराग्राफ की जगह <strong>हेडिंग और नंबर वाले पॉइंट्स</strong> लिखें।</li>
  <li>एक 20 अंक वाले उत्तर के लिए लगभग <strong>30–32 मिनट</strong> तय रखें ताकि कोई सवाल छूटे नहीं।</li>
  <li>अंत में 2–3 लाइन का <strong>निष्कर्ष</strong> ज़रूर लिखें।</li>
</ul>` }],
    faqs: [
      { q: 'क्या IGNOU में एक्स्ट्रा शीट (Supplementary Sheet) मिलती है?', a: 'आमतौर पर नहीं। IGNOU एक ही निश्चित पेज की मुख्य उत्तर पुस्तिका देता है, इसलिए हर उत्तर के लिए पेज पहले से बांटकर लिखें।' },
    ],
  },
  {
    id: 29,
    title: 'इग्नू रीजनल सेंटर (RC) और स्टडी सेंटर (SC) कैसे पता करें? (Hindi Step-by-Step Guide)',
    slug: 'ignou-regional-centre-study-centre-kaise-pata-kare',
    type: 'post', category: 'General', programme: 'ALL', subject_code: 'ALL',
    thumbnail: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'अपना IGNOU Regional Centre कोड, पता, वेबसाइट और Study Centre कोड 1 मिनट में कैसे चेक करें? दिल्ली, लखनऊ, मुंबई, पटना, भोपाल सहित सभी 56 RC की जानकारी।',
    meta_title: 'इग्नू रीजनल सेंटर और स्टडी सेंटर कैसे पता करें? | IGNOU RC List Hindi',
    meta_description: 'जानिए अपना IGNOU RC Code और Study Centre कैसे चेक करें, पता कहां मिलेगा और रीजनल सेंटर ऑनलाइन कैसे बदलें।',
    keywords: 'ignou ka regional centre, ignou kaha hai, ignou kha h, how to know ignou regional centre, ignou regional centre hindi',
    status: 'published', created_at: today, read_time: '4 min read', views: 0,
    toc: [
      { id: 'check', text: 'अपना RC और SC कोड देखने के 2 आसान तरीके' },
      { id: 'hq', text: 'इग्नू का मुख्य मुख्यालय (Headquarters) कहाँ है?' },
      { id: 'faqs', text: 'FAQs' },
    ],
    takeaway: '<strong>सबसे तेज़ तरीका:</strong> अपना IGNOU Student ID Card डाउनलोड करें (<code>ignou.samarth.edu.in</code> से) — उस पर आपका <strong>RC Code</strong> और <strong>Study Centre Code</strong> साफ लिखा होता है।',
    quick_links: [
      { label: 'सभी 56 IGNOU RC की सूची', href: '/rc-centres/' },
      { label: 'Samarth Login व समस्या हल', href: '/blog/ignou-samarth-login-egyankosh-not-working-solutions/' },
      { label: 'आधिकारिक IGNOU पोर्टल लिंक', href: '/ignou-links/' },
    ],
    blocks: [{ type: 'html', code: `<h2 id="check">अपना RC और SC कोड देखने के 2 आसान तरीके</h2>
<ol>
  <li><strong>IGNOU ID Card देखें:</strong> <a href="https://ignou.samarth.edu.in/" target="_blank" rel="noopener">Samarth पोर्टल</a> पर लॉगिन करके अपना आईडी कार्ड डाउनलोड करें। उस पर आपका रीजनल सेंटर कोड और स्टडी सेंटर कोड लिखा मिलेगा।</li>
  <li><strong>RC Directory में पता खोजें:</strong> कोड मिल जाने के बाद हमारे <a href="/rc-centres/"><strong>IGNOU RC Centres पेज</strong></a> पर जाकर अपना शहर या कोड सर्च करें — वहां पूरा पता, आधिकारिक वेबसाइट और Google Maps लिंक मिल जाएगा।</li>
</ol>
<h2 id="hq">इग्नू का मुख्य मुख्यालय (Headquarters) कहाँ है?</h2>
<p><strong>इंदिरा गांधी राष्ट्रीय मुक्त विश्वविद्यालय (IGNOU)</strong> का मुख्य मुख्यालय <strong>मैदान गढ़ी, नई दिल्ली – 110068 (Maidan Garhi, New Delhi)</strong> में स्थित है। सामान्य समस्याओं (असाइनमेंट, आईडी कार्ड, किताबें) के लिए पहले अपने Regional Centre से संपर्क करें।</p>` }],
    faqs: [
      { q: 'इग्नू कहां है?', a: 'IGNOU का मुख्य मुख्यालय मैदान गढ़ी, नई दिल्ली (110068) में स्थित है, जबकि पूरे भारत में इसके 56 से अधिक रीजनल सेंटर हैं।' },
    ],
  },
  {
    id: 30,
    title: 'इग्नू का पेपर कैसा आता है? पासिंग मार्क्स, ग्रेड कार्ड और 30:70 नियम (Hindi Guide)',
    slug: 'ignou-passing-marks-grade-card-rules-hindi',
    type: 'post', category: 'Notes', programme: 'ALL', subject_code: 'ALL',
    thumbnail: 'https://images.unsplash.com/photo-1513258496099-48168024aec0?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'इग्नू में पास होने के लिए कितने नंबर चाहिए? UG (35%) बनाम PG (40%) नियम, असाइनमेंट और थ्योरी का 30:70 वेटेज व ग्रेड कार्ड प्रतिशत कैसे निकालें — हिंदी में आसान उदाहरण।',
    meta_title: 'इग्नू पासिंग मार्क्स 2026–27 और ग्रेड कार्ड 30:70 नियम | IGNOU Paper Pattern Hindi',
    meta_description: 'जानिए IGNOU में पासिंग मार्क्स कितने हैं (BAG/BCOMG/BSCG बनाम MA/MBA/MCOM), पेपर पैटर्न कैसा आता है और फाइनल प्रतिशत कैसे निकालें।',
    keywords: 'ignou ka paper kaisa aata hai, ignou passing marks, ignou grade card calculation hindi, ignou 30 70 rule',
    status: 'published', created_at: today, read_time: '4 min read', views: 0,
    toc: [
      { id: 'passing', text: 'इग्नू में पासिंग मार्क्स कितने होते हैं?' },
      { id: 'pattern', text: 'इग्नू का पेपर कैसा आता है?' },
      { id: 'calc', text: 'अपना फाइनल प्रतिशत अभी कैलकुलेट करें' },
    ],
    takeaway: '<strong>मुख्य नियम:</strong> IGNOU में आपको <strong>असाइनमेंट (30%)</strong> और <strong>थ्योरी परीक्षा (70%)</strong> दोनों में अलग-अलग पास होना अनिवार्य है। किसी एक में फेल होने पर ग्रेड कार्ड में <em>NOT COMPLETED</em> दिखता है।',
    quick_links: [
      { label: 'ऑनलाइन ग्रेड कार्ड कैलकुलेटर', href: '/grade-card-calculator/' },
      { label: 'PYQ पेपर देखें', href: '/pyq/' },
      { label: 'असाइनमेंट गाइड', href: '/assignments/' },
    ],
    blocks: [{ type: 'html', code: `<h2 id="passing">इग्नू में पासिंग मार्क्स कितने होते हैं?</h2>
<ul>
  <li><strong>Undergraduate (UG — BAG, BCOMG, BSCG, BAM, BAFEG आदि):</strong> सामान्यतः <strong>35% अंक</strong> (100 में से 35, और 50 में से 18) दोनों — असाइनमेंट और थ्योरी में अलग-अलग। <em>(ध्यान दें: कुछ प्रोफेशनल UG जैसे BCA में 40% नियम लागू होता है।)</em></li>
  <li><strong>Postgraduate (PG — MA, MHD, MPS, MSO, MCOM, MBA, MCA आदि):</strong> <strong>40% अंक</strong> (100 में से 40, और 50 में से 20) दोनों में अलग-अलग।</li>
</ul>
<h2 id="pattern">इग्नू का पेपर कैसा आता है?</h2>
<p>ज्यादातर विषयों का प्रश्न पत्र <strong>हिंदी और अंग्रेजी दोनों भाषाओं</strong> में छपकर आता है। 100 अंक के पेपर के लिए 3 घंटे (और 50 अंक के लिए 2 घंटे) मिलते हैं, जिसमें आमतौर पर 8–10 प्रश्नों में से कोई 5 करने होते हैं।</p>
<h2 id="calc">अपना फाइनल प्रतिशत अभी कैलकुलेट करें</h2>
<p>सीधे <code>(Assignment × 0.30) + (Theory × 0.70)</code> निकालने के लिए हमारे मुफ़्त <a href="/grade-card-calculator/"><strong>IGNOU Grade Card &amp; Percentage Calculator</strong></a> का उपयोग करें — इसमें आप अपने सभी विषय एक साथ जोड़कर तुरंत कुल प्रतिशत और Division देख सकते हैं!</p>` }],
    faqs: [
      { q: 'अगर असाइनमेंट में 80 और थ्योरी में 60 आएं तो फाइनल मार्क्स कितने होंगे?', a: '(80 × 0.30) + (60 × 0.70) = 24 + 42 = 66% फाइनल स्कोर।' },
    ],
  },
  {
    id: 31,
    title: 'IGNOU MHD All Subjects Guide (MHD-02, 03, 04, 07, 10, 11, 13): PYQ PDFs & Hindi Notes',
    slug: 'ignou-mhd-02-03-04-07-pyq-notes-hindi-guide',
    type: 'post', category: 'PYQ', programme: 'MHD', subject_code: 'MHD-02',
    thumbnail: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=1000&q=80',
    excerpt: 'MA Hindi (MHD) 1st और 2nd Year के सभी प्रमुख पेपर — MHD-02, MHD-03, MHD-04, MHD-07, MHD-10, MHD-11, MHD-13 व MHD-16 के PYQ PDF, असाइनमेंट और स्टडी मटेरियल लिंक एक जगह।',
    meta_title: 'IGNOU MHD All Subjects PYQ PDFs, Assignments & Notes (MHD-01 to MHD-16)',
    meta_description: 'Download IGNOU MA Hindi (MHD) question papers & study materials for MHD-02, MHD-03, MHD-04, MHD-07, MHD-10, MHD-11, MHD-13 & MHD-16 in one clean Hindi hub.',
    keywords: 'mhd 10 pyq, mhd 11 pyq, mhd 07 previous year question paper, mhd 2 assignment 2026-27, mhd 4 question paper, mhd 16 pyq, mahd ignou',
    status: 'published', created_at: today, read_time: '5 min read', views: 0,
    toc: [
      { id: 'year1', text: 'MHD 1st Year Subjects (MHD-02, 03, 04, 06)' },
      { id: 'year2', text: 'MHD 2nd Year Subjects (MHD-01, 05, 07, 10, 11, 13, 16)' },
      { id: 'tips', text: 'MHD परीक्षा में First Division लाने के टिप्स' },
    ],
    takeaway: '<strong>MA Hindi Hub:</strong> पहले ही आपने <a href="/blog/ignou-mhd-01-hindi-kavya-complete-guide-pyq-notes/">MHD-01 Complete Guide</a> देखी होगी — अब नीचे बाकी सभी MHD पेपर्स के सीधे PYQ व असाइनमेंट लिंक बुकमार्क कर लें!',
    quick_links: [
      { label: 'MHD-01 Complete Guide', href: '/blog/ignou-mhd-01-hindi-kavya-complete-guide-pyq-notes/' },
      { label: 'Full MHD Programme Hub', href: '/programme/MHD/' },
      { label: 'MHD-07 PYQ PDFs', href: '/subject/pyq/MHD-07/' },
      { label: 'MHD-10 PYQ PDFs', href: '/subject/pyq/MHD-10/' },
    ],
    blocks: [{ type: 'html', code: `<h2 id="year1">MHD 1st Year Subjects</h2>
<ul>
  <li><a href="/subject/pyq/MHD-02/"><strong>MHD-02</strong> — आधुनिक हिन्दी काव्य</a> (<a href="/subject/assignment/MHD-02/">Assignment</a> | <a href="/subject/study-material/MHD-02/">Books</a>)</li>
  <li><a href="/subject/pyq/MHD-03/"><strong>MHD-03</strong> — उपन्यास एवं कहानी</a> (<a href="/subject/assignment/MHD-03/">Assignment</a> | <a href="/subject/study-material/MHD-03/">Books</a>)</li>
  <li><a href="/subject/pyq/MHD-04/"><strong>MHD-04</strong> — नाटक और अन्य गद्य विधाएँ</a> (<a href="/subject/assignment/MHD-04/">Assignment</a> | <a href="/subject/study-material/MHD-04/">Books</a>)</li>
  <li><a href="/subject/pyq/MHD-06/"><strong>MHD-06</strong> — हिंदी भाषा और साहित्य का इतिहास</a> (<a href="/subject/assignment/MHD-06/">Assignment</a> | <a href="/subject/study-material/MHD-06/">Books</a>)</li>
</ul>
<h2 id="year2">MHD 2nd Year Subjects</h2>
<ul>
  <li><a href="/subject/pyq/MHD-01/"><strong>MHD-01</strong> — हिन्दी काव्य-1 (आदि, भक्ति, रीति)</a> (<a href="/blog/ignou-mhd-01-hindi-kavya-complete-guide-pyq-notes/">Full Guide</a>)</li>
  <li><a href="/subject/pyq/MHD-05/"><strong>MHD-05</strong> — साहित्य सिद्धांत और समालोचना</a></li>
  <li><a href="/subject/pyq/MHD-07/"><strong>MHD-07</strong> — भाषा विज्ञान और हिंदी भाषा</a></li>
  <li><a href="/subject/pyq/MHD-10/"><strong>MHD-10</strong> — प्रेमचंद की कहानियाँ</a> | <a href="/subject/pyq/MHD-11/"><strong>MHD-11</strong> — हिंदी कहानी</a> | <a href="/subject/pyq/MHD-13/"><strong>MHD-13</strong> — उपन्यास: स्वरूप और विकास</a> | <a href="/subject/pyq/MHD-16/"><strong>MHD-16</strong> — भारतीय उपन्यास</a></li>
</ul>
<h2 id="tips">MHD परीक्षा में First Division लाने के टिप्स</h2>
<ol>
  <li>व्याख्या प्रश्नों को हमेशा <strong>संदर्भ → प्रसंग → व्याख्या → विशेष</strong> के 4 भागों में लिखें।</li>
  <li>कहानियों/उपन्यासों के उत्तर में कथानक संक्षिप्त रखकर <strong>पात्र-चित्रण, सामाजिक चेतना, शिल्पगत विशेषताएँ</strong> लिखें।</li>
  <li><code>MHD-07</code> (भाषा विज्ञान) में परिभाषा, ध्वनि/रूप/वाक्य तालिकाएँ व उदाहरण बनाकर लिखना बेहद स्कोरिंग है।</li>
</ol>` }],
    faqs: [
      { q: 'क्या IGNOU MHD के सभी विषयों के PYQ फ्री हैं?', a: 'हाँ, IGNOUS के MHD Programme Hub पर उपलब्ध सभी पिछले वर्षों के प्रश्न पत्र PDF 100% फ्री हैं।' },
    ],
  },
];

const map = new Map();
for (const p of existing) map.set(p.slug, p);
for (const p of m2Articles) map.set(p.slug, p);
const merged = [...map.values()].sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')) || b.id - a.id);

await writeFile(postsPath, `${JSON.stringify(merged, null, 2)}\n`);
console.log(`Updated data/posts.json: ${merged.length} total published articles (+${m2Articles.length} Milestone 2 guides).`);
