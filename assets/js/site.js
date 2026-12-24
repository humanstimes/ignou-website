(function () {
    'use strict';

    const config = window.IGNOUS_SUPABASE || {};
    const configured = Boolean(config.url && config.anonKey);
    const pageMessages = new Map();
    let runtimeSettings = {};

    function escapeHtml(value) {
        return String(value ?? '').replace(/[&<>"']/g, function (character) {
            return ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            })[character];
        });
    }

    function cleanText(value) {
        return String(value ?? '').replace(/\s+/g, ' ').trim();
    }

    function showMessage(form, message, kind) {
        let container = pageMessages.get(form);
        if (!container) {
            container = document.createElement('div');
            container.className = 'el-notice site-status-message';
            container.setAttribute('role', 'status');
            container.setAttribute('aria-live', 'polite');
            form.insertAdjacentElement('beforebegin', container);
            pageMessages.set(form, container);
        }
        container.style.borderLeftColor = kind === 'error' ? 'var(--danger)' : 'var(--emerald)';
        container.textContent = message;
    }

    async function request(path, options) {
        if (!configured) {
            throw new Error('Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, then rebuild the site.');
        }
        const response = await fetch(config.url.replace(/\/$/, '') + path, {
            ...options,
            headers: {
                apikey: config.anonKey,
                ...(options && options.headers ? options.headers : {}),
                'Content-Type': 'application/json'
            }
        });
        const body = await response.json().catch(function () {
            return null;
        });
        if (!response.ok) {
            throw new Error(body && (body.message || body.error) ? body.message || body.error : `Supabase request failed (${response.status}).`);
        }
        return body;
    }

    async function loadStaticData(filename) {
        const response = await fetch(`/data/${filename}`);
        if (!response.ok) {
            throw new Error(`Could not load the bundled ${filename} data (${response.status}).`);
        }
        return response.json();
    }

    async function loadContent(kind, filename) {
        // Static-first architecture: always serve bundled local JSON (zero Supabase egress).
        return loadStaticData(filename);
    }

    async function loadRuntimeSettings() {
        return loadStaticData('settings.json');
    }

    function showGlobalMessage(message) {
        let banner = document.getElementById('siteRuntimeNotice');
        if (!banner) {
            banner = document.createElement('div');
            banner.id = 'siteRuntimeNotice';
            banner.className = 'container el-notice site-runtime-notice';
            banner.setAttribute('role', 'status');
            banner.setAttribute('aria-live', 'polite');
            const header = document.querySelector('.site-header');
            if (header) {
                header.insertAdjacentElement('afterend', banner);
            } else {
                document.body.prepend(banner);
            }
        }
        banner.textContent = message;
    }

    function wireResourceSearch() {
        if (window.location.pathname !== '/') return;
        const hero = document.querySelector('.hero-section');
        if (!hero) return;

        const panel = document.createElement('section');
        panel.className = 'resource-search-panel';
        panel.setAttribute('aria-labelledby', 'resourceSearchHeading');
        panel.innerHTML = `
            <style>
                .resource-search-panel{max-width:1120px;margin:28px auto 36px;padding:24px;background:#fff;border:1px solid #dce5f2;border-radius:18px;box-shadow:0 12px 34px rgba(30,58,138,.08)}
                .resource-search-panel h2{margin:0 0 6px;color:#1e3a8a;font-size:clamp(1.35rem,3vw,1.8rem)}
                .resource-search-panel p{margin:0 0 16px;color:#52627a}
                .resource-search-controls{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;margin:16px 0}
                .resource-search-controls input[type=search]{width:100%;min-height:48px;padding:10px 14px;border:1px solid #cbd5e1;border-radius:10px;font:inherit}
                .resource-search-controls button{min-height:48px;padding:0 20px;border:0;border-radius:10px;background:#1e3a8a;color:#fff;font:inherit;font-weight:700;cursor:pointer}
                .resource-filter-groups{display:flex;flex-wrap:wrap;gap:12px 24px;margin:12px 0}
                .resource-filter-group{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}
                .resource-filter-group strong{font-size:.9rem;color:#334155}
                .resource-filter-group label{display:inline-flex;gap:6px;align-items:center;font-size:.9rem;color:#334155;cursor:pointer}
                .resource-search-status{min-height:24px;margin:14px 0!important;font-size:.92rem}
                .resource-search-results{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px}
                .resource-result{padding:15px;border:1px solid #e2e8f0;border-radius:12px;background:#f8fafc}
                .resource-result h3{margin:8px 0;font-size:1rem;line-height:1.4}
                .resource-result p{margin:0 0 10px;font-size:.88rem;line-height:1.5}
                .resource-result a{color:#1e3a8a;font-weight:700}
                .resource-result-type{display:inline-block;padding:3px 8px;background:#e8efff;color:#1e3a8a;border-radius:99px;font-size:.75rem;font-weight:700}
                .resource-result-links{display:flex;flex-wrap:wrap;gap:12px}
                @media(max-width:560px){.resource-search-panel{margin:20px 14px;padding:18px}.resource-search-controls{grid-template-columns:1fr}.resource-search-controls button{width:100%}}
            </style>
            <h2 id="resourceSearchHeading">Find IGNOU study resources</h2>
            <p>Search by subject code, course name, programme, or Regional Centre. Choose the resource types you need.</p>
            <form class="resource-search-controls" role="search">
                <input type="search" name="resource-q" aria-label="Search IGNOU resources" placeholder="Try MEG-01, MPS-003, assignments, or a centre name">
                <button type="submit">Search resources</button>
            </form>
            <div class="resource-filter-groups">
                <fieldset class="resource-filter-group" style="border:0;padding:0;margin:0">
                    <legend style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0">Resource types</legend>
                    <strong>Resource types:</strong>
                    <label><input type="checkbox" data-resource-type="assignments"> Assignments</label>
                    <label><input type="checkbox" data-resource-type="pyq"> PYQs</label>
                    <label><input type="checkbox" data-resource-type="books"> Study materials</label>
                    <label><input type="checkbox" data-resource-type="notes"> Notes</label>
                    <label><input type="checkbox" data-resource-type="articles"> Guides</label>
                    <label><input type="checkbox" data-resource-type="centres"> RC centres</label>
                </fieldset>
                <fieldset class="resource-filter-group" style="border:0;padding:0;margin:0">
                    <legend style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0">Solution availability</legend>
                    <strong>Solutions:</strong>
                    <label><input type="checkbox" data-resource-status="solved"> Solved / solution available</label>
                    <label><input type="checkbox" data-resource-status="unsolved"> Unsolved / question paper only</label>
                </fieldset>
            </div>
            <p class="resource-search-status" role="status" aria-live="polite">Enter a subject code or keyword to search the resource catalogue.</p>
            <div class="resource-search-results"></div>
        `;
        hero.insertAdjacentElement('afterend', panel);

        const form = panel.querySelector('form');
        const input = form.elements.namedItem('resource-q');
        const status = panel.querySelector('.resource-search-status');
        const results = panel.querySelector('.resource-search-results');
        const normalize = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
        const params = new URLSearchParams(window.location.search);
        input.value = params.get('q') || '';
        let catalogue = [];

        const renderResults = () => {
            const query = normalize(input.value);
            const tokens = query.split(/\s+/).filter(Boolean);
            const selectedTypes = Array.from(panel.querySelectorAll('[data-resource-type]:checked'))
                .map((checkbox) => checkbox.dataset.resourceType);
            const selectedStatuses = Array.from(panel.querySelectorAll('[data-resource-status]:checked'))
                .map((checkbox) => checkbox.dataset.resourceStatus);
            const matches = catalogue.map((item, index) => {
                const searchable = normalize(`${item.title} ${item.description} ${item.code} ${item.terms}`);
                if (tokens.some((token) => !searchable.includes(token))) return null;
                if (selectedTypes.length && !selectedTypes.includes(item.type)) return null;
                if (selectedStatuses.length) {
                    const hasSolution = item.solved === true || item.solutionAvailable === true;
                    const isUnsolved = item.solved === false;
                    if (!((selectedStatuses.includes('solved') && hasSolution)
                        || (selectedStatuses.includes('unsolved') && isUnsolved))) return null;
                }
                const code = normalize(item.code);
                const title = normalize(item.title);
                const score = query && code === query ? 4
                    : query && code.startsWith(query) ? 3
                        : query && title.includes(query) ? 2 : 1;
                return { item, index, score };
            }).filter(Boolean).sort((left, right) => right.score - left.score || left.index - right.index);

            results.replaceChildren();
            if (!query && !selectedTypes.length && !selectedStatuses.length) {
                status.textContent = 'Enter a subject code or keyword, or select a filter to browse resources.';
                return;
            }
            status.textContent = matches.length
                ? `${matches.length.toLocaleString()} matching resource${matches.length === 1 ? '' : 's'}${matches.length > 30 ? ' · showing the first 30' : ''}. Assignment question papers may be unsolved even when a separate in-app solution is available.`
                : 'No matching resources found. Try a shorter subject code or clear a filter.';

            for (const { item } of matches.slice(0, 30)) {
                const card = document.createElement('article');
                card.className = 'resource-result';
                const typeNames = {
                    assignments: 'Assignment',
                    pyq: 'Previous Year Paper',
                    books: 'Study Material',
                    notes: 'Notes',
                    articles: 'Guide',
                    centres: 'Regional Centre',
                };
                const solutionNote = item.solutionLabel
                    ? `<p>${escapeHtml(item.solutionLabel)}</p>` : '';
                const resourceLink = item.externalUrl
                    ? `<a href="${escapeHtml(item.externalUrl)}" target="_blank" rel="noopener noreferrer">Open resource ↗</a>` : '';
                const mapLink = item.mapUrl
                    ? `<a href="${escapeHtml(item.mapUrl)}" target="_blank" rel="noopener noreferrer">Google Maps ↗</a>` : '';
                card.innerHTML = `<span class="resource-result-type">${escapeHtml(typeNames[item.type] || 'Resource')}</span><h3><a href="${escapeHtml(item.href)}">${escapeHtml(item.title)}</a></h3><p>${escapeHtml(item.description || 'IGNOU learning resource')}</p>${solutionNote}<div class="resource-result-links"><a href="${escapeHtml(item.href)}">Open on IGNOUS →</a>${resourceLink}${mapLink}</div>`;
                results.append(card);
            }
        };

        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const nextUrl = new URL(window.location.href);
            if (input.value.trim()) nextUrl.searchParams.set('q', input.value.trim());
            else nextUrl.searchParams.delete('q');
            window.history.replaceState({}, '', `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`);
            renderResults();
        });
        input.addEventListener('input', renderResults);
        panel.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
            checkbox.addEventListener('change', renderResults);
        });
        fetch('/search-index.json')
            .then((response) => {
                if (!response.ok) throw new Error(`Resource catalogue could not be loaded (${response.status}).`);
                return response.json();
            })
            .then((data) => {
                if (!Array.isArray(data)) throw new Error('Resource catalogue has an invalid format.');
                catalogue = data;
                if (input.value) renderResults();
            })
            .catch((error) => {
                console.error('Loading the resource search catalogue failed:', error);
                status.textContent = 'The resource search is temporarily unavailable. Please try the links below.';
            });
    }

    function wireRCCentres() {
        if (!/^\/rc-centres\/?$/.test(window.location.pathname)) return;
        const container = document.querySelector('.section-pad .container');
        const oldGrid = container?.querySelector('.grid-2');
        if (!container || !oldGrid) return;

        const search = document.createElement('div');
        search.className = 'rc-directory-search';
        search.innerHTML = `
            <label for="rcCentreSearch"><strong>Search Regional Centres</strong></label>
            <input id="rcCentreSearch" type="search" placeholder="Search by centre, city, state, or centre code" style="display:block;width:100%;max-width:640px;min-height:46px;margin:8px 0 14px;padding:10px 12px;border:1px solid #cbd5e1;border-radius:9px;font:inherit">
            <p class="rc-directory-count" role="status" aria-live="polite"></p>
        `;
        oldGrid.insertAdjacentElement('beforebegin', search);
        const input = search.querySelector('input');
        const count = search.querySelector('.rc-directory-count');
        const queryParam = new URLSearchParams(window.location.search).get('q') || '';
        input.value = queryParam;

        loadStaticData('rc_centres.json').then((centres) => {
            if (!Array.isArray(centres)) throw new Error('The Regional Centre directory has an invalid format.');
            if (centres.length === 0) throw new Error('No official Regional Centre records are available in the source data.');
            const normalize = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
            const render = () => {
                const query = normalize(input.value);
                const matches = centres.filter((centre) => {
                    const searchable = normalize([
                        centre.name, centre.centre_name, centre.code, centre.rc_code, centre.city,
                        centre.state, centre.region, centre.address, centre.phone, centre.email,
                    ].join(' '));
                    return !query || query.split(/\s+/).every((token) => searchable.includes(token));
                });
                count.textContent = `${matches.length.toLocaleString()} of ${centres.length.toLocaleString()} IGNOU Regional Centres`;
                const cards = matches.map((centre) => {
                    const name = cleanText(centre.name || centre.centre_name || 'IGNOU Regional Centre');
                    const code = cleanText(centre.code || centre.rc_code || centre.centre_code);
                    const city = cleanText(centre.city || centre.region || '');
                    const state = cleanText(centre.state || '');
                    const address = cleanText(centre.address || '');
                    const phone = cleanText(centre.phone || centre.telephone || '');
                    const email = cleanText(centre.email || '');
                    const website = safePostUrl(centre.website || centre.url);
                    const coordinates = [centre.latitude || centre.lat, centre.longitude || centre.lng || centre.lon];
                    const locationQuery = [name, address || city, state, 'IGNOU'].filter(Boolean).join(', ');
                    const mapsUrl = safePostUrl(centre.map_url || centre.maps_url) || (
                        coordinates.every((value) => value !== undefined && value !== '')
                            ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coordinates.join(','))}`
                            : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locationQuery)}`
                    );
                    const card = document.createElement('article');
                    card.className = 'card';
                    card.style.cssText = 'padding:20px;';
                    const details = [
                        address ? `<p><strong>Address:</strong> ${escapeHtml(address)}</p>` : '',
                        city || state ? `<p><strong>Location:</strong> ${escapeHtml([city, state].filter(Boolean).join(', '))}</p>` : '',
                        phone ? `<p><strong>Phone:</strong> <a href="tel:${escapeHtml(phone.replace(/[^+\d]/g, ''))}">${escapeHtml(phone)}</a></p>` : '',
                        email ? `<p><strong>Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>` : '',
                    ].filter(Boolean).join('');
                    const websiteLink = website ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(website)}" target="_blank" rel="noopener noreferrer">Official website ↗</a>` : '';
                    card.innerHTML = `<div class="d-flex justify-between align-center flex-wrap gap-2 mb-2">${code ? `<span class="badge badge-amber">${escapeHtml(code)}</span>` : ''}${state ? `<span class="badge badge-green">${escapeHtml(state)}</span>` : ''}</div><h2 style="font-size:1.15rem;margin-bottom:8px;">${escapeHtml(name)}</h2><div style="color:var(--slate-600);line-height:1.65">${details || '<p>Contact details were not listed in the official source.</p>'}</div><div class="d-flex gap-2 flex-wrap" style="margin-top:14px"><a class="btn btn-primary btn-sm" href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener noreferrer">Google Maps ↗</a>${websiteLink}</div>`;
                    return card;
                });
                oldGrid.replaceChildren(...cards);
            };
            render();
            input.addEventListener('input', render);
        }).catch((error) => {
            console.error('Loading the IGNOU Regional Centre directory failed:', error);
            count.textContent = `The Regional Centre directory could not be loaded. ${error.message}`;
            count.setAttribute('role', 'alert');
        });
    }

    function wireStudyMaterialsSearch() {
        if (!/^\/study-materials\/?$/.test(window.location.pathname)) return;
        const form = document.querySelector('form[action="/study-materials/"]');
        const searchInput = form?.elements.namedItem('q');
        const programmeInput = form?.elements.namedItem('programme');
        const languageInput = form?.elements.namedItem('lang');
        const initialCards = Array.from(document.querySelectorAll('a[href*="/subject/study-material/"]'))
            .map((link) => link.closest('.card'))
            .filter((card, index, allCards) => card && allCards.indexOf(card) === index);
        if (!form || !searchInput || !programmeInput || !languageInput || initialCards.length === 0) return;
        const grid = initialCards[0].parentElement;
        if (!grid) return;

        const resultCount = document.createElement('p');
        resultCount.className = 'mt-2';
        resultCount.setAttribute('role', 'status');
        resultCount.setAttribute('aria-live', 'polite');
        form.insertAdjacentElement('afterend', resultCount);
        let pagination = document.querySelector('.pagination-bar');
        if (!pagination) {
            pagination = document.createElement('div');
            pagination.className = 'pagination-bar';
            grid.insertAdjacentElement('afterend', pagination);
        }

        const ignoredSearchTerms = new Set([
            'ignou', 'ignous', 'book', 'books', 'study', 'material', 'materials',
            'pdf', 'download', 'course', 'courses', 'subject', 'subjects', 'the', 'for', 'and',
        ]);
        const normalize = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
        const params = new URLSearchParams(window.location.search);
        searchInput.value = params.get('q') || searchInput.value;
        programmeInput.value = params.get('programme') || programmeInput.value;
        languageInput.value = params.get('lang') || languageInput.value;

        loadStaticData('subjects_catalog.json').then((subjects) => {
            const pageSize = 30;
            let currentPage = 1;
            const renderCard = (subject) => {
                const code = String(subject.subject_code || '');
                const title = String(subject.subject_name || subject.full_name || `IGNOU ${code} Course`);
                const materialUrl = code.includes('/')
                    ? `/study-materials/?q=${encodeURIComponent(code)}`
                    : `/subject/study-material/${encodeURIComponent(code)}/`;
                const pdfUrl = safePostUrl(subject.sample_pdf || subject.egyankosh_url);
                const units = Number(subject.units_count || (Array.isArray(subject.units) ? subject.units.length : 0));
                const card = document.createElement('article');
                card.className = 'card';
                card.style.cssText = 'display:flex;flex-direction:column;justify-content:space-between;';
                card.innerHTML = `<div><div class="d-flex justify-between align-center mb-2"><span class="badge badge-green"><i class="fa-solid fa-book"></i> ${escapeHtml(code)}</span><span class="badge badge-blue">${units.toLocaleString()} Units • ${escapeHtml(subject.lang || 'English')}</span></div><h3 style="font-size:1.05rem;margin-bottom:8px;"><a href="${materialUrl}" style="color:var(--slate-900);">IGNOU ${escapeHtml(code)}: ${escapeHtml(title)} Study Material PDF</a></h3></div><div class="d-flex gap-2" style="border-top:1px solid var(--slate-100);padding-top:14px;"><a href="${materialUrl}" class="btn btn-emerald btn-sm" style="flex:1;"><i class="fa-solid fa-folder-open"></i> View All Units</a>${pdfUrl ? `<button type="button" class="btn btn-outline btn-sm trigger-download-ad" data-url="${escapeHtml(pdfUrl)}" data-title="IGNOU ${escapeHtml(code)} Study Material PDF"><i class="fa-solid fa-download"></i> PDF</button>` : ''}</div>`;
                return card;
            };
            const render = () => {
                const tokens = normalize(searchInput.value).split(/\s+/)
                    .filter((token) => token && !ignoredSearchTerms.has(token));
                const normalizedQuery = tokens.join(' ');
                const programme = programmeInput.value.toUpperCase();
                const language = languageInput.value.toLowerCase();
                const exactCodeMatches = normalizedQuery ? subjects.filter((subject) => {
                    const code = normalize(subject.subject_code);
                    return code && (normalizedQuery === code || normalizedQuery.startsWith(`${code} `));
                }) : [];
                const exactCodeMatch = exactCodeMatches.sort((left, right) =>
                    normalize(right.subject_code).length - normalize(left.subject_code).length
                )[0];
                const candidates = exactCodeMatch ? [exactCodeMatch] : subjects;
                const matches = candidates.filter((subject) => {
                    const searchableText = normalize([
                        subject.subject_code,
                        subject.subject_name,
                        subject.full_name,
                        subject.lang,
                        ...(Array.isArray(subject.programmes) ? subject.programmes : []),
                        ...(Array.isArray(subject.units)
                            ? subject.units.flatMap((unit) => [unit.unit, unit.title])
                            : []),
                    ].join(' '));
                    const searchMatch = tokens.every((token) => searchableText.includes(token));
                    const programmeMatch = !programme || (Array.isArray(subject?.programmes)
                        && subject.programmes.some((code) => String(code).toUpperCase() === programme));
                    const languageMatch = !language || String(subject?.lang || '').toLowerCase() === language;
                    return searchMatch && programmeMatch && languageMatch;
                });
                const totalPages = Math.max(1, Math.ceil(matches.length / pageSize));
                currentPage = Math.min(currentPage, totalPages);
                const start = (currentPage - 1) * pageSize;
                grid.replaceChildren(...matches.slice(start, start + pageSize).map(renderCard));

                const showing = matches.length ? `${(start + 1).toLocaleString()}–${Math.min(start + pageSize, matches.length).toLocaleString()}` : '0';
                resultCount.textContent = `Showing ${showing} of ${matches.length.toLocaleString()} IGNOU study material ${matches.length === 1 ? 'book' : 'books'}. Search by subject code, course title, programme, or language.`;
                pagination.replaceChildren();
                if (totalPages > 1) {
                    const pageLinks = document.createElement('div');
                    pageLinks.className = 'pagination-links';
                    Array.from({ length: totalPages }, (_, index) => index + 1)
                        .filter((page) => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 2)
                        .forEach((page) => {
                            const button = document.createElement('button');
                            button.type = 'button';
                            button.className = `page-btn${page === currentPage ? ' active' : ''}`;
                            button.textContent = String(page);
                            button.setAttribute('aria-label', `Show page ${page}`);
                            button.addEventListener('click', () => {
                                currentPage = page;
                                render();
                            });
                            pageLinks.append(button);
                        });
                    pagination.append(pageLinks);
                }
                const next = new URLSearchParams();
                if (searchInput.value.trim()) next.set('q', searchInput.value.trim());
                if (programme) next.set('programme', programme);
                if (language) next.set('lang', language);
                const suffix = next.toString();
                history.replaceState(null, '', `${window.location.pathname}${suffix ? `?${suffix}` : ''}`);
            };

            form.addEventListener('submit', (event) => {
                event.preventDefault();
                currentPage = 1;
                render();
            });
            searchInput.addEventListener('input', () => {
                currentPage = 1;
                render();
            });
            programmeInput.addEventListener('change', () => {
                currentPage = 1;
                render();
            });
            languageInput.addEventListener('change', () => {
                currentPage = 1;
                render();
            });
            render();
        }).catch((error) => {
            console.error('Study material search data could not be loaded:', error);
            showGlobalMessage(`Study material search is unavailable. ${error.message}`);
        });
    }

    function wireAdsenseAds(settings) {
        if (settings.ads_mode !== 'adsense') return;
        const publisherId = String(settings.adsense_publisher_id || '');
        if (!/^ca-pub-\d+$/.test(publisherId)) {
            console.error('AdSense is enabled, but the publisher ID is invalid.');
            return;
        }

        const placements = [
            { selector: '.ad-slot-header', slot: settings.adsense_header_slot, format: 'auto' },
            { selector: '.ad-slot-inarticle', slot: settings.adsense_inarticle_slot, format: 'fluid' },
            { selector: '.ad-slot-sidebar', slot: settings.adsense_sidebar_slot, format: 'autorelaxed' },
            { selector: '.ad-slot-download', slot: settings.adsense_download_slot, format: 'auto' },
        ].filter((placement) => /^\d+$/.test(String(placement.slot || '')));
        if (placements.length === 0) return;

        if (/^\/study-materials\/?$/.test(window.location.pathname)
            && settings.adsense_sidebar_slot
            && !document.querySelector('.ad-slot-sidebar')) {
            const grid = document.querySelector('.grid-3');
            if (grid) {
                const placement = document.createElement('div');
                placement.className = 'ad-container ad-placeholder-box ad-slot-sidebar';
                placement.setAttribute('aria-label', 'Advertisement');
                grid.insertAdjacentElement('afterend', placement);
            }
        }

        let loader = document.getElementById('ignousAdsenseLoader');
        if (!loader) {
            loader = document.createElement('script');
            loader.id = 'ignousAdsenseLoader';
            loader.async = true;
            loader.crossOrigin = 'anonymous';
            loader.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(publisherId)}`;
            document.head.append(loader);
        }

        placements.forEach((placement) => {
            document.querySelectorAll(placement.selector).forEach((container) => {
                if (container.dataset.adsenseMounted === 'true') return;
                const ad = document.createElement('ins');
                ad.className = 'adsbygoogle';
                ad.style.display = 'block';
                ad.dataset.adClient = publisherId;
                ad.dataset.adSlot = String(placement.slot);
                ad.dataset.adFormat = placement.format;
                ad.dataset.fullWidthResponsive = 'true';
                if (placement.format === 'fluid') {
                    ad.style.textAlign = 'center';
                    ad.dataset.adLayout = 'in-article';
                }
                const collapseUnfilledAd = () => {
                    if (ad.dataset.adStatus !== 'unfilled') return;
                    container.hidden = true;
                    adStatusObserver.disconnect();
                };
                const adStatusObserver = new MutationObserver(collapseUnfilledAd);
                adStatusObserver.observe(ad, {
                    attributes: true,
                    attributeFilter: ['data-ad-status']
                });
                container.replaceChildren(ad);
                container.classList.remove('ad-placeholder-box');
                container.dataset.adsenseMounted = 'true';
                try {
                    (window.adsbygoogle = window.adsbygoogle || []).push({});
                    collapseUnfilledAd();
                } catch (error) {
                    adStatusObserver.disconnect();
                    container.dataset.adsenseMounted = 'false';
                    console.warn('AdSense could not initialize this placement:', error);
                }
            });
        });
    }

    function renderAssignmentRow(item) {
        const programmes = Array.isArray(item.programmes_list)
            ? item.programmes_list
            : String(item.programme || '').split(',').map((programme) => programme.trim()).filter(Boolean);
        const subjectUrl = `/subject/assignment/${encodeURIComponent(item.subject_code || '')}/`;
        const dueDates = [
            item.due_date_june ? `<div>June: <strong>${escapeHtml(item.due_date_june)}</strong></div>` : '',
            item.due_date_dec ? `<div>Dec: <strong>${escapeHtml(item.due_date_dec)}</strong></div>` : ''
        ].filter(Boolean).join('') || '<span>As per Notification</span>';
        const programmeLinks = programmes.slice(0, 4).map((programme) =>
            `<a href="/assignments?programme=${encodeURIComponent(programme)}" class="prog-mini-badge">${escapeHtml(programme)}</a>`
        ).join('');

        return `<tr>
            <td style="color:var(--slate-500);font-weight:600;">#${escapeHtml(item.sr_no || item.id)}</td>
            <td><a href="${subjectUrl}" class="subj-code-tag">${escapeHtml(item.subject_code)}</a>
                <div style="font-size:0.78rem;color:var(--slate-500);max-width:240px;">${escapeHtml(item.subject_name)}</div></td>
            <td><div class="prog-tags-wrap">${programmeLinks}${programmes.length > 4 ? `<span class="prog-mini-badge" title="${escapeHtml(item.programme)}">+${programmes.length - 4}</span>` : ''}</div></td>
            <td><span class="badge badge-blue">${escapeHtml(item.medium)}</span></td>
            <td><strong>${escapeHtml(item.valid_for_session)}</strong></td>
            <td>${escapeHtml(item.max_marks)} (${escapeHtml(item.weightage)}%)</td>
            <td style="font-size:0.8rem;">${dueDates}</td>
            <td style="font-size:0.78rem;color:var(--slate-500);">${escapeHtml(item.last_modified)}</td>
            <td><div class="d-flex gap-2">
                <button type="button" class="btn btn-primary btn-sm trigger-download-ad" data-url="${escapeHtml(item.url)}" data-title="IGNOU ${escapeHtml(item.subject_code)} Assignment PDF (${escapeHtml(item.medium)})"><i class="fa-solid fa-download"></i> PDF</button>
                <button type="button" class="btn btn-outline btn-sm trigger-pdf-preview" data-url="${escapeHtml(item.url)}" data-title="IGNOU ${escapeHtml(item.subject_code)} Assignment Preview" title="Preview PDF"><i class="fa-solid fa-eye"></i></button>
                <a href="${subjectUrl}" class="btn btn-amber btn-sm" title="Read Subject Blog & Solved Video"><i class="fa-solid fa-book-open"></i> Guide</a>
            </div></td>
        </tr>`;
    }

    function wireAssignments() {
        const table = Array.from(document.querySelectorAll('.ignous-table')).find((candidate) =>
            candidate.textContent.includes('Subject Code') && candidate.textContent.includes('Submission Due Date')
        );
        const form = document.querySelector('form[action="/assignments"], form[action="/assignments/"]');
        if (!table || !form) {
            return;
        }
        const body = table.tBodies[0];
        if (!body) {
            return;
        }
        const queryInput = form.elements.namedItem('q');
        const programmeInput = form.elements.namedItem('programme');
        const mediumInput = form.elements.namedItem('medium');
        const sessionInput = form.elements.namedItem('session');
        const pagination = document.querySelector('.pagination-bar');
        const pageSize = 30;
        let allAssignments = [];
        let currentPage = 1;

        const params = new URLSearchParams(window.location.search);
        if (queryInput) queryInput.value = params.get('q') || queryInput.value;
        if (programmeInput) programmeInput.value = params.get('programme') || programmeInput.value;
        if (mediumInput) mediumInput.value = params.get('medium') || mediumInput.value;
        if (sessionInput) sessionInput.value = params.get('session') || sessionInput.value;
        currentPage = Math.max(1, Number(params.get('page') || 1));

        function render() {
            const query = String(queryInput ? queryInput.value : '').trim().toUpperCase();
            const programme = String(programmeInput ? programmeInput.value : '').trim().toUpperCase();
            const medium = String(mediumInput ? mediumInput.value : '').trim().toLowerCase();
            const session = String(sessionInput ? sessionInput.value : '').trim().toLowerCase();
            const matches = allAssignments.filter((item) => {
                const itemProgrammes = Array.isArray(item.programmes_list) ? item.programmes_list : [];
                const haystack = `${item.subject_code || ''} ${item.subject_name || ''} ${item.programme || ''}`.toUpperCase();
                return (!query || haystack.includes(query))
                    && (!programme || itemProgrammes.some((itemProgramme) => String(itemProgramme).toUpperCase() === programme) || String(item.programme || '').toUpperCase().includes(programme))
                    && (!medium || String(item.medium || '').toLowerCase().includes(medium))
                    && (!session || String(item.valid_for_session || '').toLowerCase().includes(session));
            });
            const totalPages = Math.max(1, Math.ceil(matches.length / pageSize));
            currentPage = Math.min(currentPage, totalPages);
            const start = (currentPage - 1) * pageSize;
            const visible = matches.slice(start, start + pageSize);
            body.innerHTML = visible.length
                ? visible.map(renderAssignmentRow).join('')
                : `<tr><td colspan="9" class="text-center" style="padding:40px;"><h3>No matching IGNOU Assignment found for "${escapeHtml(query || programme)}"</h3><p class="mt-2 mb-3">Try clearing filters or raise a support ticket and we will upload the PDF within 24 hours!</p><a href="/support" class="btn btn-primary btn-sm"><i class="fa-solid fa-headset"></i> Request Assignment PDF</a></td></tr>`;
            const badge = document.querySelector('.section-header .badge');
            if (badge) badge.textContent = `${matches.length.toLocaleString()} VERIFIED ASSIGNMENT PDFS`;
            const title = document.querySelector('.section-header h1');
            if (title) title.textContent = `IGNOU Assignments 2026–2027 PDF Download ${programme ? `(${programme})` : ''} ${query ? `— ${query}` : ''}`;
            if (pagination) {
                pagination.innerHTML = `<div style="font-size:0.88rem;color:var(--slate-600);">Showing Page <strong>${currentPage}</strong> of <strong>${totalPages}</strong> (Total ${matches.length.toLocaleString()} IGNOU Assignments)</div><div class="pagination-links">${Array.from({ length: totalPages }, (_, index) => index + 1).filter((page) => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 2).map((page) => `<button type="button" class="page-btn ${page === currentPage ? 'active' : ''}" data-page="${page}">${page}</button>`).join('')}</div>`;
                pagination.querySelectorAll('[data-page]').forEach((button) => button.addEventListener('click', () => {
                    currentPage = Number(button.getAttribute('data-page'));
                    render();
                    window.scrollTo({ top: form.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' });
                }));
            }
            const next = new URLSearchParams();
            if (query) next.set('q', queryInput.value.trim());
            if (programme) next.set('programme', programmeInput.value);
            if (medium) next.set('medium', mediumInput.value);
            if (session) next.set('session', sessionInput.value);
            if (currentPage > 1) next.set('page', String(currentPage));
            const suffix = next.toString();
            history.replaceState(null, '', `${window.location.pathname}${suffix ? `?${suffix}` : ''}`);
        }

        form.addEventListener('submit', (event) => {
            event.preventDefault();
            currentPage = 1;
            render();
        });
        form.querySelectorAll('select').forEach((select) => select.addEventListener('change', () => {
            currentPage = 1;
            render();
        }));
        Promise.all([
            loadContent('assignments', 'assignments.json'),
            loadContent('programmes', 'programmes_index.json')
        ]).then(([assignments, programmes]) => {
            allAssignments = assignments;
            if (programmeInput && programmeInput.options.length <= 1) {
                programmeInput.insertAdjacentHTML('beforeend', programmes.map((item) =>
                    `<option value="${escapeHtml(item.code)}">${escapeHtml(item.code)} (${Number(item.assignments_count || 0)} PDFs)</option>`
                ).join(''));
                programmeInput.value = params.get('programme') || '';
            }
            render();
        }).catch((error) => {
            console.error('Assignment data could not be loaded:', error);
            showGlobalMessage(`Assignment data could not be loaded. ${error.message}`);
        });
    }

    function wireProgrammePage() {
        const match = window.location.pathname.match(/^\/programme\/([^/]+)\/?$/i);
        if (!match) return;
        const code = decodeURIComponent(match[1]).toUpperCase();
        const table = Array.from(document.querySelectorAll('.ignous-table')).find((candidate) =>
            candidate.textContent.includes('Course Title') && candidate.textContent.includes('Assignment PDF')
        );
        if (!table || !table.tBodies[0]) return;

        loadContent('assignments', 'assignments.json').then((assignments) => {
            const matching = assignments.filter((item) => {
                const programmes = Array.isArray(item.programmes_list) ? item.programmes_list : [];
                return programmes.some((programme) => String(programme).toUpperCase() === code)
                    || String(item.programme || '').toUpperCase().includes(code);
            }).slice(0, 50);
            table.tBodies[0].innerHTML = matching.length ? matching.map((item) => `<tr>
                <td><a href="/subject/assignment/${encodeURIComponent(item.subject_code || '')}/" class="subj-code-tag">${escapeHtml(item.subject_code)}</a></td>
                <td><strong>${escapeHtml(item.subject_name)}</strong></td>
                <td><span class="badge badge-blue">${escapeHtml(item.medium)}</span></td>
                <td>${escapeHtml(item.valid_for_session)}</td>
                <td>${escapeHtml(item.max_marks)} (${escapeHtml(item.weightage)}%)</td>
                <td style="font-size:0.8rem;">${item.due_date_june ? `<div>June: ${escapeHtml(item.due_date_june)}</div>` : ''}${item.due_date_dec ? `<div>Dec: ${escapeHtml(item.due_date_dec)}</div>` : ''}</td>
                <td><div class="d-flex gap-2">
                    <button type="button" class="btn btn-primary btn-sm trigger-download-ad" data-url="${escapeHtml(item.url)}" data-title="IGNOU ${code} - ${escapeHtml(item.subject_code)} Assignment PDF"><i class="fa-solid fa-download"></i> Assignment</button>
                    <a href="/subject/pyq/${encodeURIComponent(item.subject_code || '')}/" class="btn btn-amber btn-sm"><i class="fa-solid fa-file-circle-question"></i> PYQ Blog</a>
                    <a href="/subject/assignment/${encodeURIComponent(item.subject_code || '')}/" class="btn btn-outline btn-sm">Guide</a>
                </div></td>
            </tr>`).join('') : '<tr><td colspan="7">No current assignment data is available for this programme.</td></tr>';
        }).catch((error) => {
            console.error('Programme assignments could not be refreshed:', error);
            showGlobalMessage(`Programme data could not be refreshed. ${error.message}`);
        });
    }

    function wireSubjectPage() {
        const match = window.location.pathname.match(/^\/subject\/(assignment|pyq|study-material|notes)\/([^/]+)\/?$/i);
        if (!match) return;
        const type = match[1].toLowerCase();
        const code = decodeURIComponent(match[2]).toUpperCase();
        Promise.all([
            loadContent('subjects', 'subjects_catalog.json'),
            loadContent('assignments', 'assignments.json')
        ]).then(([subjects, assignments]) => {
            const subject = subjects.find((item) => String(item.subject_code || '').toUpperCase() === code);
            if (!subject) return;
            const name = subject.subject_name || `IGNOU ${code} Course`;
            const programmeList = Array.isArray(subject.programmes) ? subject.programmes : [];
            let title;
            if (type === 'pyq') title = `IGNOU ${code} (${name}) Previous Year Question Papers (PYQ) PDF Download & Solved Video`;
            else if (type === 'study-material') title = `IGNOU ${code} (${name}) Study Material Books PDF Download (eGyanKosh)`;
            else if (type === 'notes') title = `IGNOU ${code} (${name}) Short Exam Notes, Important Questions & Guess Paper PDF`;
            else title = `IGNOU ${code} (${name}) Assignment 2026-27 PDF Download & Solved TMA Guide`;
            const heading = document.querySelector('.article-box h1');
            if (heading) heading.textContent = title;
            document.title = `${title} | IGNOUS (ignous.in) - IGNOU Student Hub`;
            const description = document.querySelector('meta[name="description"]');
            if (description) description.content = `IGNOU ${code} ${name} materials, verified assignment PDFs, eGyanKosh resources and student guides for ${programmeList.slice(0, 5).join(', ') || 'IGNOU ODL and Online programmes'}.`;
            const titleCell = document.querySelectorAll('.article-box .ignous-table tbody tr')[1]?.cells[1];
            if (titleCell) titleCell.innerHTML = `<strong>${escapeHtml(name)}</strong>`;
            const programmeCell = document.querySelectorAll('.article-box .ignous-table tbody tr')[2]?.cells[1];
            if (programmeCell) {
                programmeCell.innerHTML = `<div class="prog-tags-wrap" style="max-width:100%;">${programmeList.length ? programmeList.map((programme) => `<a href="/programme/${encodeURIComponent(programme)}/" class="prog-mini-badge">${escapeHtml(programme)}</a>`).join('') : '<span class="prog-mini-badge">IGNOU Degree / Diploma</span>'}</div>`;
            }
            const assignmentTable = Array.from(document.querySelectorAll('.article-box .ignous-table')).find((table) =>
                table.textContent.includes('Due Date (June / Dec)') && table.tHead
            );
            if (assignmentTable && assignmentTable.tBodies[0]) {
                const subjectAssignments = assignments.filter((item) => String(item.subject_code || '').toUpperCase() === code);
                assignmentTable.tBodies[0].innerHTML = subjectAssignments.length ? subjectAssignments.map((item) => `<tr>
                    <td><strong>${escapeHtml(item.programme)}</strong></td>
                    <td><span class="badge badge-blue">${escapeHtml(item.medium)}</span></td>
                    <td>${escapeHtml(item.valid_for_session)}</td>
                    <td>${escapeHtml(item.max_marks)} (${escapeHtml(item.weightage)}%)</td>
                    <td style="font-size:0.8rem;">${item.due_date_june ? `<div>June: ${escapeHtml(item.due_date_june)}</div>` : ''}${item.due_date_dec ? `<div>Dec: ${escapeHtml(item.due_date_dec)}</div>` : ''}</td>
                    <td><div class="d-flex gap-2"><button type="button" class="btn btn-primary btn-sm trigger-download-ad" data-url="${escapeHtml(item.url)}" data-title="IGNOU ${code} Assignment PDF"><i class="fa-solid fa-download"></i> Download PDF</button><button type="button" class="btn btn-outline btn-sm trigger-pdf-preview" data-url="${escapeHtml(item.url)}" data-title="IGNOU ${code} Assignment Preview"><i class="fa-solid fa-eye"></i> Preview</button></div></td>
                </tr>`).join('') : '<tr><td colspan="6">No current assignment data is available for this subject.</td></tr>';
            }
        }).catch((error) => {
            console.error('Subject details could not be refreshed:', error);
            showGlobalMessage(`Subject data could not be refreshed. ${error.message}`);
        });
    }

    function ticketPayload(form, isContact) {
        const values = new FormData(form);
        if (isContact) {
            return {
                student_name: values.get('name'),
                email: values.get('email'),
                programme: values.get('programme'),
                subject_code: '',
                category: 'Contact Form',
                subject: values.get('subject'),
                message: values.get('message')
            };
        }
        return {
            student_name: values.get('student_name'),
            email: values.get('email'),
            enrollment_no: values.get('enrollment_no'),
            programme: values.get('programme'),
            subject_code: values.get('subject_code'),
            category: values.get('category'),
            subject: values.get('subject'),
            message: values.get('message')
        };
    }

    function wireTicketForms() {
        document.querySelectorAll('form').forEach((form) => {
            const contact = form.querySelector('[name="contact_submit"]');
            const support = form.querySelector('[name="submit_ticket"]');
            if (!contact && !support) {
                return;
            }
            form.addEventListener('submit', async (event) => {
                event.preventDefault();
                if (!configured) {
                    const email = (runtimeSettings && runtimeSettings.support_email) || 'support@ignous.in';
                    showMessage(form, `To serve you faster without database delays, please email us directly at ${email} or reach us on our Telegram / WhatsApp channel linked in the footer. We reply within 24 hours!`, 'success');
                    return;
                }
                const button = form.querySelector('[type="submit"]');
                if (button) button.disabled = true;
                try {
                    const response = await request('/functions/v1/submit-ticket', {
                        method: 'POST',
                        body: JSON.stringify(ticketPayload(form, Boolean(contact)))
                    });
                    form.reset();
                    showMessage(form, `${response.message} Save your ticket ID: ${response.ticket_code}`, 'success');
                } catch (error) {
                    console.error('Ticket submission failed:', error);
                    showMessage(form, error.message, 'error');
                } finally {
                    if (button) button.disabled = false;
                }
            });
        });

        document.querySelectorAll('[name="track"]').forEach((tracker) => {
            tracker.placeholder = 'Enter the ticket ID shown after your request was submitted';
        });

        document.querySelectorAll('form').forEach((trackerForm) => {
            const tracker = trackerForm.querySelector('[name="track"]');
            if (!tracker) return;
            trackerForm.addEventListener('submit', async (event) => {
                event.preventDefault();
                const code = tracker.value.trim();
                const oldResult = trackerForm.querySelector('[data-ticket-result]');
                if (oldResult) oldResult.remove();
                const result = document.createElement('div');
                result.className = 'el-notice mt-3';
                result.dataset.ticketResult = 'true';
                result.setAttribute('role', 'status');
                trackerForm.insertAdjacentElement('afterend', result);
                result.textContent = 'Looking up your ticket...';
                try {
                    const response = await request('/functions/v1/track-ticket', {
                        method: 'POST',
                        body: JSON.stringify({ ticket_code: code })
                    });
                    const ticket = response.ticket;
                    result.innerHTML = `<strong>Ticket ${escapeHtml(ticket.ticket_code)} — ${escapeHtml(ticket.subject)}</strong><span class="badge ${ticket.status === 'Replied' ? 'badge-green' : 'badge-amber'}">${escapeHtml(ticket.status)}</span><p class="mt-1">${escapeHtml(ticket.admin_reply || 'Your request has been received and is being reviewed.')}</p>`;
                } catch (error) {
                    console.error('Ticket lookup failed:', error);
                    result.textContent = error.message;
                }
            });
        });
    }

    function getAdminSession() {
        try {
            const value = sessionStorage.getItem('ignousAdminSession');
            const session = value ? JSON.parse(value) : null;
            if (!session || Number(session.expires_at) * 1000 <= Date.now()) {
                sessionStorage.removeItem('ignousAdminSession');
                return null;
            }
            return session;
        } catch {
            sessionStorage.removeItem('ignousAdminSession');
            return null;
        }
    }

    async function adminRequest(path, options) {
        const session = getAdminSession();
        if (!session) throw new Error('Your admin session has expired. Sign in again.');
        return request(path, {
            ...options,
            headers: {
                ...(options && options.headers ? options.headers : {}),
                Authorization: `Bearer ${session.access_token}`
            }
        });
    }

    function wireAdmin() {
        const loginForm = document.getElementById('adminLoginForm');
        const workspace = document.getElementById('adminWorkspace');
        const loginPanel = document.getElementById('adminLoginPanel');
        const loginMessage = document.getElementById('adminLoginMessage');
        const workspaceMessage = document.getElementById('adminWorkspaceMessage');
        if (!workspace || !loginPanel) return;

        const message = (text, error) => {
            const messageTarget = workspace.hidden ? loginMessage : workspaceMessage;
            if (!messageTarget) return;
            messageTarget.textContent = text;
            messageTarget.className = `el-notice${error ? ' admin-error' : ''}`;
            messageTarget.hidden = false;
        };
        const showSignedIn = () => {
            loginPanel.hidden = true;
            workspace.hidden = false;
            loadAdminRecords().catch((error) => {
                console.error('Loading admin records failed:', error);
                message(error.message, true);
            });
        };

        if (getAdminSession()) showSignedIn();
        if (loginForm) {
            loginForm.addEventListener('submit', async (event) => {
                event.preventDefault();
                const form = new FormData(loginForm);
                try {
                    const response = await request('/auth/v1/token?grant_type=password', {
                        method: 'POST',
                        body: JSON.stringify({
                            email: form.get('email'),
                            password: form.get('password')
                        })
                    });
                    sessionStorage.setItem('ignousAdminSession', JSON.stringify(response));
                    showSignedIn();
                    message('Signed in to the content manager.', false);
                } catch (error) {
                    console.error('Admin sign-in failed:', error);
                    message(error.message, true);
                }
            });
        }

        document.getElementById('adminLogout')?.addEventListener('click', () => {
            sessionStorage.removeItem('ignousAdminSession');
            workspace.hidden = true;
            loginPanel.hidden = false;
            loginForm?.reset();
        });

        const kindSelect = document.getElementById('contentKind');
        const recordSelect = document.getElementById('contentRecord');
        const searchInput = document.getElementById('adminRecordSearch');
        const editor = document.getElementById('contentEditor');
        let records = [];
        async function loadAdminRecords() {
            if (kindSelect.value === 'support_tickets') {
                const query = new URLSearchParams({
                    select: 'id,ticket_code,student_name,email,enrollment_no,programme,subject_code,category,subject,message,status,admin_reply,created_at',
                    order: 'created_at.desc',
                    limit: '100'
                });
                const search = (searchInput?.value || '').trim().replace(/[^a-z0-9_-]/gi, '');
                if (search) query.set('ticket_code', `ilike.*${search}*`);
                const tickets = await adminRequest(`/rest/v1/support_tickets?${query}`);
                records = tickets;
                recordSelect.innerHTML = tickets.map((item, index) =>
                    `<option value="${index}">${escapeHtml(item.ticket_code)} — ${escapeHtml(item.subject)}</option>`
                ).join('');
            } else {
                const query = new URLSearchParams({
                    select: 'kind,content_key,payload',
                    kind: `eq.${kindSelect.value}`,
                    order: 'content_key.asc',
                    limit: '500'
                });
                const search = (searchInput?.value || '').trim().replace(/[^a-z0-9_-]/gi, '');
                if (search) {
                    query.set('or', `(content_key.ilike.*${search}*,payload->>subject_code.ilike.*${search}*,payload->>programme.ilike.*${search}*)`);
                }
                records = await adminRequest(`/rest/v1/site_content?${query}`);
                recordSelect.innerHTML = records.map((item, index) =>
                    `<option value="${index}">${escapeHtml(item.content_key)}</option>`
                ).join('');
            }
            recordSelect.dispatchEvent(new Event('change'));
        }

        recordSelect.addEventListener('change', () => {
            const selected = records[Number(recordSelect.value)];
            if (selected) {
                editor.value = JSON.stringify(kindSelect.value === 'support_tickets' ? selected : selected.payload, null, 2);
            } else {
                editor.value = '';
            }
        });
        searchInput?.addEventListener('change', () => {
            loadAdminRecords().catch((error) => {
                console.error('Searching admin records failed:', error);
                message(error.message, true);
            });
        });
        kindSelect.addEventListener('change', () => {
            loadAdminRecords().catch((error) => {
                console.error('Loading admin records failed:', error);
                message(error.message, true);
            });
        });
        document.getElementById('reloadAdminRecords')?.addEventListener('click', () => {
            loadAdminRecords().catch((error) => message(error.message, true));
        });

        document.getElementById('saveAdminRecord')?.addEventListener('click', async () => {
            try {
                const payload = JSON.parse(editor.value);
                const selected = records[Number(recordSelect.value)];
                if (kindSelect.value === 'support_tickets') {
                    if (!selected) throw new Error('Select a support ticket first.');
                    const { status, admin_reply } = payload;
                    await adminRequest(`/rest/v1/support_tickets?id=eq.${encodeURIComponent(selected.id)}`, {
                        method: 'PATCH',
                        headers: { Prefer: 'return=minimal' },
                        body: JSON.stringify({ status, admin_reply })
                    });
                } else {
                    if (!selected) throw new Error('Select a content item first.');
                    await adminRequest(`/rest/v1/site_content?kind=eq.${encodeURIComponent(selected.kind)}&content_key=eq.${encodeURIComponent(selected.content_key)}`, {
                        method: 'PATCH',
                        headers: { Prefer: 'return=minimal' },
                        body: JSON.stringify({ payload, updated_at: new Date().toISOString() })
                    });
                }
                message('Changes saved in Supabase.', false);
                await loadAdminRecords();
            } catch (error) {
                console.error('Saving admin record failed:', error);
                message(error instanceof SyntaxError ? 'The editor content must be valid JSON.' : error.message, true);
            }
        });

        document.getElementById('createAdminRecord')?.addEventListener('click', async () => {
            if (kindSelect.value === 'support_tickets') {
                message('Support tickets are created from the public support form.', true);
                return;
            }
            const contentKey = window.prompt('Enter a unique key for this content item:');
            if (!contentKey) return;
            try {
                const payload = JSON.parse(editor.value || '{}');
                await adminRequest('/rest/v1/site_content', {
                    method: 'POST',
                    headers: { Prefer: 'return=minimal,resolution=merge-duplicates' },
                    body: JSON.stringify({ kind: kindSelect.value, content_key: contentKey.trim(), payload })
                });
                message('Content created in Supabase.', false);
                await loadAdminRecords();
            } catch (error) {
                console.error('Creating admin record failed:', error);
                message(error instanceof SyntaxError ? 'The editor content must be valid JSON.' : error.message, true);
            }
        });

    }

    function safePostUrl(value) {
        const raw = String(value || '').trim();
        if (!raw) return '';
        try {
            const parsed = new URL(raw, window.location.origin);
            return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : '';
        } catch {
            return '';
        }
    }

    function sanitizePostHtml(value) {
        const template = document.createElement('template');
        template.innerHTML = String(value || '');
        template.content.querySelectorAll('script,iframe,object,embed,form,base,meta,link,style').forEach((node) => node.remove());
        template.content.querySelectorAll('*').forEach((element) => {
            Array.from(element.attributes).forEach((attribute) => {
                const name = attribute.name.toLowerCase();
                if (name.startsWith('on') || name === 'srcdoc') {
                    element.removeAttribute(attribute.name);
                } else if (name === 'href' || name === 'src') {
                    const safe = safePostUrl(attribute.value);
                    if (!safe) element.removeAttribute(attribute.name);
                    else element.setAttribute(attribute.name, safe);
                } else if (name === 'style' && /url\s*\(|expression\s*\(|@import|javascript:/i.test(attribute.value)) {
                    element.removeAttribute(attribute.name);
                }
            });
        });
        return template.innerHTML;
    }

    function renderPostBlock(block) {
        if (!block || typeof block !== 'object') return '';
        const text = (value) => escapeHtml(value || '');
        if (block.type === 'heading') {
            const tag = ['h1', 'h2', 'h3', 'h4'].includes(block.level) ? block.level : 'h2';
            const align = ['left', 'center', 'right', 'justify'].includes(block.align) ? block.align : 'left';
            return `<${tag} class="el-heading" style="text-align:${align};">${text(block.text)}</${tag}>`;
        }
        if (block.type === 'paragraph') return `<div class="el-paragraph">${sanitizePostHtml(block.content)}</div>`;
        if (block.type === 'image') {
            const url = safePostUrl(block.url);
            return url ? `<figure class="el-image-figure"><img src="${escapeHtml(url)}" alt="${text(block.alt || 'IGNOU Study Material Image - IGNOUS')}" loading="lazy" class="el-image">${block.caption ? `<figcaption>${text(block.caption)}</figcaption>` : ''}</figure>` : '';
        }
        if (block.type === 'youtube') {
            const raw = String(block.url || '');
            let videoId = '';
            try {
                const parsed = new URL(raw);
                videoId = parsed.hostname.includes('youtu.be')
                    ? parsed.pathname.slice(1)
                    : parsed.searchParams.get('v') || parsed.pathname.match(/\/(?:embed|shorts)\/([^/]+)/)?.[1] || '';
            } catch {
                videoId = /^[A-Za-z0-9_-]{11}$/.test(raw) ? raw : '';
            }
            return videoId
                ? `<div class="el-video-card"><div class="video-responsive"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}" title="${text(block.caption || 'IGNOU Video Solution by IGNOUS')}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>${block.caption ? `<div class="video-caption"><i class="fa-brands fa-youtube text-danger"></i> ${text(block.caption)}</div>` : ''}</div>`
                : '';
        }
        if (block.type === 'download_card') {
            const url = safePostUrl(block.url);
            return url ? `<div class="el-download-card"><div class="el-dl-info"><span class="badge badge-blue">${text(block.subject_code || 'IGNOU PDF')}</span><span class="badge badge-green">${text(block.session || '2026-27')}</span><h4>${text(block.title || 'Download IGNOU Material PDF')}</h4></div><button type="button" class="btn btn-primary trigger-download-ad" data-url="${escapeHtml(url)}" data-title="${text(block.subject_code || 'IGNOU PDF')} - ${text(block.title || 'Download IGNOU Material PDF')}"><i class="fa-solid fa-file-arrow-down"></i> Download PDF</button></div>` : '';
        }
        if (block.type === 'html') return `<div class="el-custom-html">${sanitizePostHtml(block.code)}</div>`;
        if (block.type === 'faq') {
            const items = Array.isArray(block.items)
                ? block.items
                : [{ q: block.question, a: block.answer }];
            return `<div class="el-faq-list">${items.map((item) => `<details class="faq-item"><summary>${text(item.q)}</summary><div class="faq-body"><p>${text(item.a)}</p></div></details>`).join('')}</div>`;
        }
        if (block.type === 'notice') {
            const style = ['info', 'success', 'warning', 'danger'].includes(block.style) ? block.style : 'info';
            return `<div class="el-notice el-notice-${style}"><strong><i class="fa-solid fa-circle-info"></i> ${text(block.title || 'Important IGNOU Update')}</strong><p>${text(block.text)}</p></div>`;
        }
        if (block.type === 'cta_app') {
            const url = safePostUrl(runtimeSettings.play_store_url);
            return `<div class="el-app-cta"><div class="el-app-cta-content"><span class="badge badge-amber"><i class="fa-solid fa-star"></i> IGNOUS Official App</span><h3>${text(block.title || 'Download IGNOUS Mobile App for Solved Assignments & PYQs')}</h3><p>${text(block.subtitle || 'Get solved PDFs, handwritten assignments, exam notes, and video lectures in our Play Store app.')}</p></div>${url ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="btn btn-amber btn-lg"><i class="fa-brands fa-google-play"></i> Get it on Google Play</a>` : ''}</div>`;
        }
        if (block.type === 'ad_slot') {
            if (runtimeSettings.ads_mode === 'off') return '';
            if (runtimeSettings.ads_mode === 'adsense') {
                return '<div class="ad-container ad-placeholder-box ad-slot-inarticle" aria-label="Advertisement"></div>';
            }
            const playStoreUrl = safePostUrl(runtimeSettings.play_store_url);
            return `<div class="ad-container ad-placeholder-box ad-slot-inarticle"><div class="ad-badge-top">SPONSORED • IGNOUS OFFICIAL APP</div><div class="ad-promo-inner"><div class="ad-promo-icon"><i class="fa-brands fa-google-play"></i></div><div class="ad-promo-copy"><strong>Get IGNOU Solved Assignments, Solved PYQs, Notes &amp; Video Lectures!</strong><span>Download the official ${escapeHtml(runtimeSettings.app_name || 'IGNOUS')} app for instant offline access.</span></div>${playStoreUrl ? `<a href="${escapeHtml(playStoreUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-amber btn-sm">Download App</a>` : ''}</div></div>`;
        }
        return '';
    }

    async function wirePublishedPostPage() {
        const match = window.location.pathname.match(/^\/blog\/([^/]+)\/?$/i);
        if (!match || !document.querySelector('main')) return;
        // Preserve rich pre-rendered static SEO articles untouched
        if (document.body.dataset.staticArticle === 'true') {
            try {
                runtimeSettings = await loadRuntimeSettings();
                wireAdsenseAds(runtimeSettings);
            } catch (e) {
                console.warn('Settings load skipped:', e);
            }
            return;
        }
        let post = null;
        try {
            runtimeSettings = await loadRuntimeSettings();
            const slug = decodeURIComponent(match[1]);
            if (configured) {
                const query = new URLSearchParams({
                    select: 'payload',
                    kind: 'eq.posts',
                    'payload->>slug': `eq.${slug}`,
                    limit: '1'
                });
                const rows = await request(`/rest/v1/site_content?${query}`);
                post = rows.length ? rows[0].payload : null;
            }
            if (!post) {
                const posts = await loadStaticData('posts.json');
                post = posts.find((item) => item.slug === slug && (item.status || 'published') === 'published') || null;
            }
            if (!post || post.status === 'draft') {
                throw new Error('This post or page is not available.');
            }
            const canonicalPath = `/blog/${encodeURIComponent(post.slug)}/`;
            document.title = post.meta_title || `${post.title} | IGNOUS`;
            const description = document.querySelector('meta[name="description"]');
            if (description && post.meta_description) description.content = post.meta_description;
            const canonical = document.querySelector('link[rel="canonical"]');
            if (canonical) canonical.href = `${window.location.origin}${canonicalPath}`;
            const main = document.querySelector('main');
            const content = [
                Array.isArray(post.blocks) ? post.blocks.map(renderPostBlock).join('') : '',
                sanitizePostHtml(post.raw_html || '')
            ].join('');
            const thumbnail = safePostUrl(post.thumbnail);
            main.innerHTML = `<div class="container"><nav aria-label="Breadcrumb" class="breadcrumb-nav"><a href="/">Home</a><span>/</span><a href="/blog/">Blog</a><span>/</span><strong>${escapeHtml(post.title)}</strong></nav><article class="article-box">${thumbnail ? `<img class="el-image mb-3" src="${escapeHtml(thumbnail)}" alt="${escapeHtml(post.title)}" loading="lazy">` : ''}<span class="badge badge-blue">${escapeHtml(post.category || 'IGNOUS')}</span><h1 class="mt-2">${escapeHtml(post.title)}</h1>${post.excerpt ? `<p class="lead">${escapeHtml(post.excerpt)}</p>` : ''}${post.youtube_url ? renderPostBlock({ type: 'youtube', url: post.youtube_url, caption: post.title }) : ''}<div class="post-content el-raw-html-container">${content || '<p>Content will be available soon.</p>'}</div></article></div>`;
            wireAdsenseAds(runtimeSettings);
        } catch (error) {
            console.error('Published post could not be loaded:', error);
            const main = document.querySelector('main');
            if (main) main.innerHTML = `<div class="container"><div class="el-notice" role="status">${escapeHtml(error.message)}</div><a class="btn btn-outline mt-3" href="/blog/">Back to blog</a></div>`;
        }
    }

    async function wireLiveSiteSettings() {
        try {
            runtimeSettings = await loadRuntimeSettings();
            const settings = runtimeSettings;
            wireAdsenseAds(settings);
            document.querySelectorAll('.site-brand, .footer-brand').forEach((anchor) => {
                if (anchor.querySelector('.brand-mark-stack')) return;
                if (settings.logo_mode === 'image' && safePostUrl(settings.logo_image_url)) {
                    const isFooter = anchor.classList.contains('footer-brand');
                    anchor.innerHTML = `<span class="dynamic-logo-wrap${isFooter ? ' dynamic-logo-footer' : ''}" aria-label="${escapeHtml(settings.site_name || 'IGNOUS')} Logo"><span class="brand-mark-stack"><img src="${escapeHtml(safePostUrl(settings.logo_image_url))}" alt="${escapeHtml(settings.site_name || 'IGNOUS')} logo" class="brand-logo-img" width="40" height="40"><span class="brand-mark-sub">IGNOU</span></span><span class="dynamic-logo-text"><span class="dynamic-logo-main" style="color:${isFooter ? '#FFFFFF' : '#0F172A'};">${escapeHtml(settings.logo_primary_text || 'IGNOUS')}<span class="dynamic-logo-badge">${escapeHtml(settings.logo_badge_text || '.IN')}</span></span><span class="dynamic-logo-sub" style="color:${isFooter ? '#93C5FD' : '#5B47F5'};">${escapeHtml(settings.logo_subtitle || 'IGNOU STUDENT HUB')}</span></span></span>`;
                    return;
                }
                const primary = anchor.querySelector('.dynamic-logo-main');
                const badge = anchor.querySelector('.dynamic-logo-badge');
                const subtitle = anchor.querySelector('.dynamic-logo-sub');
                if (primary && badge && subtitle) {
                    primary.firstChild.nodeValue = settings.logo_primary_text || 'IGNOUS';
                    badge.textContent = settings.logo_badge_text || '.IN';
                    subtitle.textContent = settings.logo_subtitle || 'IGNOU STUDENT HUB';
                }
            });
            const playStoreUrl = safePostUrl(settings.play_store_url);
            if (playStoreUrl) {
                document.querySelectorAll('.ticker-app-btn, .app-cta-buttons .btn-amber, .footer-socials a[aria-label="Google Play Store"], .app-showcase-card a.btn-amber')
                    .forEach((anchor) => anchor.href = playStoreUrl);
            }
            const socialLinks = [
                ['YouTube', settings.youtube_channel_url],
                ['Telegram', settings.telegram_url],
                ['WhatsApp', settings.whatsapp_url],
            ];
            socialLinks.forEach(([label, value]) => {
                const url = safePostUrl(value);
                if (url) document.querySelectorAll(`.footer-socials a[aria-label="${label}"]`).forEach((anchor) => anchor.href = url);
            });
            const supportEmail = String(settings.support_email || '').trim();
            if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportEmail)) {
                document.querySelectorAll('a[href^="mailto:"]').forEach((anchor) => anchor.href = `mailto:${encodeURIComponent(supportEmail)}`);
            }
            const navigation = document.querySelector('.main-nav');
            if (navigation) {
                navigation.querySelectorAll('[data-runtime-custom-page]').forEach((link) => link.remove());
                const posts = await loadContent('posts', 'posts.json');
                posts
                    .filter((post) => post.type === 'page' && (post.status || 'published') === 'published')
                    .slice(0, 3)
                    .forEach((post) => {
                        const link = document.createElement('a');
                        link.className = 'nav-link';
                        link.dataset.runtimeCustomPage = 'true';
                        link.href = `/blog/${encodeURIComponent(post.slug || '')}/`;
                        link.textContent = post.title || 'Custom page';
                        navigation.append(link);
                    });
            }
        } catch (error) {
            console.error('Public site settings could not be refreshed:', error);
            showGlobalMessage(`Public site settings could not be refreshed. ${error.message}`);
        }
    }

    async function wireBlogListing() {
        if (!/^\/blog\/?$/.test(window.location.pathname)) return;
        try {
            const posts = await loadContent('posts', 'posts.json');
            const params = new URLSearchParams(window.location.search);
            const category = (params.get('category') || '').toLowerCase();
            const query = (params.get('q') || '').trim().toLowerCase();
            const visible = posts
                .filter((post) => (post.status || 'published') === 'published')
                .filter((post) => !category || String(post.category || '').toLowerCase() === category)
                .filter((post) => !query || `${post.title || ''} ${post.excerpt || ''} ${post.category || ''}`.toLowerCase().includes(query));
            const grid = document.querySelector('.section-pad .grid-3');
            if (!grid) return;
            grid.innerHTML = visible.length ? visible.map((post) => {
                const url = `/blog/${encodeURIComponent(post.slug || '')}/`;
                const thumbnail = safePostUrl(post.thumbnail);
                return `<article class="card" style="padding:0;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;"><div>${thumbnail ? `<a href="${url}"><img src="${escapeHtml(thumbnail)}" alt="${escapeHtml(post.title)}" loading="lazy" style="width:100%;height:200px;object-fit:cover;"></a>` : ''}<div style="padding:20px;"><div class="d-flex justify-between align-center mb-2"><span class="badge badge-blue">${escapeHtml(post.category || 'IGNOU')}</span><small style="color:var(--slate-500);">${escapeHtml(post.created_at || '')}</small></div><h2 style="font-size:1.15rem;margin-bottom:8px;"><a href="${url}" style="color:var(--slate-900);">${escapeHtml(post.title)}</a></h2><p style="font-size:0.88rem;color:var(--slate-600);">${escapeHtml(post.excerpt || '')}</p></div></div><div style="padding:0 20px 20px;"><a href="${url}" class="btn btn-primary btn-sm" style="width:100%;">Read Complete Article <i class="fa-solid fa-arrow-right"></i></a></div></article>`;
            }).join('') : '<div class="card" style="grid-column:1 / -1;text-align:center;padding:40px;"><h3>No blog posts found in this category yet</h3><p class="mt-2">Try another category or search phrase.</p></div>';
        } catch (error) {
            console.error('Blog posts could not be refreshed:', error);
            showGlobalMessage(`Blog posts could not be refreshed. ${error.message}`);
        }
    }

    async function wireNotificationsPage() {
        if (!/^\/notifications\/?$/.test(window.location.pathname)) return;
        try {
            const notifications = await loadContent('notifications', 'notifications.json');
            const category = (new URLSearchParams(window.location.search).get('category') || '').toLowerCase();
            const visible = notifications
                .filter((item) => !category || String(item.category || '').toLowerCase() === category)
                .sort((left, right) => Number(Boolean(right.is_pinned)) - Number(Boolean(left.is_pinned))
                    || String(right.date || '').localeCompare(String(left.date || '')));
            const section = document.querySelector('.section-pad .container');
            if (!section) return;
            let list = Array.from(section.children).find((element) =>
                element !== section.querySelector('.section-header')
                && element.querySelector('article.card')
            );
            if (!list) {
                list = document.createElement('div');
                list.style.cssText = 'display:flex;flex-direction:column;gap:16px;';
                section.append(list);
            }
            list.innerHTML = visible.length ? visible.map((item) => {
                const officialUrl = safePostUrl(item.official_url);
                return `<article class="card" style="display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap;"><div style="flex:1;min-width:280px;"><div class="d-flex gap-2 align-center mb-2">${item.is_pinned ? '<span class="badge badge-amber">Pinned</span>' : ''}<span class="badge ${item.badge === 'Urgent' ? 'badge-red' : 'badge-blue'}">${escapeHtml(item.badge || 'Update')}</span><span class="badge badge-purple">${escapeHtml(item.category || 'IGNOU')}</span><small style="color:var(--slate-500);">${escapeHtml(item.date || '')}</small></div><h2 style="font-size:1.2rem;margin-bottom:6px;">${escapeHtml(item.title)}</h2><p style="font-size:0.92rem;color:var(--slate-600);">${escapeHtml(item.summary)}</p></div>${officialUrl ? `<div><a href="${escapeHtml(officialUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">View Official Notice <i class="fa-solid fa-arrow-up-right-from-square"></i></a></div>` : ''}</article>`;
            }).join('') : '<div class="el-notice">No notifications are available in this category.</div>';
        } catch (error) {
            console.error('Notifications could not be refreshed:', error);
            showGlobalMessage(`Notifications could not be refreshed. ${error.message}`);
        }
    }

    document.addEventListener('DOMContentLoaded', function () {
        document.querySelectorAll('.top-ticker-bar').forEach((ticker) => ticker.remove());
        wireResourceSearch();
        wireRCCentres();
        wireAssignments();
        wireStudyMaterialsSearch();
        // Subject and programme pages are 100% pre-rendered statically with real PDFs
        // (no need to download 7.5MB of JSON on every subject/programme page load!).
        wireTicketForms();
        wireAdmin();
        wirePublishedPostPage();
        wireBlogListing();
        wireNotificationsPage();
        wireLiveSiteSettings();
    });
}());
