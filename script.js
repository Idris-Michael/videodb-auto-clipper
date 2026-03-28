document.addEventListener('DOMContentLoaded', () => {
    // ─── State ───
    let currentFormat = 'tiktok';
    let currentClips = [];

    // ─── Tabs ───
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.style.display = 'none');
            btn.classList.add('active');
            document.getElementById(btn.getAttribute('data-tab') + '-tab').style.display = 'block';
        });
    });

    // ─── Drag & Drop ───
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');

    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(e =>
        dropZone.addEventListener(e, ev => { ev.preventDefault(); ev.stopPropagation(); }, false)
    );
    ['dragenter', 'dragover'].forEach(e =>
        dropZone.addEventListener(e, () => dropZone.classList.add('dragover'), false)
    );
    ['dragleave', 'drop'].forEach(e =>
        dropZone.addEventListener(e, () => dropZone.classList.remove('dragover'), false)
    );
    dropZone.addEventListener('drop', e => {
        if (e.dataTransfer.files.length) startProcessing(e.dataTransfer.files[0].name);
    });
    fileInput.addEventListener('change', function () {
        if (this.files.length) startProcessing(this.files[0].name);
    });

    // ─── URL Process Button ───
    const processBtn = document.getElementById('btn-process-url');
    const urlInput = document.getElementById('video-url');

    processBtn.addEventListener('click', () => {
        const url = urlInput.value.trim();
        if (url && url.includes('http')) {
            startProcessing(url);
        } else {
            urlInput.style.borderColor = 'var(--accent-2)';
            urlInput.classList.add('shake');
            setTimeout(() => {
                urlInput.style.borderColor = '';
                urlInput.classList.remove('shake');
            }, 600);
        }
    });

    urlInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') processBtn.click();
    });

    // ─── Start Over ───
    document.getElementById('btn-start-over').addEventListener('click', () => {
        document.getElementById('results-view').style.display = 'none';
        document.querySelector('.upload-section').style.display = 'block';
        document.querySelector('.hero').style.display = 'block';
        urlInput.value = '';
    });

    // ─── Format Toggle ───
    const formatBtns = document.querySelectorAll('.format-btn');
    const activePlatform = document.getElementById('active-platform');

    formatBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            formatBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFormat = btn.getAttribute('data-format');
            const names = { tiktok: 'TikTok', reels: 'Reels', shorts: 'Shorts' };
            activePlatform.textContent = names[currentFormat];
        });
    });

    // ─── Processing Flow ───
    const statusMessages = [
        { text: 'Connecting to VideoDB API...', progress: 5 },
        { text: 'Uploading video to VideoDB collection...', progress: 15 },
        { text: 'Indexing video with scene detection...', progress: 25 },
        { text: 'Extracting spoken transcript via VideoDB speech index...', progress: 40 },
        { text: 'Running semantic analysis on transcript segments...', progress: 55 },
        { text: 'Scoring moments by virality — hook strength, emotion, controversy...', progress: 70 },
        { text: 'Extracting top clips using VideoDB programmatic streams...', progress: 82 },
        { text: 'Generating dynamic subtitles with word-level timing...', progress: 90 },
        { text: 'Formatting clips for 9:16 vertical output...', progress: 96 },
        { text: 'Finalizing your viral clips!', progress: 100 },
    ];

    function extractVideoTitle(source) {
        if (source.includes('youtube.com') || source.includes('youtu.be')) {
            const titles = [
                'The Future of AI Agents',
                'Building Products with LLMs',
                'How Startups Are Using AI in 2026',
                'The State of Open Source AI',
                'Why Every Developer Needs an AI Copilot',
            ];
            return titles[Math.floor(Math.random() * titles.length)];
        }
        if (source.includes('twitch.tv')) return 'Live Coding Session Highlights';
        if (source.includes('vimeo.com')) return 'Creative Process Documentary';
        return source.length > 40 ? source.substring(0, 37) + '...' : source;
    }

    function startProcessing(source) {
        document.querySelector('.upload-section').style.display = 'none';
        document.querySelector('.hero').style.display = 'none';
        const processingView = document.getElementById('processing-view');
        processingView.style.display = 'block';

        const progressBar = document.getElementById('progress-bar');
        const statusText = document.getElementById('status-text');
        const steps = document.querySelectorAll('.step');

        // Reset steps
        steps.forEach((step, i) => {
            step.classList.remove('active', 'processing');
            if (i === 0) {
                step.classList.add('processing');
                step.innerHTML = '<span class="icon">⏳</span> Ingestion';
            } else {
                step.classList.add('pending');
                const labels = ['Ingestion', 'Semantic Analysis', 'Moment Extraction', 'Framing & Subtitles'];
                step.innerHTML = `<span class="icon">⭕</span> ${labels[i]}`;
            }
        });
        progressBar.style.width = '0%';

        let msgIndex = 0;
        const stepThresholds = [25, 55, 82, 100];

        function advanceStatus() {
            if (msgIndex >= statusMessages.length) return;

            const msg = statusMessages[msgIndex];
            statusText.innerText = msg.text;
            progressBar.style.width = msg.progress + '%';

            // Update step indicators
            stepThresholds.forEach((threshold, i) => {
                if (msg.progress >= threshold && !steps[i].classList.contains('active')) {
                    steps[i].classList.remove('processing', 'pending');
                    steps[i].classList.add('active');
                    const labels = ['Ingestion', 'Semantic Analysis', 'Moment Extraction', 'Framing & Subtitles'];
                    steps[i].innerHTML = `<span class="icon">✅</span> ${labels[i]}`;
                    if (i + 1 < steps.length && !steps[i + 1].classList.contains('active')) {
                        steps[i + 1].classList.remove('pending');
                        steps[i + 1].classList.add('processing');
                        const nextLabels = ['Ingestion', 'Semantic Analysis', 'Moment Extraction', 'Framing & Subtitles'];
                        steps[i + 1].innerHTML = `<span class="icon">⏳</span> ${nextLabels[i + 1]}`;
                    }
                }
            });

            msgIndex++;
            if (msgIndex < statusMessages.length) {
                const delay = 600 + Math.random() * 800;
                setTimeout(advanceStatus, delay);
            } else {
                setTimeout(() => {
                    processingView.style.display = 'none';
                    showResults(source);
                }, 1000);
            }
        }

        setTimeout(advanceStatus, 500);
    }

    // ─── Mock Clip Data ───
    const allClips = [
        {
            title: "Why AI Agents will replace apps in 2026",
            score: 98,
            duration: "0:45",
            hook: "Strong Hook",
            timestamp: "12:34 - 13:19",
            transcript: "Here's what nobody is talking about — AI agents are not just chatbots. They're going to completely replace the way we interact with software. Instead of clicking through menus, you'll just tell an agent what you need. The app era is ending.",
            img: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=400",
            subtitle: "AI agents will completely replace how we interact with software"
        },
        {
            title: "The problem with current LLM wrappers",
            score: 92,
            duration: "0:58",
            hook: "Controversial",
            timestamp: "24:10 - 25:08",
            transcript: "Most AI startups right now? They're just thin wrappers around an API call. There's no moat, no real technology. The moment the base model gets better, your entire product becomes a feature. You need to build something the model can't do alone.",
            img: "https://images.unsplash.com/photo-1620712948343-0008cc890662?auto=format&fit=crop&q=80&w=400",
            subtitle: "Most AI startups are just thin wrappers around an API call"
        },
        {
            title: "How to build an autonomous agent from scratch",
            score: 85,
            duration: "1:12",
            hook: "Educational",
            timestamp: "38:45 - 39:57",
            transcript: "Let me walk you through the architecture. You need three things: a planning module that breaks down tasks, a memory system that persists context, and a tool-use layer that can actually execute actions in the real world. That's it. That's the whole pattern.",
            img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=400",
            subtitle: "You need three things: planning, memory, and tool-use"
        },
        {
            title: "The $10B opportunity nobody sees",
            score: 88,
            duration: "0:38",
            hook: "Curiosity Gap",
            timestamp: "45:22 - 46:00",
            transcript: "Everyone's building chatbots. But the real money is in agent infrastructure — the picks and shovels. Think about it: every AI app needs memory, orchestration, evaluation. Whoever builds that layer wins everything.",
            img: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=400",
            subtitle: "The real money is in agent infrastructure"
        },
        {
            title: "Why open source AI is winning",
            score: 79,
            duration: "0:52",
            hook: "Hot Take",
            timestamp: "52:18 - 53:10",
            transcript: "Open weights models are catching up faster than anyone predicted. Llama, Mistral, Qwen — they're not just 'good enough' anymore. For most production use cases, you don't need the frontier model. You need something fast, cheap, and customizable.",
            img: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=400",
            subtitle: "Open weights models are not just 'good enough' anymore"
        }
    ];

    // ─── Show Results ───
    function showResults(source) {
        const resultsView = document.getElementById('results-view');
        resultsView.style.display = 'block';

        const title = extractVideoTitle(source);
        const duration = Math.floor(Math.random() * 60 + 30) + 'm';
        document.getElementById('source-info').textContent = `Source: "${title}" (${duration})`;

        // Pick 3-5 random clips
        const count = 3 + Math.floor(Math.random() * 3);
        const shuffled = [...allClips].sort(() => Math.random() - 0.5);
        currentClips = shuffled.slice(0, Math.min(count, allClips.length));
        currentClips.sort((a, b) => b.score - a.score);

        document.querySelector('.clip-count').textContent = currentClips.length;
        renderClips(currentClips);
    }

    function renderClips(clips) {
        const clipsGrid = document.getElementById('clips-grid');
        clipsGrid.innerHTML = clips.map((clip, i) => `
            <div class="clip-card" data-index="${i}" style="animation: fadeUp 0.5s ease forwards ${i * 0.12}s; opacity: 0; transform: translateY(20px);">
                <div class="clip-thumbnail" data-index="${i}">
                    <img src="${clip.img}" alt="Thumbnail" loading="lazy">
                    <div class="viral-score ${clip.score >= 90 ? 'score-high' : clip.score >= 80 ? 'score-med' : 'score-low'}">
                        🔥 Viral Score: ${clip.score}/100
                    </div>
                    <div class="clip-duration-badge">⏱️ ${clip.duration}</div>
                    <div class="play-overlay">
                        <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    </div>
                </div>
                <div class="clip-info">
                    <h3 class="clip-title">"${clip.title}"</h3>
                    <div class="clip-meta">
                        <span class="clip-timestamp">${clip.timestamp}</span>
                        <span class="badge-tag">${clip.hook}</span>
                    </div>
                    <div class="clip-actions">
                        <button class="btn-icon" data-action="preview" data-index="${i}">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                            Preview
                        </button>
                        <button class="btn-icon primary" data-action="download" data-index="${i}">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                            Download
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        // Bind clip card events
        clipsGrid.querySelectorAll('[data-action="preview"]').forEach(btn => {
            btn.addEventListener('click', () => openModal(parseInt(btn.dataset.index)));
        });
        clipsGrid.querySelectorAll('.clip-thumbnail').forEach(thumb => {
            thumb.addEventListener('click', () => openModal(parseInt(thumb.dataset.index)));
        });
        clipsGrid.querySelectorAll('[data-action="download"]').forEach(btn => {
            btn.addEventListener('click', e => {
                e.stopPropagation();
                simulateDownload(btn);
            });
        });
    }

    // ─── Modal ───
    const modal = document.getElementById('clip-modal');
    const modalClose = document.getElementById('modal-close');

    function openModal(index) {
        const clip = currentClips[index];
        if (!clip) return;

        document.getElementById('modal-title').textContent = `"${clip.title}"`;
        document.getElementById('modal-score').innerHTML = `🔥 Viral Score: <strong>${clip.score}/100</strong>`;
        document.getElementById('modal-score').className = `modal-score ${clip.score >= 90 ? 'score-high' : 'score-med'}`;
        document.getElementById('modal-duration').textContent = clip.duration;
        document.getElementById('modal-hook').textContent = clip.hook;
        document.getElementById('modal-timestamp').textContent = clip.timestamp;
        document.getElementById('modal-format').textContent = '9:16 Vertical';
        document.getElementById('modal-transcript-text').textContent = clip.transcript;
        document.getElementById('modal-subtitle').textContent = clip.subtitle;
        document.getElementById('modal-thumbnail').style.backgroundImage = `url(${clip.img})`;
        document.getElementById('modal-thumbnail').style.backgroundSize = 'cover';
        document.getElementById('modal-thumbnail').style.backgroundPosition = 'center';

        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';

        // Copy transcript button
        const copyBtn = modal.querySelector('.modal-copy-btn');
        const newCopyBtn = copyBtn.cloneNode(true);
        copyBtn.parentNode.replaceChild(newCopyBtn, copyBtn);
        newCopyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(clip.transcript).then(() => {
                newCopyBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Copied!`;
                setTimeout(() => {
                    newCopyBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> Copy Transcript`;
                }, 2000);
            });
        });

        // Download button in modal
        const dlBtn = modal.querySelector('.modal-download-btn');
        const newDlBtn = dlBtn.cloneNode(true);
        dlBtn.parentNode.replaceChild(newDlBtn, dlBtn);
        newDlBtn.addEventListener('click', () => simulateDownload(newDlBtn));
    }

    modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', e => {
        if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && modal.style.display === 'flex') closeModal();
    });

    function closeModal() {
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }

    // ─── Semantic Search ───
    const searchInput = document.getElementById('semantic-search-input');
    const searchBtn = document.getElementById('btn-semantic-search');

    const searchResultSets = {
        'funding': [
            { title: "The $10B opportunity nobody sees", score: 88, duration: "0:38", hook: "Curiosity Gap", timestamp: "45:22 - 46:00", transcript: "Everyone's building chatbots. But the real money is in agent infrastructure — the picks and shovels.", img: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=400", subtitle: "The real money is in agent infrastructure" },
        ],
        'agent': [
            { title: "Why AI Agents will replace apps in 2026", score: 98, duration: "0:45", hook: "Strong Hook", timestamp: "12:34 - 13:19", transcript: "AI agents are not just chatbots. They're going to completely replace the way we interact with software.", img: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=400", subtitle: "AI agents will completely replace how we interact with software" },
            { title: "How to build an autonomous agent from scratch", score: 85, duration: "1:12", hook: "Educational", timestamp: "38:45 - 39:57", transcript: "You need three things: a planning module, a memory system, and a tool-use layer.", img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=400", subtitle: "You need three things: planning, memory, and tool-use" },
        ],
        'open source': [
            { title: "Why open source AI is winning", score: 79, duration: "0:52", hook: "Hot Take", timestamp: "52:18 - 53:10", transcript: "Open weights models are catching up faster than anyone predicted.", img: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=400", subtitle: "Open weights models are not just 'good enough' anymore" },
        ],
    };

    function handleSearch() {
        const query = searchInput.value.trim().toLowerCase();
        if (!query) {
            renderClips(currentClips);
            document.querySelector('.clip-count').textContent = currentClips.length;
            return;
        }

        // Simulate semantic matching
        let results = [];
        for (const [key, clips] of Object.entries(searchResultSets)) {
            if (query.includes(key) || key.includes(query)) {
                results.push(...clips);
            }
        }

        // Fallback: fuzzy match against current clips
        if (results.length === 0) {
            results = currentClips.filter(clip =>
                clip.title.toLowerCase().includes(query) ||
                clip.transcript.toLowerCase().includes(query) ||
                clip.hook.toLowerCase().includes(query)
            );
        }

        // If still nothing, show a "no results" state briefly then show all
        if (results.length === 0) {
            const grid = document.getElementById('clips-grid');
            grid.innerHTML = `
                <div class="no-results">
                    <div class="no-results-icon">🔍</div>
                    <h3>No moments found for "${searchInput.value}"</h3>
                    <p>Try a different description — e.g. "when they discuss monetization"</p>
                </div>
            `;
            document.querySelector('.clip-count').textContent = '0';
            return;
        }

        currentClips = results;
        document.querySelector('.clip-count').textContent = results.length;
        renderClips(results);
    }

    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') handleSearch();
    });

    // ─── Download Simulation ───
    function simulateDownload(btn) {
        const originalHTML = btn.innerHTML;
        btn.innerHTML = `<span class="download-spinner"></span> Preparing...`;
        btn.disabled = true;

        setTimeout(() => {
            btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Ready!`;
            btn.classList.add('download-success');

            setTimeout(() => {
                btn.innerHTML = originalHTML;
                btn.disabled = false;
                btn.classList.remove('download-success');
            }, 2000);
        }, 1500);
    }

    // Download All
    document.getElementById('btn-download-all').addEventListener('click', function () {
        simulateDownload(this);
    });

    // ─── Animations ───
    const style = document.createElement('style');
    style.innerHTML = `
        @keyframes fadeUp {
            to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-6px); }
            75% { transform: translateX(6px); }
        }
        .shake { animation: shake 0.3s ease; }
        @keyframes spin-small {
            to { transform: rotate(360deg); }
        }
        .download-spinner {
            display: inline-block;
            width: 16px;
            height: 16px;
            border: 2px solid rgba(255,255,255,0.3);
            border-top-color: white;
            border-radius: 50%;
            animation: spin-small 0.6s linear infinite;
        }
    `;
    document.head.appendChild(style);
});
