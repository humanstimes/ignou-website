(function () {
    'use strict';

    const config = window.IGNOUS_SUPABASE || {};
    const maxImageBytes = 10 * 1024 * 1024;
    const publicSettingFields = {
        site_name: 'settingSiteName',
        site_tagline: 'settingTagline',
        domain: 'settingDomain',
        logo_mode: 'settingLogoMode',
        logo_primary_text: 'settingLogoPrimary',
        logo_badge_text: 'settingLogoBadge',
        logo_subtitle: 'settingLogoSubtitle',
        logo_image_url: 'settingLogoImage',
        support_email: 'settingSupportEmail',
        app_name: 'settingAppName',
        play_store_url: 'settingAppUrl',
        youtube_channel_url: 'settingYoutube',
        telegram_url: 'settingTelegram',
        whatsapp_url: 'settingWhatsapp',
        ads_mode: 'settingAdsMode',
        adsense_publisher_id: 'settingPublisher',
        adsense_download_slot: 'settingDownloadSlot',
        adsense_inarticle_slot: 'settingInarticleSlot',
        adsense_header_slot: 'settingHeaderSlot',
        adsense_sidebar_slot: 'settingSidebarSlot',
        download_ad_timer_seconds: 'settingTimer',
        seo_title_suffix: 'settingSeoTitle',
        default_meta_description: 'settingDescription',
        default_keywords: 'settingKeywords',
        ads_txt_content: 'settingAdsTxt',
    };
    let session = null;
    let publicSettings = {};
    let builderPosts = [];
    let currentPostKey = '';
    let builderBlocks = [];

    function getSession() {
        try {
            const saved = sessionStorage.getItem('ignousAdminSession');
            const parsed = saved ? JSON.parse(saved) : null;
            if (!parsed || !parsed.access_token || Number(parsed.expires_at) * 1000 <= Date.now()) {
                return null;
            }
            return parsed;
        } catch (error) {
            console.error('Could not read the admin session:', error);
            return null;
        }
    }

    function message(text, isError) {
        const target = document.getElementById('adminWorkflowMessage');
        if (!target) return;
        target.textContent = text;
        target.className = `el-notice${isError ? ' admin-error' : ''}`;
        target.hidden = false;
    }

    function credentials() {
        session = getSession();
        if (!config.url || !config.anonKey) {
            throw new Error('Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, then rebuild the site.');
        }
        if (!session) {
            throw new Error('Your admin session has expired. Sign in again.');
        }
        return session;
    }

    async function request(path, options) {
        const activeSession = credentials();
        const headers = new Headers(options && options.headers ? options.headers : {});
        headers.set('apikey', config.anonKey);
        headers.set('Authorization', `Bearer ${activeSession.access_token}`);
        if (options && options.body && typeof options.body === 'string' && !headers.has('Content-Type')) {
            headers.set('Content-Type', 'application/json');
        }
        const response = await fetch(`${config.url.replace(/\/$/, '')}${path}`, {
            ...options,
            headers,
        });
        const body = await response.json().catch(() => null);
        if (!response.ok) {
            throw new Error(body && (body.message || body.error || body.details)
                ? body.message || body.error || body.details
                : `Supabase request failed (${response.status}).`);
        }
        return body;
    }

    async function adminAction(action, details) {
        return request('/functions/v1/admin-api', {
            method: 'POST',
            body: JSON.stringify({ action, ...details }),
        });
    }

    function escapeHtml(value) {
        return String(value ?? '').replace(/[&<>"']/g, (character) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;',
        })[character]);
    }

    function slugify(value) {
        return String(value || '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
            .slice(0, 120);
    }

    function showPanel(name) {
        document.querySelectorAll('[data-admin-panel]').forEach((panel) => {
            panel.hidden = panel.dataset.adminPanel !== name;
        });
        document.querySelectorAll('[data-admin-tab]').forEach((button) => {
            const active = button.dataset.adminTab === name;
            button.classList.toggle('active', active);
            button.setAttribute('aria-selected', String(active));
        });
        if (name === 'builder') {
            const needsLoad = builderPosts.length === 0;
            (needsLoad ? loadBuilderPosts() : Promise.resolve())
                .then(() => {
                    const select = document.getElementById('builderExistingPost');
                    if (select && !select.value) resetBuilder();
                })
                .catch((error) => message(error.message, true));
        }
        if (name === 'settings') loadSettings().catch((error) => message(error.message, true));
        if (name === 'automation') loadApiKeys().catch((error) => message(error.message, true));
    }

    function setValue(id, value) {
        const element = document.getElementById(id);
        if (!element) return;
        if (element.type === 'checkbox') element.checked = Boolean(value);
        else element.value = value == null ? '' : String(value);
    }

    async function uploadImage(file) {
        if (!file || !/^image\/(jpeg|png|webp|gif)$/.test(file.type)) {
            throw new Error('Choose a JPG, PNG, WebP, or GIF image.');
        }
        if (file.size < 1 || file.size > maxImageBytes) {
            throw new Error('Images must be no larger than 10 MB.');
        }
        const activeSession = credentials();
        const extension = file.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '');
        const objectPath = `${activeSession.user.id}/${new Date().getUTCFullYear()}/${crypto.randomUUID()}.${extension}`;
        const encodedPath = objectPath.split('/').map(encodeURIComponent).join('/');
        const response = await fetch(`${config.url.replace(/\/$/, '')}/storage/v1/object/site-media/${encodedPath}`, {
            method: 'POST',
            headers: {
                apikey: config.anonKey,
                Authorization: `Bearer ${activeSession.access_token}`,
                'Content-Type': file.type,
                'x-upsert': 'false',
            },
            body: file,
        });
        const result = await response.json().catch(() => null);
        if (!response.ok) {
            throw new Error(result && (result.message || result.error) ? result.message || result.error : `Image upload failed (${response.status}).`);
        }
        return `${config.url.replace(/\/$/, '')}/storage/v1/object/public/site-media/${encodedPath}`;
    }

    async function loadBuilderPosts() {
        const query = new URLSearchParams({
            select: 'content_key,payload',
            kind: 'eq.posts',
            order: 'content_key.asc',
            limit: '1000',
        });
        builderPosts = await request(`/rest/v1/site_content?${query}`);
        const categoryQuery = new URLSearchParams({
            select: 'content_key,payload',
            kind: 'eq.categories',
            order: 'content_key.asc',
            limit: '200',
        });
        const categories = await request(`/rest/v1/site_content?${categoryQuery}`);
        const select = document.getElementById('builderExistingPost');
        if (!select) return;
        const categorySelect = document.getElementById('builderCategory');
        const selectedCategory = categorySelect.value;
        const fixedCategories = Array.from(categorySelect.options).map((option) => option.value);
        categories.forEach((row) => {
            const label = row.payload && typeof row.payload.name === 'string'
                ? row.payload.name
                : row.content_key;
            if (!fixedCategories.includes(label)) categorySelect.add(new Option(label, label));
        });
        if (selectedCategory) categorySelect.value = selectedCategory;
        const oldSelection = currentPostKey;
        select.replaceChildren(new Option('New post or page', ''));
        builderPosts.forEach((row) => {
            const payload = row.payload || {};
            select.add(new Option(`${payload.title || row.content_key} (${payload.status || 'published'})`, row.content_key));
        });
        if (oldSelection && builderPosts.some((post) => post.content_key === oldSelection)) {
            select.value = oldSelection;
        }
    }

    function resetBuilder() {
        currentPostKey = '';
        builderBlocks = [];
        [
            'builderTitle', 'builderSlug', 'builderVideo', 'builderExcerpt',
            'builderThumbnail', 'builderRawHtml', 'builderMetaTitle',
            'builderKeywords', 'builderMetaDescription',
        ].forEach((id) => setValue(id, ''));
        setValue('builderType', 'post');
        setValue('builderStatus', 'published');
        setValue('builderCategory', 'PYQ');
        setValue('builderProgramme', 'ALL');
        setValue('builderSubject', 'ALL');
        document.getElementById('deleteBuilderPost').disabled = true;
        document.getElementById('previewBuilderPost').href = '/blog/';
        renderBuilderBlocks();
    }

    function loadBuilderPost(key) {
        if (!key) {
            resetBuilder();
            return;
        }
        const row = builderPosts.find((post) => post.content_key === key);
        if (!row || !row.payload) {
            message('The selected post could not be loaded.', true);
            return;
        }
        const post = row.payload;
        currentPostKey = row.content_key;
        setValue('builderTitle', post.title);
        setValue('builderSlug', post.slug);
        setValue('builderType', post.type || 'post');
        setValue('builderStatus', post.status || 'published');
        setValue('builderCategory', post.category || 'General');
        setValue('builderProgramme', post.programme || 'ALL');
        setValue('builderSubject', post.subject_code || 'ALL');
        setValue('builderVideo', post.youtube_url);
        setValue('builderExcerpt', post.excerpt);
        setValue('builderThumbnail', post.thumbnail);
        setValue('builderRawHtml', post.raw_html);
        setValue('builderMetaTitle', post.meta_title);
        setValue('builderKeywords', post.keywords);
        setValue('builderMetaDescription', post.meta_description);
        builderBlocks = Array.isArray(post.blocks) ? structuredClone(post.blocks) : [];
        document.getElementById('deleteBuilderPost').disabled = false;
        updatePreviewLink();
        renderBuilderBlocks();
    }

    function updatePreviewLink() {
        const slug = slugify(document.getElementById('builderSlug').value)
            || slugify(document.getElementById('builderTitle').value);
        document.getElementById('previewBuilderPost').href = slug ? `/blog/${encodeURIComponent(slug)}/` : '/blog/';
    }

    function field(label, value, multiline, onChange, placeholder) {
        const wrapper = document.createElement('label');
        wrapper.className = 'form-group';
        wrapper.append(document.createTextNode(label));
        const control = document.createElement(multiline ? 'textarea' : 'input');
        control.className = 'form-control';
        if (multiline) control.rows = 3;
        else control.type = 'text';
        control.value = value == null ? '' : String(value);
        control.placeholder = placeholder || '';
        control.addEventListener('input', () => onChange(control.value));
        wrapper.append(control);
        return wrapper;
    }

    function blockFields(block, index) {
        const fields = document.createElement('div');
        fields.className = 'admin-block-fields';
        const add = (label, key, multiline, placeholder) => {
            fields.append(field(label, block[key], multiline, (value) => {
                builderBlocks[index][key] = value;
            }, placeholder));
        };
        if (block.type === 'heading') {
            const level = document.createElement('label');
            level.className = 'form-group';
            level.append(document.createTextNode('Heading level'));
            const select = document.createElement('select');
            select.className = 'form-control';
            ['h2', 'h3'].forEach((value) => select.add(new Option(value.toUpperCase(), value)));
            select.value = block.level === 'h3' ? 'h3' : 'h2';
            select.addEventListener('change', () => { builderBlocks[index].level = select.value; });
            level.append(select);
            fields.append(level);
            add('Heading text', 'text', false);
        } else if (block.type === 'paragraph') add('Rich text / HTML', 'content', true);
        else if (block.type === 'image') {
            add('Image URL', 'url', false);
            add('Alt text', 'alt', false);
        } else if (block.type === 'youtube') {
            add('YouTube URL', 'url', false);
            add('Caption', 'caption', false);
        } else if (block.type === 'download_card') {
            add('Subject code', 'subject_code', false);
            add('Button title', 'title', false);
            add('PDF URL', 'url', false);
        } else if (block.type === 'html') add('HTML code', 'code', true);
        else if (block.type === 'faq') {
            add('Question', 'question', false);
            add('Answer', 'answer', true);
        } else if (block.type === 'notice') {
            add('Notice title', 'title', false);
            add('Notice message', 'text', true);
        } else if (block.type === 'cta_app') {
            add('Banner heading', 'title', false);
            add('Banner message', 'text', true);
            add('App URL', 'url', false);
        } else if (block.type === 'ad_slot') {
            add('Ad slot ID', 'slot', false);
        }
        return fields;
    }

    function renderBuilderBlocks() {
        const canvas = document.getElementById('builderCanvas');
        if (!canvas) return;
        canvas.replaceChildren();
        document.getElementById('builderBlockCount').textContent = `${builderBlocks.length} Blocks`;
        if (builderBlocks.length === 0) {
            canvas.textContent = 'Choose a widget to start building this page.';
            return;
        }
        builderBlocks.forEach((block, index) => {
            const card = document.createElement('article');
            card.className = 'admin-block';
            const header = document.createElement('div');
            header.className = 'admin-inline';
            const label = document.createElement('strong');
            label.textContent = `${String(block.type || 'content').replaceAll('_', ' ').toUpperCase()} BLOCK`;
            header.append(label);
            const controls = document.createElement('div');
            controls.className = 'admin-inline';
            [
                ['Move up', -1],
                ['Move down', 1],
            ].forEach(([text, direction]) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'btn btn-outline btn-sm';
                button.textContent = text;
                button.disabled = (direction < 0 && index === 0) || (direction > 0 && index === builderBlocks.length - 1);
                button.addEventListener('click', () => {
                    const next = index + direction;
                    [builderBlocks[index], builderBlocks[next]] = [builderBlocks[next], builderBlocks[index]];
                    renderBuilderBlocks();
                });
                controls.append(button);
            });
            const remove = document.createElement('button');
            remove.type = 'button';
            remove.className = 'btn btn-outline btn-sm text-danger';
            remove.textContent = 'Remove';
            remove.addEventListener('click', () => {
                builderBlocks.splice(index, 1);
                renderBuilderBlocks();
            });
            controls.append(remove);
            header.append(controls);
            card.append(header, blockFields(block, index));
            canvas.append(card);
        });
    }

    function defaultBlock(type) {
        const defaults = {
            heading: { type, level: 'h2', text: 'IGNOU Subject Overview & Important Guidelines' },
            paragraph: { type, content: '<p>Write your SEO-friendly IGNOU guide content here...</p>' },
            image: { type, url: '', alt: '' },
            youtube: { type, url: '', caption: '' },
            download_card: { type, subject_code: '', title: 'Download IGNOU PDF', url: '' },
            html: { type, code: '' },
            faq: { type, question: '', answer: '' },
            notice: { type, title: 'Important Notice', text: '' },
            cta_app: { type, title: 'Get the IGNOUS app', text: '', url: '' },
            ad_slot: { type, slot: '' },
        };
        return defaults[type] || null;
    }

    async function saveBuilderPost() {
        const title = document.getElementById('builderTitle').value.trim();
        const slug = slugify(document.getElementById('builderSlug').value || title);
        if (!title || !slug) throw new Error('Enter a post title that can be used to create a URL slug.');
        const existing = builderPosts.find((post) => post.content_key === slug);
        if (existing && existing.content_key !== currentPostKey) {
            throw new Error('That URL slug already belongs to another post or page.');
        }
        const previous = builderPosts.find((post) => post.content_key === currentPostKey);
        const post = {
            ...(previous && previous.payload ? previous.payload : {}),
            id: previous && previous.payload && previous.payload.id ? previous.payload.id : Date.now(),
            title,
            slug,
            type: document.getElementById('builderType').value,
            category: document.getElementById('builderCategory').value,
            programme: document.getElementById('builderProgramme').value.trim().toUpperCase() || 'ALL',
            subject_code: document.getElementById('builderSubject').value.trim().toUpperCase() || 'ALL',
            thumbnail: document.getElementById('builderThumbnail').value.trim(),
            youtube_url: document.getElementById('builderVideo').value.trim(),
            excerpt: document.getElementById('builderExcerpt').value.trim(),
            meta_title: document.getElementById('builderMetaTitle').value.trim() || `${title} | IGNOUS`,
            meta_description: document.getElementById('builderMetaDescription').value.trim(),
            keywords: document.getElementById('builderKeywords').value.trim(),
            status: document.getElementById('builderStatus').value,
            created_at: previous && previous.payload && previous.payload.created_at
                ? previous.payload.created_at
                : new Date().toISOString().slice(0, 10),
            updated_at: new Date().toISOString().slice(0, 10),
            views: previous && previous.payload ? previous.payload.views || 0 : 0,
            raw_html: document.getElementById('builderRawHtml').value,
            blocks: builderBlocks,
        };
        const query = new URLSearchParams({ on_conflict: 'kind,content_key' });
        await request(`/rest/v1/site_content?${query}`, {
            method: 'POST',
            headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
            body: JSON.stringify({ kind: 'posts', content_key: slug, payload: post }),
        });
        if (currentPostKey && currentPostKey !== slug) {
            const oldKey = new URLSearchParams({ kind: 'eq.posts', content_key: `eq.${currentPostKey}` });
            try {
                await request(`/rest/v1/site_content?${oldKey}`, { method: 'DELETE' });
            } catch (error) {
                await loadBuilderPosts();
                currentPostKey = slug;
                throw new Error(`Saved the new slug, but could not remove the old record: ${error.message}`);
            }
        }
        currentPostKey = slug;
        document.getElementById('builderExistingPost').value = slug;
        document.getElementById('deleteBuilderPost').disabled = false;
        updatePreviewLink();
        await loadBuilderPosts();
        document.getElementById('builderExistingPost').value = slug;
        message('Post/page saved in Supabase. Its live URL is available at /blog/' + slug + '/.', false);
    }

    async function deleteBuilderPost() {
        if (!currentPostKey || !window.confirm('Delete this post/page from Supabase?')) return;
        const query = new URLSearchParams({ kind: 'eq.posts', content_key: `eq.${currentPostKey}` });
        await request(`/rest/v1/site_content?${query}`, { method: 'DELETE' });
        await loadBuilderPosts();
        document.getElementById('builderExistingPost').value = '';
        resetBuilder();
        message('Post/page deleted from Supabase.', false);
    }

    function parseCsv(source) {
        const rows = [];
        let row = [];
        let cell = '';
        let quoted = false;
        const input = source.replace(/^\uFEFF/, '');
        for (let index = 0; index < input.length; index += 1) {
            const character = input[index];
            if (quoted) {
                if (character === '"' && input[index + 1] === '"') {
                    cell += '"';
                    index += 1;
                } else if (character === '"') quoted = false;
                else cell += character;
            } else if (character === '"' && cell.length === 0) quoted = true;
            else if (character === ',') {
                row.push(cell);
                cell = '';
            } else if (character === '\n' || character === '\r') {
                row.push(cell);
                if (row.some((item) => item.trim() !== '')) rows.push(row);
                row = [];
                cell = '';
                if (character === '\r' && input[index + 1] === '\n') index += 1;
            } else cell += character;
        }
        if (quoted) throw new Error('The CSV file contains an unclosed quoted field.');
        row.push(cell);
        if (row.some((item) => item.trim() !== '')) rows.push(row);
        return rows;
    }

    function csvAssignments(rows) {
        if (rows.length < 2) throw new Error('The CSV file needs a header and at least one data row.');
        const normalize = (value) => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
        const headers = rows[0].map(normalize);
        const hasSubjectHeader = headers.includes('subject_code');
        const value = (row, key, fallbackIndex) => {
            const position = hasSubjectHeader ? headers.indexOf(key) : fallbackIndex;
            return position >= 0 ? String(row[position] || '').trim() : '';
        };
        return rows.slice(1).map((row) => ({
            sr_no: value(row, 'sr_no', 0),
            programme: value(row, 'programme', 1),
            subject_code: value(row, 'subject_code', 2).toUpperCase(),
            medium: value(row, 'medium', 3) || 'English',
            valid_for_session: value(row, 'valid_for_session', 4) || 'July 2026, January 2027',
            max_marks: value(row, 'max_marks', 5) || '100.0',
            weightage: value(row, 'weightage', 6) || '30.0',
            due_date_june: value(row, 'due_date_june', 7),
            due_date_dec: value(row, 'due_date_dec', 8),
            last_modified: value(row, 'last_modified', 9),
            url: value(row, 'url', 10),
        })).filter((item) => item.subject_code && /^https?:\/\//i.test(item.url));
    }

    async function importAssignmentRows(rows) {
        const progress = document.getElementById('assignmentImportProgress');
        let imported = 0;
        for (let offset = 0; offset < rows.length; offset += 100) {
            const chunk = rows.slice(offset, offset + 100);
            const result = await adminAction('import-assignments', { rows: chunk });
            imported += Number(result.imported || 0);
            progress.textContent = `Imported ${imported} of ${rows.length} records...`;
        }
        progress.textContent = `Imported ${imported} assignment records.`;
        return imported;
    }

    async function runCsvImport() {
        const fileInput = document.getElementById('assignmentCsvFile');
        const file = fileInput.files && fileInput.files[0];
        if (!file) throw new Error('Choose a CSV file first.');
        if (file.size > 10 * 1024 * 1024) throw new Error('CSV files must be no larger than 10 MB.');
        const parsedRows = parseCsv(await file.text());
        const rows = csvAssignments(parsedRows);
        if (rows.length === 0) throw new Error('No valid rows found. Each row needs a subject code and HTTP(S) PDF URL.');
        const skipped = Math.max(0, parsedRows.length - 1 - rows.length);
        const imported = await importAssignmentRows(rows);
        message(`Imported ${imported} records${skipped ? `; skipped ${skipped} invalid rows` : ''}.`, false);
        fileInput.value = '';
    }

    async function saveSingleAssignment() {
        const subjectCode = document.getElementById('singleSubject').value.trim().toUpperCase();
        const programme = document.getElementById('singleProgramme').value.trim().toUpperCase();
        const url = document.getElementById('singleUrl').value.trim();
        if (!subjectCode || !programme || !/^https?:\/\//i.test(url)) {
            throw new Error('Enter programme code(s), subject code, and a valid HTTP(S) PDF URL.');
        }
        const result = await adminAction('import-assignments', {
            rows: [{
                programme,
                subject_code: subjectCode,
                subject_name: document.getElementById('singleSubjectName').value.trim(),
                medium: document.getElementById('singleMedium').value.trim(),
                valid_for_session: document.getElementById('singleSession').value.trim(),
                due_date_june: document.getElementById('singleDueJune').value.trim(),
                due_date_dec: document.getElementById('singleDueDec').value.trim(),
                is_paid_solved_in_app: document.getElementById('singlePaid').checked,
                url,
            }],
        });
        message(`Added ${result.imported} assignment record.`, false);
    }

    async function loadSettings() {
        const query = new URLSearchParams({
            select: 'payload',
            kind: 'eq.settings',
            content_key: 'eq.public',
            limit: '1',
        });
        const rows = await request(`/rest/v1/site_content?${query}`);
        if (rows.length) publicSettings = rows[0].payload || {};
        else {
            const response = await fetch('/data/settings.json');
            if (!response.ok) throw new Error(`Could not load the current settings (${response.status}).`);
            publicSettings = await response.json();
        }
        Object.entries(publicSettingFields).forEach(([key, id]) => setValue(id, publicSettings[key]));
        setValue('settingDownloadModal', publicSettings.enable_download_ad_modal);
    }

    async function saveSettings() {
        const safeKeys = [...Object.keys(publicSettingFields), 'enable_download_ad_modal'];
        const updated = Object.fromEntries(safeKeys
            .filter((key) => Object.hasOwn(publicSettings, key))
            .map((key) => [key, publicSettings[key]]));
        Object.entries(publicSettingFields).forEach(([key, id]) => {
            const element = document.getElementById(id);
            if (element) updated[key] = element.type === 'number' ? Number(element.value || 0) : element.value.trim();
        });
        updated.enable_download_ad_modal = document.getElementById('settingDownloadModal').checked;
        updated.download_ad_timer_seconds = Math.min(30, Math.max(0, Number(updated.download_ad_timer_seconds || 0)));
        updated.domain = String(updated.domain || '').replace(/\/+$/, '');
        if (updated.domain && !/^https?:\/\//i.test(updated.domain)) {
            throw new Error('Canonical domain must start with http:// or https://.');
        }
        const row = {
            kind: 'settings',
            content_key: 'public',
            payload: updated,
            updated_at: new Date().toISOString(),
        };
        await request('/rest/v1/site_content?on_conflict=kind%2Ccontent_key', {
            method: 'POST',
            headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
            body: JSON.stringify(row),
        });
        publicSettings = updated;
        message('Public settings saved in Supabase. Static HTML and ads.txt snapshots require a rebuild/redeploy to change.', false);
    }

    function downloadAdsTxt() {
        const contents = document.getElementById('settingAdsTxt').value;
        if (!contents.trim()) throw new Error('Add the public ads.txt contents before downloading.');
        const blob = new Blob([`${contents.replace(/\r\n/g, '\n').trim()}\n`], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'ads.txt';
        link.click();
        URL.revokeObjectURL(url);
        message('Download ads.txt and replace the project-root ads.txt file before rebuilding and deploying.', false);
    }

    async function loadApiKeys() {
        const baseUrl = `${config.url.replace(/\/$/, '')}/functions/v1/automation-api`;
        document.getElementById('automationBaseUrl').textContent = baseUrl;
        const result = await adminAction('list-api-keys', {});
        const container = document.getElementById('automationKeyList');
        container.replaceChildren();
        if (!Array.isArray(result.keys) || result.keys.length === 0) {
            container.textContent = 'No API keys have been created.';
            return;
        }
        result.keys.forEach((key) => {
            const card = document.createElement('div');
            card.className = 'card';
            const title = document.createElement('strong');
            title.textContent = `${key.name} — ${key.key_prefix}`;
            const details = document.createElement('p');
            details.textContent = `Created ${new Date(key.created_at).toLocaleString()} · Last used ${key.last_used_at ? new Date(key.last_used_at).toLocaleString() : 'never'}${key.revoked_at ? ` · Revoked ${new Date(key.revoked_at).toLocaleString()}` : ''}`;
            card.append(title, details);
            if (!key.revoked_at) {
                const revoke = document.createElement('button');
                revoke.type = 'button';
                revoke.className = 'btn btn-outline text-danger';
                revoke.textContent = 'Revoke key';
                revoke.addEventListener('click', async () => {
                    if (!window.confirm(`Revoke the API key "${key.name}"?`)) return;
                    try {
                        await adminAction('revoke-api-key', { id: key.id });
                        await loadApiKeys();
                        message(`API key "${key.name}" revoked.`, false);
                    } catch (error) {
                        message(error.message, true);
                    }
                });
                card.append(revoke);
            }
            container.append(card);
        });
    }

    async function createApiKey() {
        const nameInput = document.getElementById('newAutomationKeyName');
        const name = nameInput.value.trim();
        if (!name) throw new Error('Enter a name for the API key.');
        const result = await adminAction('create-api-key', { name });
        const secretNotice = document.getElementById('newAutomationKeySecret');
        secretNotice.replaceChildren();
        const label = document.createElement('strong');
        label.textContent = 'Copy this API key now. It will not be shown again: ';
        const value = document.createElement('code');
        value.textContent = result.secret;
        secretNotice.append(label, value);
        secretNotice.hidden = false;
        nameInput.value = '';
        await loadApiKeys();
        message('API key created. Store its secret securely; only its prefix is retained.', false);
    }

    function initialize() {
        if (!document.getElementById('adminWorkflowMessage')) return;
        document.querySelectorAll('[data-admin-tab]').forEach((button) => {
            button.addEventListener('click', () => showPanel(button.dataset.adminTab));
        });
        document.querySelectorAll('[data-add-block]').forEach((button) => {
            button.addEventListener('click', () => {
                const block = defaultBlock(button.dataset.addBlock);
                if (!block) return;
                builderBlocks.push(block);
                renderBuilderBlocks();
            });
        });
        document.getElementById('builderExistingPost').addEventListener('change', (event) => loadBuilderPost(event.target.value));
        ['builderTitle', 'builderSlug'].forEach((id) => document.getElementById(id).addEventListener('input', updatePreviewLink));
        document.getElementById('saveBuilderPost').addEventListener('click', () => saveBuilderPost().catch((error) => message(error.message, true)));
        document.getElementById('deleteBuilderPost').addEventListener('click', () => deleteBuilderPost().catch((error) => message(error.message, true)));
        document.getElementById('builderThumbnailFile').addEventListener('change', async (event) => {
            const file = event.target.files && event.target.files[0];
            if (!file) return;
            try {
                const url = await uploadImage(file);
                setValue('builderThumbnail', url);
                message('Thumbnail uploaded to Supabase Storage.', false);
            } catch (error) {
                message(error.message, true);
            } finally {
                event.target.value = '';
            }
        });
        document.getElementById('settingLogoFile').addEventListener('change', async (event) => {
            const file = event.target.files && event.target.files[0];
            if (!file) return;
            try {
                const url = await uploadImage(file);
                setValue('settingLogoImage', url);
                setValue('settingLogoMode', 'image');
                message('Logo uploaded to Supabase Storage. Save public settings to use it.', false);
            } catch (error) {
                message(error.message, true);
            } finally {
                event.target.value = '';
            }
        });
        document.getElementById('builderHtmlFile').addEventListener('change', async (event) => {
            const file = event.target.files && event.target.files[0];
            if (!file) return;
            if (file.size > 1_000_000) {
                message('HTML uploads must be no larger than 1 MB.', true);
                event.target.value = '';
                return;
            }
            try {
                let html = await file.text();
                const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
                if (body) html = body[1];
                const raw = document.getElementById('builderRawHtml');
                raw.value = `${raw.value}${raw.value ? '\n' : ''}${html}`;
                message('HTML file content loaded into the editor. Save the post to store it.', false);
            } catch (error) {
                message(`Could not read the HTML file: ${error.message}`, true);
            } finally {
                event.target.value = '';
            }
        });
        document.getElementById('importAssignmentsCsv').addEventListener('click', () => runCsvImport().catch((error) => message(error.message, true)));
        document.getElementById('saveSingleAssignment').addEventListener('click', () => saveSingleAssignment().catch((error) => message(error.message, true)));
        document.getElementById('saveSiteSettings').addEventListener('click', () => saveSettings().catch((error) => message(error.message, true)));
        document.getElementById('downloadAdsTxt').addEventListener('click', () => {
            try {
                downloadAdsTxt();
            } catch (error) {
                message(error.message, true);
            }
        });
        document.getElementById('uploadSettingLogo').addEventListener('click', async () => {
            const file = document.getElementById('settingLogoFile').files[0];
            if (!file) return message('Choose a logo image first.', true);
            try {
                const url = await uploadImage(file);
                setValue('settingLogoImage', url);
                setValue('settingLogoMode', 'image');
                await saveSettings();
            } catch (error) {
                message(error.message, true);
            }
        });
        document.getElementById('createAutomationKey').addEventListener('click', () => createApiKey().catch((error) => message(error.message, true)));
        const form = document.getElementById('adminLoginForm');
        form.addEventListener('submit', async () => {
            for (let attempt = 0; attempt < 100; attempt += 1) {
                await new Promise((resolve) => window.setTimeout(resolve, 50));
                if (getSession()) {
                    showPanel('records');
                    return;
                }
            }
        });
        document.getElementById('adminLogout').addEventListener('click', () => {
            resetBuilder();
            builderPosts = [];
            publicSettings = {};
        });
        document.querySelectorAll('[data-admin-panel]').forEach((panel) => {
            panel.hidden = panel.dataset.adminPanel !== 'records';
        });
        document.querySelectorAll('[data-admin-tab]').forEach((button) => {
            const active = button.dataset.adminTab === 'records';
            button.classList.toggle('active', active);
            button.setAttribute('aria-selected', String(active));
        });
        setValue('builderSlug', '');
        renderBuilderBlocks();
        const sessionNow = getSession();
        if (sessionNow) {
            session = sessionNow;
            const base = config.url ? `${config.url.replace(/\/$/, '')}/functions/v1/automation-api` : 'Set PUBLIC_SUPABASE_URL in .env.local before building';
            document.getElementById('automationBaseUrl').textContent = base;
        }
    }

    document.addEventListener('DOMContentLoaded', initialize);
}());
