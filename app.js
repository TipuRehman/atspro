// Utility: Notification System
function showNotification(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 500);
    }, 4000);
}

// State Management
const state = {
    personal: {
        fullName: '',
        jobTitle: '',
        email: '',
        phone: '',
        location: '',
        summary: ''
    },
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certs: [],
    pages: [], // Additional pages content
    alignments: {} // fieldId -> 'left' | 'center' | 'right' | 'justify'
};

// ATS Score Logic
function calculateAtsScore() {
    let score = 0;
    const metrics = [];

    // 1. Contact Info (20 pts)
    const contactFilled = [state.personal.email, state.personal.phone, state.personal.location].filter(Boolean).length;
    const contactScore = (contactFilled / 3) * 20;
    score += contactScore;
    metrics.push({ label: 'Contact Details', value: contactScore, max: 20, icon: '📱' });

    // 2. Summary (15 pts)
    const summaryLen = state.personal.summary.length;
    let summaryScore = 0;
    if (summaryLen > 80 && summaryLen < 600) summaryScore = 15;
    else if (summaryLen > 0) summaryScore = 10;
    score += summaryScore;
    metrics.push({ label: 'Professional Summary', value: summaryScore, max: 15, icon: '📝' });

    // 3. Quantifiable Results (25 pts)
    const expCount = state.experience.length;
    let expScore = Math.min(expCount * 10, 20); // Base score for having items
    const hasQuantifiable = state.experience.some(exp => /[\d%]{2,}/.test(exp.desc));
    if (hasQuantifiable) expScore += 5;
    score += expScore;
    metrics.push({ label: 'Numerical Results', value: expScore, max: 25, icon: '📊' });

    // 4. Industry Keywords (20 pts)
    const skillCount = state.skills.length;
    const skillBase = Math.min(skillCount * 1.5, 10);
    const keywords = ['leadership', 'management', 'development', 'analysis', 'strategy', 'optimization', 'infrastructure', 'architecture', 'principal', 'lead'];
    const matched = state.skills.filter(s => keywords.some(k => s.toLowerCase().includes(k))).length;
    const keywordBonus = Math.min(matched * 2, 10);
    const finalSkillScore = skillBase + keywordBonus;
    score += finalSkillScore;
    metrics.push({ label: 'Industry Keywords', value: finalSkillScore, max: 20, icon: '🔍' });

    // 5. Structure & Format (20 pts)
    const structuralBonus = 10; // Baseline for our clean ATS HTML
    const alignmentCheck = Object.keys(state.alignments).length >= 3 ? 5 : 0;
    const pageCheck = state.pages.length > 0 ? 5 : 0;
    const finalFormatScore = structuralBonus + alignmentCheck + pageCheck;
    score += finalFormatScore;
    metrics.push({ label: 'Structure & Format', value: finalFormatScore, max: 20, icon: '⚖️' });

    return { total: Math.min(Math.round(score), 100), metrics };
}

function displayAtsScore(providedResults = null) {
    const dashboard = document.getElementById('atsDashboard');
    const { total, metrics } = providedResults || calculateAtsScore();

    dashboard.style.display = 'block';
    dashboard.scrollIntoView({ behavior: 'smooth' });

    document.getElementById('atsScoreNum').innerText = total;

    const metricsContainer = document.getElementById('atsMetrics');
    metricsContainer.innerHTML = metrics.map(m => `
        <div class="metric-item">
            <span class="metric-icon">${m.icon}</span><strong>${m.label}</strong>
            <div class="metric-status">
                <div class="metric-fill" style="width: ${(m.value / m.max) * 100}%"></div>
            </div>
            <div style="font-size: 0.7rem; margin-top: 4px; color: var(--text-muted)">${Math.round(m.value)} / ${m.max}</div>
        </div>
    `).join('');
}

// Formatting & Alignment Helper
function formatText(inputId, format) {
    const input = document.getElementById(inputId);
    if (!input) return;

    if (format === 'left' || format === 'center' || format === 'right' || format === 'justify') {
        state.alignments[inputId] = format;
        updatePreview();
        renderToolbars();

        // Re-render dynamic items toolbars if needed
        document.querySelectorAll(`[id^="toolbar-"]`).forEach(el => {
            const id = el.id.replace('toolbar-', '');
            if (id !== 'fullName' && id !== 'jobTitle' && id !== 'summary') {
                el.innerHTML = getToolbarHTML(id, el.nextElementSibling.tagName === 'TEXTAREA');
            }
        });
        return;
    }

    const start = input.selectionStart;
    const end = input.selectionEnd;
    const text = input.value;
    const selectedText = text.substring(start, end);

    let newText = text;
    if (format === 'bold') {
        newText = text.substring(0, start) + `<b>${selectedText}</b>` + text.substring(end);
    } else if (format === 'bullet') {
        const lines = selectedText.split('\n').map(line => line.startsWith('• ') ? line : `• ${line}`).join('\n');
        newText = text.substring(0, start) + (lines || '• ') + text.substring(end);
    }

    input.value = newText;
    input.dispatchEvent(new Event('input'));
    input.focus();
}

function getToolbarHTML(inputId, showBullets = false) {
    const currentAlign = state.alignments[inputId] || 'left';
    return `
        <div class="format-toolbar">
            <button class="format-btn" title="Bold" onclick="formatText('${inputId}', 'bold')"><b>B</b></button>
            ${showBullets ? `<button class="format-btn" title="Bullet List" onclick="formatText('${inputId}', 'bullet')">• List</button>` : ''}
            <span class="toolbar-divider"></span>
            <button class="format-btn ${currentAlign === 'left' ? 'active' : ''}" title="Align Left" onclick="formatText('${inputId}', 'left')">L</button>
            <button class="format-btn ${currentAlign === 'center' ? 'active' : ''}" title="Align Center" onclick="formatText('${inputId}', 'center')">C</button>
            <button class="format-btn ${currentAlign === 'right' ? 'active' : ''}" title="Align Right" onclick="formatText('${inputId}', 'right')">R</button>
            <button class="format-btn ${currentAlign === 'justify' ? 'active' : ''}" title="Justify" onclick="formatText('${inputId}', 'justify')">J</button>
        </div>
    `;
}

// Render toolbars for static elements
function renderToolbars() {
    document.getElementById('toolbar-fullName').innerHTML = getToolbarHTML('fullName');
    document.getElementById('toolbar-jobTitle').innerHTML = getToolbarHTML('jobTitle');
    document.getElementById('toolbar-summary').innerHTML = getToolbarHTML('summary', true);
}

// DOM Elements
const navItems = document.querySelectorAll('.nav-item');
const sections = document.querySelectorAll('.editor-section');
const fullSourceText = document.getElementById('fullSourceText');
const docVisualBody = document.getElementById('docVisualBody');
const docPreviewContainer = document.getElementById('docPreviewContainer');
const pdfViewerContainer = document.getElementById('pdfViewerContainer');
const pdfFrame = document.getElementById('pdfFrame');
const reSyncBtn = document.getElementById('reSyncBtn');
const scanUploadedBtn = document.getElementById('scanUploadedBtn');
const checkAtsBtn = document.getElementById('checkAtsBtn');
const toggleViewBtn = document.getElementById('toggleViewBtn');
const uploadPrompt = document.getElementById('uploadPrompt');
const fileInfo = document.getElementById('fileInfo');
let currentExtractedText = '';
let currentFileURL = '';
let currentFileType = '';
let currentFileName = '';
const uploadAtsBtn = document.getElementById('uploadAtsBtn');
const atsFileInput = document.getElementById('atsFileInput');
const viewFullscreenBtn = document.getElementById('viewFullscreenBtn');
const removeFileBtn = document.getElementById('removeFileBtn');
const cvViewerModal = document.getElementById('cvViewerModal');
const modalPdfFrame = document.getElementById('modalPdfFrame');
const modalDocxBody = document.getElementById('modalDocxBody');
const modalCloseBtn = document.getElementById('modalCloseBtn');
const modalScanBtn = document.getElementById('modalScanBtn');
const cvModalFileName = document.getElementById('cvModalFileName');
const previewName = document.getElementById('previewName');
const previewTitle = document.getElementById('previewTitle');
const previewEmail = document.getElementById('previewEmail');
const previewPhone = document.getElementById('previewPhone');
const previewLocation = document.getElementById('previewLocation');
const previewSummary = document.getElementById('previewSummary');
const skillInput = document.getElementById('skillInput');
const skillsTagContainer = document.getElementById('skillsTagContainer');
const previewSkillsList = document.getElementById('previewSkillsList');

// Multi-page Support
document.getElementById('addPageBtn').addEventListener('click', () => {
    const pageId = Date.now();
    state.pages.push({ id: pageId, content: '' });
    renderPages();
});

function renderPages() {
    const container = document.getElementById('pagesContainer');
    // Remove all but first page
    const existingPages = container.querySelectorAll('.resume-paper:not(#resumePreview)');
    existingPages.forEach(p => p.remove());

    state.pages.forEach((page, index) => {
        const pageEl = document.createElement('div');
        pageEl.className = 'resume-paper';
        pageEl.innerHTML = `
            <div class="page-indicator">Page ${index + 2}</div>
            <button class="remove-btn" style="top: 10px; right: 40px;" onclick="removePage(${page.id})">×</button>
            <div class="resume-body">
                <div id="page-content-input-${page.id}" class="dynamic-list">
                    <div class="form-group">
                        <div id="toolbar-page-${page.id}"></div>
                        <textarea id="input-page-${page.id}" rows="20" placeholder="Type page ${index + 2} content here..." oninput="updatePageContent(${page.id}, this.value)">${page.content}</textarea>
                    </div>
                </div>
                <div class="resume-section">
                    <div class="item-desc" id="preview-page-${page.id}" style="white-space: pre-wrap;"></div>
                </div>
            </div>
        `;
        container.appendChild(pageEl);

        // Add toolbar to the new page textarea (MS Word style)
        setTimeout(() => {
            const tb = document.getElementById(`toolbar-page-${page.id}`);
            if (tb) tb.innerHTML = getToolbarHTML(`input-page-${page.id}`, true);
        }, 0);
    });
    updatePreview();
}

function updatePageContent(id, value) {
    const page = state.pages.find(p => p.id === id);
    if (page) {
        page.content = value;
        const preview = document.getElementById(`preview-page-${id}`);
        if (preview) preview.innerHTML = value;
        // Apply alignment
        if (preview) preview.className = `item-desc align-${state.alignments[`input-page-${id}`] || 'left'}`;
    }
}

function removePage(id) {
    state.pages = state.pages.filter(p => p.id !== id);
    renderPages();
}

// Navigation
function switchSection(sectionId) {
    navItems.forEach(ni => {
        ni.classList.remove('active');
        if (ni.getAttribute('data-section') === sectionId) ni.classList.add('active');
    });
    sections.forEach(sec => {
        sec.classList.remove('active');
        if (sec.id === sectionId) sec.classList.add('active');
    });
}

navItems.forEach(item => {
    item.addEventListener('click', () => {
        const sectionId = item.getAttribute('data-section');
        switchSection(sectionId);
    });
});

// Real-time Updates for Personal Info
const personalInputs = ['fullName', 'jobTitle', 'email', 'phone', 'location', 'summary'];
personalInputs.forEach(id => {
    const input = document.getElementById(id);
    if (input) {
        input.addEventListener('input', (e) => {
            state.personal[id] = e.target.value;
            updatePreview();
        });
    }
});

function updatePreview() {
    // Apply alignments
    previewName.parentElement.className = `resume-header align-${state.alignments['fullName'] || 'left'}`;
    previewTitle.className = `subtitle align-${state.alignments['jobTitle'] || 'left'}`;
    previewSummary.className = `align-${state.alignments['summary'] || 'left'}`;

    previewName.innerHTML = state.personal.fullName || 'Your Name';
    previewTitle.innerHTML = state.personal.jobTitle || 'Job Title';
    previewEmail.textContent = state.personal.email || 'email@example.com';
    previewPhone.textContent = state.personal.phone || 'Phone';
    previewLocation.textContent = state.personal.location || 'Location';
    previewSummary.innerHTML = state.personal.summary || 'Describe your career profile here.';

    document.getElementById('previewSummarySection').style.display = state.personal.summary ? 'block' : 'none';

    renderDynamicList('experience', 'previewExperienceList', renderExperienceItem);
    renderDynamicList('education', 'previewEducationList', renderEducationItem);
    renderDynamicList('projects', 'previewProjectsList', renderProjectItem);
    renderDynamicList('certs', 'previewCertsList', renderCertItem);
    renderSkillsPreview();

    // Re-render ATS score if dashboard is open to keep it accurate while editing
    const dashboard = document.getElementById('atsDashboard');
    if (dashboard && dashboard.style.display !== 'none') {
        displayAtsScore();
    }
}

// Dynamic List Handlers
function addExperience() {
    const id = Date.now();
    state.experience.push({ id, company: '', role: '', duration: '', desc: '' });
    renderEditorList('experience', 'experienceList', createExperienceForm);
    updatePreview();
}

function addEducation() {
    const id = Date.now();
    state.education.push({ id, school: '', degree: '', year: '' });
    renderEditorList('education', 'educationList', createEducationForm);
    updatePreview();
}

function addProject() {
    const id = Date.now();
    state.projects.push({ id, name: '', link: '', desc: '' });
    renderEditorList('projects', 'projectsList', createProjectForm);
    updatePreview();
}

function addCert() {
    const id = Date.now();
    state.certs.push({ id, title: '', authority: '', date: '' });
    renderEditorList('certs', 'certsList', createCertForm);
    updatePreview();
}

function removeItem(type, id) {
    state[type] = state[type].filter(item => item.id !== id);
    renderEditorList(type, type + 'List',
        type === 'experience' ? createExperienceForm :
            (type === 'education' ? createEducationForm :
                (type === 'projects' ? createProjectForm : createCertForm))
    );
    updatePreview();
}

function renderEditorList(type, containerId, formCreator) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    state[type].forEach(item => {
        const div = document.createElement('div');
        div.className = 'dynamic-item';
        div.innerHTML = `<button class="remove-btn" onclick="removeItem('${type}', ${item.id})">×</button>`;
        div.appendChild(formCreator(item, type));
        container.appendChild(div);
    });
}

function createExperienceForm(item, type) {
    const div = document.createElement('div');
    const roleId = `exp-role-${item.id}`;
    const descId = `exp-desc-${item.id}`;
    div.innerHTML = `
        <div class="grid-2">
            <div class="form-group">
                <label>Company</label>
                <input type="text" value="${item.company}" oninput="updateItem('${type}', ${item.id}, 'company', this.value)" placeholder="Google">
            </div>
            <div class="form-group">
                <label>Role</label>
                <div id="toolbar-${roleId}"></div>
                <input type="text" id="${roleId}" value="${item.role}" oninput="updateItem('${type}', ${item.id}, 'role', this.value)" placeholder="Software Engineer">
            </div>
        </div>
        <div class="form-group">
            <label>Duration</label>
            <input type="text" value="${item.duration}" oninput="updateItem('${type}', ${item.id}, 'duration', this.value)" placeholder="Jan 2020 - Present">
        </div>
        <div class="form-group">
            <label>Description</label>
            <div id="toolbar-${descId}"></div>
            <textarea id="${descId}" oninput="updateItem('${type}', ${item.id}, 'desc', this.value)" rows="3" placeholder="Bullet points...">${item.desc}</textarea>
        </div>
    `;
    setTimeout(() => {
        document.getElementById(`toolbar-${roleId}`).innerHTML = getToolbarHTML(roleId);
        document.getElementById(`toolbar-${descId}`).innerHTML = getToolbarHTML(descId, true);
    }, 0);
    return div;
}

function createEducationForm(item, type) {
    const div = document.createElement('div');
    const schoolId = `edu-school-${item.id}`;
    div.innerHTML = `
        <div class="grid-2">
            <div class="form-group">
                <label>School/University</label>
                <div id="toolbar-${schoolId}"></div>
                <input type="text" id="${schoolId}" value="${item.school}" oninput="updateItem('${type}', ${item.id}, 'school', this.value)" placeholder="Stanford University">
            </div>
            <div class="form-group">
                <label>Degree</label>
                <input type="text" value="${item.degree}" oninput="updateItem('${type}', ${item.id}, 'degree', this.value)" placeholder="B.S. CS">
            </div>
        </div>
        <div class="form-group">
            <label>Year</label>
            <input type="text" value="${item.year}" oninput="updateItem('${type}', ${item.id}, 'year', this.value)" placeholder="2018 - 2022">
        </div>
    `;
    setTimeout(() => {
        document.getElementById(`toolbar-${schoolId}`).innerHTML = getToolbarHTML(schoolId);
    }, 0);
    return div;
}

function createProjectForm(item, type) {
    const div = document.createElement('div');
    const nameId = `proj-name-${item.id}`;
    const descId = `proj-desc-${item.id}`;
    div.innerHTML = `
        <div class="grid-2">
            <div class="form-group">
                <label>Project Name</label>
                <div id="toolbar-${nameId}"></div>
                <input type="text" id="${nameId}" value="${item.name}" oninput="updateItem('${type}', ${item.id}, 'name', this.value)" placeholder="Portfolio">
            </div>
            <div class="form-group">
                <label>Link</label>
                <input type="text" value="${item.link}" oninput="updateItem('${type}', ${item.id}, 'link', this.value)">
            </div>
        </div>
        <div class="form-group">
            <label>Description</label>
            <div id="toolbar-${descId}"></div>
            <textarea id="${descId}" oninput="updateItem('${type}', ${item.id}, 'desc', this.value)" rows="3">${item.desc}</textarea>
        </div>
    `;
    setTimeout(() => {
        document.getElementById(`toolbar-${nameId}`).innerHTML = getToolbarHTML(nameId);
        document.getElementById(`toolbar-${descId}`).innerHTML = getToolbarHTML(descId, true);
    }, 0);
    return div;
}

function createCertForm(item, type) {
    const div = document.createElement('div');
    const titleId = `cert-title-${item.id}`;
    div.innerHTML = `
        <div class="grid-2">
            <div class="form-group">
                <label>Certificate Title</label>
                <div id="toolbar-${titleId}"></div>
                <input type="text" id="${titleId}" value="${item.title}" oninput="updateItem('${type}', ${item.id}, 'title', this.value)" placeholder="AWS Solutions Architect">
            </div>
            <div class="form-group">
                <label>Authority</label>
                <input type="text" value="${item.authority}" oninput="updateItem('${type}', ${item.id}, 'authority', this.value)" placeholder="Amazon">
            </div>
        </div>
        <div class="form-group">
            <label>Date</label>
            <input type="text" value="${item.date}" oninput="updateItem('${type}', ${item.id}, 'date', this.value)" placeholder="2024">
        </div>
    `;
    setTimeout(() => {
        document.getElementById(`toolbar-${titleId}`).innerHTML = getToolbarHTML(titleId);
    }, 0);
    return div;
}

function renderCertItem(item) {
    const titleId = `cert-title-${item.id}`;
    return `
        <div class="resume-item">
            <div class="item-header align-${state.alignments[titleId] || 'left'}">
                <span>${item.title || 'Certificate Title'}</span>
                <span>${item.date || 'Date'}</span>
            </div>
            <div class="item-sub"><span>${item.authority || 'Issuing Authority'}</span></div>
        </div>
    `;
}

function renderDynamicList(type, containerId, renderer) {
    const container = document.getElementById(containerId);
    const parentSection = container.closest('.resume-section');
    if (state[type].length === 0) {
        parentSection.style.display = 'none';
        return;
    }
    parentSection.style.display = 'block';
    container.innerHTML = '';
    state[type].forEach(item => { container.innerHTML += renderer(item); });
}

function renderExperienceItem(item) {
    const roleId = `exp-role-${item.id}`;
    const descId = `exp-desc-${item.id}`;
    return `
        <div class="resume-item">
            <div class="item-header align-${state.alignments[roleId] || 'left'}">
                <span>${item.role || 'Role'}</span>
                <span>${item.duration || 'Duration'}</span>
            </div>
            <div class="item-sub"><span>${item.company || 'Company'}</span></div>
            <div class="item-desc align-${state.alignments[descId] || 'left'}">${item.desc || ''}</div>
        </div>
    `;
}

function renderEducationItem(item) {
    const schoolId = `edu-school-${item.id}`;
    return `
        <div class="resume-item">
            <div class="item-header align-${state.alignments[schoolId] || 'left'}">
                <span>${item.school || 'University'}</span>
                <span>${item.year || 'Year'}</span>
            </div>
            <div class="item-sub"><span>${item.degree || 'Degree'}</span></div>
        </div>
    `;
}

function renderProjectItem(item) {
    const nameId = `proj-name-${item.id}`;
    const descId = `proj-desc-${item.id}`;
    return `
        <div class="resume-item">
            <div class="item-header align-${state.alignments[nameId] || 'left'}">
                <span>${item.name || 'Project Name'}</span>
                <span>${item.link || ''}</span>
            </div>
            <div class="item-desc align-${state.alignments[descId] || 'left'}">${item.desc || ''}</div>
        </div>
    `;
}

// Skills
skillInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        const value = skillInput.value.replace(',', '').trim();
        if (value && !state.skills.includes(value)) {
            state.skills.push(value);
            skillInput.value = '';
            renderSkills();
            updatePreview();
        }
    }
});

function renderSkills() {
    skillsTagContainer.innerHTML = '';
    state.skills.forEach(skill => {
        const tag = document.createElement('div');
        tag.className = 'tag';
        tag.innerHTML = `${skill} <span onclick="removeSkill('${skill}')">&times;</span>`;
        skillsTagContainer.appendChild(tag);
    });
}

function removeSkill(skill) {
    state.skills = state.skills.filter(s => s !== skill);
    renderSkills();
    updatePreview();
}

function renderSkillsPreview() {
    const section = document.getElementById('previewSkillsSection');
    if (state.skills.length === 0) {
        section.style.display = 'none';
        return;
    }
    section.style.display = 'block';
    previewSkillsList.innerHTML = '';
    state.skills.forEach(skill => {
        previewSkillsList.innerHTML += `<span class="preview-tag">${skill}</span>`;
    });
}

toggleTheme.addEventListener('click', () => {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    document.documentElement.setAttribute('data-theme', dark ? 'light' : 'dark');
    toggleTheme.textContent = dark ? '🌙' : '☀️';
});

sampleBtn.addEventListener('click', () => {
    state.personal = {
        fullName: 'Mark Robert',
        jobTitle: 'Principal Full Stack Engineer',
        email: 'mark.robert@expert.com',
        phone: '+92 300 1234567',
        location: 'San Francisco, CA',
        summary: 'Strategic Principal Full Stack Engineer with 8+ years of experience leading Large-Scale system optimization and Digital Transformation. Expertise in Infrastructure Management and Deployment of AI-driven architectures. Proven track record in Leadership and Strategy, delivering 50% improvement in scalability while managing high-performance teams. Expert Analyst of complex system architectures with deep proficiency in React, Node.js, and Cloud Security.'
    };

    state.experience = [
        {
            id: 1,
            company: 'Global Tech Giants',
            role: 'Principal Software Architect',
            duration: '2020 - Present',
            desc: '• Spearheaded the deployment of a global microservices architecture, improving system uptime to 99.99%.\n• Optimized CI/CD pipelines through advanced automation, reducing deployment time by 60%.\n• Led strategic planning for product development, managing a multimillion-dollar budget and 50+ engineers.\n• Integrated advanced data analytics to drive business optimization, resulting in $2M annual cost savings.'
        },
        {
            id: 2,
            company: 'Innovative Solutions Ltd',
            role: 'Lead Full Stack Developer',
            duration: '2016 - 2020',
            desc: '• Engineered a real-time trading platform handling 500k+ transactions per minute with zero latency.\n• Implemented robust security protocols and strategy that reduced system vulnerabilities by 45%.\n• Conducted deep analysis of user behavior metrics to optimize conversion rates by 25%.'
        }
    ];

    state.education = [{ id: 3, school: 'Stanford University', degree: 'BS Computer Science', year: '2012 - 2016' }];

    state.skills = [
        'React', 'Node.js', 'Python', 'Leadership', 'Infrastructure Management',
        'System Optimization', 'Business Strategy', 'Data Analysis',
        'Cloud Computing', 'TypeScript', 'Docker', 'Kubernetes'
    ];

    state.projects = [{ id: 4, name: 'Enterprise AI Dashboard', link: 'github.com/adil/ai-viz', desc: 'Developed a comprehensive analytics dashboard for Fortune 500 clients, improving operational efficiency by 40%.' }];

    state.certs = [
        { id: 5, title: 'AWS Certified Solutions Architect – Professional', authority: 'Amazon', date: '2023' }
    ];

    // Auto-add a second page if not already there
    if (state.pages.length === 0) {
        state.pages.push({ id: Date.now() + 1, content: 'ADDITIONAL PROFESSIONAL ACHIEVEMENTS\n\nIndependent Technical Consultant | 2014 - 2016\n• Advised 15+ startups on technical infrastructure strategy, improving development velocity by 30%.\n• Designed scalable cross-platform architectures for mobile and web systems.\n\nRESEARCH & INNOVATION\n• Published "Modern Microservices at Scale" in Global Tech Journal (2023).\n• Keynote Speaker at Asia Dev Conference (2022) on AI Lifecycle Management.' });
    }

    // Set professional alignments
    state.alignments['fullName'] = 'center';
    state.alignments['jobTitle'] = 'center';
    state.alignments['summary'] = 'justify';

    personalInputs.forEach(id => { if (document.getElementById(id)) document.getElementById(id).value = state.personal[id]; });

    renderEditorList('experience', 'experienceList', createExperienceForm);
    renderEditorList('education', 'educationList', createEducationForm);
    renderEditorList('projects', 'projectsList', createProjectForm);
    renderEditorList('certs', 'certsList', createCertForm);
    renderSkills();
    renderPages();
    updatePreview();
    renderToolbars();

    // Auto-check ATS after loading perfect sample
    setTimeout(displayAtsScore, 500);
});

downloadBtn.addEventListener('click', async () => {
    const pages = document.querySelectorAll('.resume-paper');
    if (pages.length === 0) return;

    const originalBtnText = downloadBtn.innerText;
    document.body.classList.add('export-mode');

    try {
        downloadBtn.innerText = 'Preparing PDF...';
        downloadBtn.disabled = true;

        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');

        for (let i = 0; i < pages.length; i++) {
            const page = pages[i];

            // Wait a bit to ensure browser reflow after removing zoom
            await new Promise(r => setTimeout(r, 50));

            // Capture each page as a high-res image
            const canvas = await html2canvas(page, {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff'
            });

            const imgData = canvas.toDataURL('image/jpeg', 0.95);
            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

            if (i > 0) pdf.addPage();
            pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
        }

        // Direct Download trigger
        const fileName = `${state.personal.fullName || 'Mark_Robert'}_Resume.pdf`;
        pdf.save(fileName);

        downloadBtn.innerText = '✓ Downloaded';
        setTimeout(() => {
            downloadBtn.innerText = originalBtnText;
            downloadBtn.disabled = false;
        }, 2000);

    } catch (err) {
        console.error('PDF Generation Error:', err);
        alert('Direct download failed. Falling back to print.');
        window.print();
        downloadBtn.innerText = originalBtnText;
        downloadBtn.disabled = false;
    } finally {
        document.body.classList.remove('export-mode');
    }
});

// File Upload & Scan Logic (Initialized at end or globally)
if (uploadAtsBtn && atsFileInput) {
    uploadAtsBtn.addEventListener('click', () => {
        atsFileInput.click();
    });

    atsFileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const originalText = uploadAtsBtn.innerText;
        uploadAtsBtn.innerText = 'Uploading...';
        uploadAtsBtn.disabled = true;

        try {
            const text = await extractTextFromFile(file);
            currentExtractedText = text;
            currentFileName = file.name;
            currentFileType = file.type;

            // Create blob URL for the fullscreen viewer
            if (currentFileURL) URL.revokeObjectURL(currentFileURL);
            currentFileURL = URL.createObjectURL(file);

            // Re-enable and reset button
            uploadAtsBtn.innerText = 'Upload Complete ✓';
            setTimeout(() => {
                uploadAtsBtn.innerText = originalText;
                uploadAtsBtn.disabled = false;
            }, 3000);

            // Load into structured form (background)
            loadScannedDataIntoEditor(text, file);

            // Show View and Remove buttons
            if (viewFullscreenBtn) viewFullscreenBtn.style.display = 'block';
            if (removeFileBtn) removeFileBtn.style.display = 'block';
            if (scanUploadedBtn) {
                scanUploadedBtn.style.display = 'inline-block';
                scanUploadedBtn.classList.add('pulse-highlight');
            }

            // Auto-open fullscreen viewer
            openFullscreenViewer();

            showNotification('CV Uploaded! View it fullscreen or scan for ATS score.', 'info');

        } catch (err) {
            console.error('Upload Error:', err);
            alert('Failed to upload file. Ensure it is a valid PDF or .docx file.');
            uploadAtsBtn.innerText = originalText;
            uploadAtsBtn.disabled = false;
        }
    });
}

// Dedicated Scan function
const performAtsScan = (text) => {
    const textToScan = text || (document.getElementById('docVisualBody') && document.getElementById('docVisualBody').innerText.trim().length > 10 ? document.getElementById('docVisualBody').innerText : currentExtractedText);

    if (!textToScan || textToScan.length < 50) {
        showNotification('No sufficient CV content found to scan. Please upload a CV first.', 'error');
        return;
    }

    const results = scanTextForAts(textToScan);
    displayAtsScore(results);

    showNotification('ATS Analysis Complete!', 'success');

    // Show success feedback on button
    const btn = document.activeElement;
    if (btn && (btn.id === 'checkAtsBtn' || btn.id === 'scanUploadedBtn')) {
        const originalText = btn.innerText;
        btn.innerText = '✓ Scanned';
        const docBtn = document.getElementById('scanUploadedBtn');
        if (docBtn) docBtn.classList.remove('pulse-highlight');
        setTimeout(() => btn.innerText = originalText, 2000);
    }
};

if (checkAtsBtn) {
    checkAtsBtn.addEventListener('click', () => {
        const textToScan = (docVisualBody && docVisualBody.innerText && docVisualBody.innerText.trim().length > 10)
            ? docVisualBody.innerText
            : currentExtractedText;
        performAtsScan(textToScan);
    });
}

if (scanUploadedBtn) {
    scanUploadedBtn.addEventListener('click', () => {
        const textToScan = (docVisualBody && docVisualBody.innerText && docVisualBody.innerText.trim().length > 10)
            ? docVisualBody.innerText
            : currentExtractedText;
        performAtsScan(textToScan);
    });
}

// Fullscreen CV Viewer
let modalZoom = 100;

function openFullscreenViewer() {
    if (!cvViewerModal) return;
    if (cvModalFileName) cvModalFileName.textContent = currentFileName || 'Uploaded CV';

    if (currentFileType === 'application/pdf' && currentFileURL) {
        modalPdfFrame.src = currentFileURL;
        modalPdfFrame.style.display = 'block';
        modalDocxBody.style.display = 'none';
    } else {
        modalPdfFrame.style.display = 'none';
        modalDocxBody.style.display = 'block';
        modalDocxBody.innerText = currentExtractedText;
    }

    // Reset zoom
    modalZoom = 100;
    updateZoomDisplay();
    cvViewerModal.style.display = 'flex';
}

function closeFullscreenViewer() {
    if (cvViewerModal) cvViewerModal.style.display = 'none';
    // Remove fullscreen class if active
    const modal = document.querySelector('.cv-modal');
    if (modal) modal.classList.remove('fullscreen-modal');
}

function updateZoomDisplay() {
    const zoomLabel = document.getElementById('zoomLevel');
    if (zoomLabel) zoomLabel.textContent = modalZoom + '%';

    const docArea = document.getElementById('cvModalDocArea');
    if (docArea) {
        if (modalPdfFrame && modalPdfFrame.style.display !== 'none') {
            modalPdfFrame.style.transform = `scale(${modalZoom / 100})`;
            modalPdfFrame.style.transformOrigin = 'top left';
            modalPdfFrame.style.width = `${10000 / modalZoom}%`;
            modalPdfFrame.style.height = `${10000 / modalZoom}%`;
        }
        if (modalDocxBody && modalDocxBody.style.display !== 'none') {
            modalDocxBody.style.transform = `scale(${modalZoom / 100})`;
            modalDocxBody.style.transformOrigin = 'top left';
            modalDocxBody.style.width = `${10000 / modalZoom}%`;
        }
    }
}

// Zoom Controls
document.getElementById('zoomInBtn')?.addEventListener('click', () => { modalZoom = Math.min(200, modalZoom + 15); updateZoomDisplay(); });
document.getElementById('zoomOutBtn')?.addEventListener('click', () => { modalZoom = Math.max(50, modalZoom - 15); updateZoomDisplay(); });
document.getElementById('zoomResetBtn')?.addEventListener('click', () => { modalZoom = 100; updateZoomDisplay(); });

// Fullscreen Toggle
document.getElementById('modalFullscreenBtn')?.addEventListener('click', () => {
    const modal = document.querySelector('.cv-modal');
    if (modal) modal.classList.toggle('fullscreen-modal');
});

// In-Modal ATS Scan with Suggestions
function performModalAtsScan() {
    if (!currentExtractedText || currentExtractedText.length < 50) {
        showNotification('No CV content to scan.', 'error');
        return;
    }

    const results = scanTextForAts(currentExtractedText);
    const score = results.total;
    const metrics = results.metrics;

    // Show score in main dashboard too
    displayAtsScore(results);

    // Show ATS panel
    const atsPanel = document.getElementById('atsPanel');
    if (atsPanel) atsPanel.style.display = 'flex';

    // Score ring color
    const ring = document.querySelector('.modal-score-ring');
    if (ring) {
        ring.classList.remove('score-low', 'score-mid');
        if (score < 40) ring.classList.add('score-low');
        else if (score < 70) ring.classList.add('score-mid');
    }

    // Animate score
    const scoreEl = document.getElementById('modalAtsScore');
    if (scoreEl) {
        let current = 0;
        const interval = setInterval(() => {
            current += 2;
            if (current >= score) { current = score; clearInterval(interval); }
            scoreEl.textContent = current;
        }, 20);
    }

    // Render metrics
    const metricsContainer = document.getElementById('modalAtsMetrics');
    if (metricsContainer) {
        metricsContainer.innerHTML = metrics.map(m => {
            const pct = Math.round((m.value / m.max) * 100);
            const color = pct >= 70 ? '#2ecc71' : pct >= 40 ? '#f39c12' : '#e74c3c';
            return `<div class="ats-metric-row">
                <span class="metric-icon">${m.icon}</span>
                <span class="metric-name">${m.label}</span>
                <div class="metric-bar"><div class="metric-bar-fill" style="width: ${pct}%; background: ${color};"></div></div>
                <span class="metric-val">${Math.round(m.value)}/${m.max}</span>
            </div>`;
        }).join('');
    }

    // Generate Suggestions
    const suggestions = [];
    const text = currentExtractedText;
    const lowerText = text.toLowerCase();

    // Contact checks
    if (!/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text))
        suggestions.push({ type: 'critical', title: '❌ Missing Email Address', desc: 'Add a professional email address. ATS systems require this for candidate tracking.' });
    if (!/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4,}/.test(text))
        suggestions.push({ type: 'critical', title: '❌ Missing Phone Number', desc: 'Include a phone number with country code for recruiter contact.' });
    if (!/(city|address|country|pakistan|usa|uk|uae|canada|rawalpindi|lahore|karachi|islamabad)/i.test(text))
        suggestions.push({ type: 'warning', title: '⚠️ No Location Found', desc: 'Add your city/country. Many employers filter by location.' });

    // Summary check
    if (!/(summary|profile|objective|about me)/i.test(text))
        suggestions.push({ type: 'critical', title: '❌ Missing Professional Summary', desc: 'Add a 3-5 line summary with key skills and years of experience. This is the first thing recruiters read.' });
    else {
        const summaryMatch = text.match(/(?:summary|profile|objective)[:\s]*([\s\S]{1,500})/i);
        if (summaryMatch && summaryMatch[1].length < 80)
            suggestions.push({ type: 'warning', title: '⚠️ Summary Too Short', desc: 'Expand your summary to 3-5 lines. Include role title, years of experience, and top 3 skills.' });
    }

    // Experience check
    if (!/(experience|work history|employment)/i.test(text))
        suggestions.push({ type: 'critical', title: '❌ No Experience Section', desc: 'Add a clearly labeled "Experience" or "Work History" section with dates, roles, and achievements.' });
    if (!/\d+%/.test(text) && !/\$\d/.test(text))
        suggestions.push({ type: 'warning', title: '⚠️ No Quantifiable Results', desc: 'Add numbers and percentages to achievements (e.g., "Increased sales by 35%"). This significantly boosts ATS scores.' });

    // Education
    if (!/(education|academic|degree|university|college)/i.test(text))
        suggestions.push({ type: 'warning', title: '⚠️ No Education Section', desc: 'Add your educational background with degree name, institution, and graduation year.' });

    // Skills
    if (!/(skills|competencies|expertise|technologies)/i.test(text))
        suggestions.push({ type: 'critical', title: '❌ No Skills Section', desc: 'Add a dedicated "Skills" section with relevant keywords. ATS systems heavily rely on keyword matching.' });

    // Formatting
    if (text.length < 300)
        suggestions.push({ type: 'warning', title: '⚠️ CV Too Short', desc: 'Your CV appears very brief. Aim for at least 1 full page with detailed experience and skills.' });
    if (text.length > 5000)
        suggestions.push({ type: 'warning', title: '⚠️ CV Might Be Too Long', desc: 'Consider condensing to 2 pages maximum. Focus on most relevant and recent experience.' });

    // Check for action verbs
    const actionVerbs = ['led', 'managed', 'developed', 'implemented', 'designed', 'created', 'optimized', 'achieved', 'delivered', 'improved'];
    const hasActionVerbs = actionVerbs.some(v => lowerText.includes(v));
    if (!hasActionVerbs)
        suggestions.push({ type: 'warning', title: '⚠️ Weak Action Verbs', desc: 'Use strong action verbs like "Led," "Developed," "Optimized," "Achieved" to describe accomplishments.' });

    // Good feedback
    if (score >= 70)
        suggestions.push({ type: 'good', title: '✅ Good ATS Structure', desc: 'Your CV has a solid structure. Fine-tune with more keywords and quantifiable results for an even higher score.' });
    if (suggestions.filter(s => s.type === 'critical').length === 0 && score >= 50)
        suggestions.push({ type: 'good', title: '✅ All Essential Sections Present', desc: 'Your CV contains all the key sections ATS systems look for.' });

    // Render suggestions
    const sugList = document.getElementById('suggestionsList');
    if (sugList) {
        sugList.innerHTML = suggestions.map(s =>
            `<div class="suggestion-card ${s.type}">
                <div class="sug-title">${s.title}</div>
                <div class="sug-desc">${s.desc}</div>
            </div>`
        ).join('');
    }

    showNotification('ATS Analysis Complete! Check suggestions panel.', 'success');
}

function removeUploadedFile() {
    if (currentFileURL) URL.revokeObjectURL(currentFileURL);
    currentFileURL = '';
    currentFileType = '';
    currentFileName = '';
    currentExtractedText = '';

    if (modalPdfFrame) modalPdfFrame.src = '';
    if (modalDocxBody) modalDocxBody.innerText = '';
    if (docVisualBody) docVisualBody.innerText = '';
    if (pdfFrame) pdfFrame.src = '';
    if (fullSourceText) fullSourceText.value = '';

    if (pdfViewerContainer) pdfViewerContainer.style.display = 'none';
    if (docPreviewContainer) docPreviewContainer.style.display = 'none';
    if (uploadPrompt) uploadPrompt.style.display = 'block';

    if (viewFullscreenBtn) viewFullscreenBtn.style.display = 'none';
    if (removeFileBtn) removeFileBtn.style.display = 'none';
    if (scanUploadedBtn) {
        scanUploadedBtn.style.display = 'none';
        scanUploadedBtn.classList.remove('pulse-highlight');
    }

    closeFullscreenViewer();
    if (atsFileInput) atsFileInput.value = '';
    showNotification('Uploaded CV has been removed.', 'info');
}

// Event Listeners
if (viewFullscreenBtn) viewFullscreenBtn.addEventListener('click', openFullscreenViewer);
if (removeFileBtn) removeFileBtn.addEventListener('click', removeUploadedFile);
if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeFullscreenViewer);
if (modalScanBtn) modalScanBtn.addEventListener('click', performModalAtsScan);

// Close ATS panel
document.getElementById('atsPanelCloseBtn')?.addEventListener('click', () => {
    const atsPanel = document.getElementById('atsPanel');
    if (atsPanel) atsPanel.style.display = 'none';
});

// Close modal on overlay click
if (cvViewerModal) {
    cvViewerModal.addEventListener('click', (e) => {
        if (e.target === cvViewerModal) closeFullscreenViewer();
    });
}

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cvViewerModal && cvViewerModal.style.display === 'flex') {
        closeFullscreenViewer();
    }
});

async function extractTextFromFile(file) {
    const extension = file.name.split('.').pop().toLowerCase();

    if (extension === 'pdf') {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();

            // Sort items by Y (top to bottom) then X (left to right)
            const items = content.items.sort((a, b) => {
                const yDiff = b.transform[5] - a.transform[5];
                if (Math.abs(yDiff) > 5) return yDiff;
                return a.transform[4] - b.transform[4];
            });

            let lastY = -1;
            let pageText = '';
            for (const item of items) {
                if (lastY !== -1 && Math.abs(item.transform[5] - lastY) > 5) {
                    pageText += '\n';
                } else if (lastY !== -1) {
                    pageText += ' ';
                }
                pageText += item.str;
                lastY = item.transform[5];
            }
            fullText += pageText + '\n';
        }
        return fullText;
    } else if (extension === 'docx') {
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        return result.value;
    }
    throw new Error('Unsupported file format');
}

function scanTextForAts(text) {
    let score = 0;
    const metrics = [];
    const lowerText = text.toLowerCase();

    // 1. Contact Details (20 pts)
    const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text);
    const hasPhone = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4,}/.test(text);
    const hasLocation = /(city|st|zip|address|country|pakistan|usa|uk|uae)/i.test(text);

    let contactScore = 0;
    if (hasEmail) contactScore += 8;
    if (hasPhone) contactScore += 7;
    if (hasLocation) contactScore += 5;

    score += contactScore;
    metrics.push({ label: 'Contact Details', value: contactScore, max: 20, icon: '📱' });

    // 2. Professional Summary (15 pts)
    const summaryKeywords = ['summary', 'profile', 'objective', 'about me', 'professional summary'];
    const hasSummaryHeader = summaryKeywords.some(k => lowerText.includes(k));
    const textLength = text.split(/\s+/).length;

    let summaryScore = 0;
    if (hasSummaryHeader) summaryScore += 5;
    if (textLength > 100 && textLength < 1000) summaryScore += 10;
    else if (textLength > 0) summaryScore += 5;

    score += summaryScore;
    metrics.push({ label: 'Professional Summary', value: summaryScore, max: 15, icon: '📝' });

    // 3. Numerical Results (25 pts)
    const numbers = (text.match(/\d+%/g) || []).length;
    const quantifiers = (text.match(/(increased|decreased|improved|reduced|saved|managed|led|achieved|growth|revenue|million|billion)/gi) || []).length;

    let numScore = Math.min(numbers * 5 + quantifiers * 2, 25);
    score += numScore;
    metrics.push({ label: 'Numerical Results', value: numScore, max: 25, icon: '📊' });

    // 4. Industry Keywords (20 pts)
    const keywords = ['javascript', 'react', 'node', 'python', 'sql', 'aws', 'docker', 'kubernetes', 'agile', 'scrum', 'project management', 'leadership', 'strategic', 'analytical', 'development', 'engineer', 'design', 'ui/ux', 'cloud', 'architecture'];
    const matchedCount = keywords.filter(k => lowerText.includes(k)).length;

    let industryScore = Math.min(matchedCount * 2, 20);
    score += industryScore;
    metrics.push({ label: 'Industry Keywords', value: industryScore, max: 20, icon: '🔍' });

    // 5. Structure & Format (20 pts)
    const sectionHeaders = ['experience', 'education', 'skills', 'projects', 'certifications', 'employment', 'background'];
    const headerCount = sectionHeaders.filter(h => lowerText.includes(h)).length;

    let formatScore = Math.min(headerCount * 3 + 5, 20); // +5 for baseline parseability
    score += formatScore;
    metrics.push({ label: 'Structure & Format', value: formatScore, max: 20, icon: '⚖️' });

    return { total: Math.min(Math.round(score), 100), metrics };
}

function loadScannedDataIntoEditor(text, fileOrName = 'Document') {
    const isFile = typeof fileOrName === 'object';
    const fileName = isFile ? fileOrName.name : fileOrName;

    // Populate Visual PDF View if file is a PDF
    if (isFile && fileOrName.type === 'application/pdf') {
        const fileURL = URL.createObjectURL(fileOrName);
        if (pdfFrame) pdfFrame.src = fileURL;
        pdfViewerContainer.style.display = 'block';
        docPreviewContainer.style.display = 'none';
        if (toggleViewBtn) toggleViewBtn.innerText = 'Switch to Interactive Editor';
    } else {
        // Fallback for Word or non-PDF
        pdfViewerContainer.style.display = 'none';
        docPreviewContainer.style.display = 'block';
    }

    // Populate Interactive Editor
    if (docVisualBody) {
        docVisualBody.innerText = text;
        if (uploadPrompt) uploadPrompt.style.display = 'none';
        if (fileInfo) fileInfo.innerHTML = `<span>📄 ${fileName}</span><span>Intelligent Sync Active</span>`;
    }
    if (fullSourceText) fullSourceText.value = text;

    // Reset state
    state.experience = [];
    state.education = [];
    state.skills = [];
    state.projects = [];
    state.certs = [];
    state.pages = [];
    state.personal.location = '';

    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const lowerText = text.toLowerCase();

    // 1. Personal Branding Heuristics
    const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    if (emailMatch) state.personal.email = emailMatch[0];

    const phoneMatch = text.match(/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4,}/);
    if (phoneMatch) state.personal.phone = phoneMatch[0];

    const locMatch = text.match(/([A-Z][a-z]+(?: [A-Z][a-z]+)*), (Pak|USA|UK|UAE|Canada|Germany|Australia|Pakistan)/i);
    if (locMatch) state.personal.location = locMatch[0];

    if (lines.length > 0) state.personal.fullName = lines[0];
    if (lines.length > 1 && !lines[1].includes('@') && lines[1].length < 50) state.personal.jobTitle = lines[1];

    // 2. Comprehensive Section Splitting
    const sectionKeywords = {
        summary: ['summary', 'profile', 'objective', 'about me', 'professional summary', 'executive summary'],
        experience: ['experience', 'work history', 'employment', 'professional experience', 'work experience'],
        education: ['education', 'academic', 'qualifications', 'degrees', 'scholastic'],
        skills: ['skills', 'technical skills', 'core competencies', 'expertise', 'technologies'],
        projects: ['projects', 'personal projects', 'key projects', 'academic projects'],
        certs: ['certifications', 'certs', 'awards', 'certificates', 'achievements']
    };

    let currentSection = 'pre';
    let sections = { pre: [], summary: [], experience: [], education: [], skills: [], projects: [], certs: [] };

    lines.forEach(line => {
        const lowerLine = line.toLowerCase().replace(/[:\-_]/g, '').trim();
        let foundSection = false;
        for (const [key, keywords] of Object.entries(sectionKeywords)) {
            if (keywords.includes(lowerLine)) {
                currentSection = key;
                foundSection = true;
                break;
            }
        }
        if (!foundSection) sections[currentSection].push(line);
    });

    // 3. Structured Data Mapping
    state.personal.summary = [...sections.pre.slice(2), ...sections.summary].join(' ').substring(0, 1000);

    const skillsText = sections.skills.join(', ');
    if (skillsText) {
        state.skills = skillsText.split(/[,|•\t\n\/]/).map(s => s.trim()).filter(s => s.length > 1 && s.length < 35);
    }

    let currentExp = null;
    sections.experience.forEach(line => {
        const hasDate = line.match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|\d{4}).*(\d{4}|Present)/i);
        const isShort = line.length < 60;
        if (hasDate && isShort) {
            if (currentExp) state.experience.push(currentExp);
            currentExp = { id: Date.now() + Math.random(), company: line, role: 'Position', duration: '', desc: '' };
        } else if (currentExp) {
            if (line.startsWith('•') || line.startsWith('-') || line.startsWith('*')) {
                currentExp.desc += (currentExp.desc ? '\n' : '') + line;
            } else if (!currentExp.desc) {
                currentExp.role = line;
            } else {
                currentExp.desc += (currentExp.desc ? '\n' : '') + '• ' + line;
            }
        }
    });
    if (currentExp) state.experience.push(currentExp);

    sections.education.forEach(line => {
        if (line.toLowerCase().match(/(university|college|school|institute|bachelor|master|phd|degree|bs|ms)/)) {
            state.education.push({ id: Date.now() + Math.random(), school: line, degree: 'Degree', year: '' });
        }
    });

    let currentProj = null;
    sections.projects.forEach(line => {
        if (line.length < 50 && !line.includes(' ')) {
            if (currentProj) state.projects.push(currentProj);
            currentProj = { id: Date.now() + Math.random(), name: line, link: '', desc: '' };
        } else if (currentProj) {
            currentProj.desc += (currentProj.desc ? ' ' : '') + line;
        }
    });
    if (currentProj) state.projects.push(currentProj);

    sections.certs.forEach(line => {
        if (line.length > 5 && line.length < 100) {
            state.certs.push({ id: Date.now() + Math.random(), title: line, authority: '', date: '' });
        }
    });

    if (state.skills.length < 3) {
        const common = ['javascript', 'react', 'node', 'python', 'sql', 'aws', 'docker', 'java', 'html', 'css', 'git'];
        state.skills = [...new Set([...state.skills, ...common.filter(s => lowerText.includes(s))])];
    }

    personalInputs.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = state.personal[id] || '';
    });

    renderEditorList('experience', 'experienceList', createExperienceForm);
    renderEditorList('education', 'educationList', createEducationForm);
    renderEditorList('projects', 'projectsList', createProjectForm);
    renderEditorList('certs', 'certsList', createCertForm);
    renderSkills();
    renderPages();
    updatePreview();
    renderToolbars();
    switchSection('source');
}

if (toggleViewBtn) {
    toggleViewBtn.addEventListener('click', () => {
        const isPdfVisible = pdfViewerContainer.style.display === 'block';
        if (isPdfVisible) {
            pdfViewerContainer.style.display = 'none';
            docPreviewContainer.style.display = 'block';
            toggleViewBtn.innerText = 'Switch to Original PDF';
        } else {
            pdfViewerContainer.style.display = 'block';
            docPreviewContainer.style.display = 'none';
            toggleViewBtn.innerText = 'Switch to Interactive Editor';
        }
    });
}

if (reSyncBtn) {
    reSyncBtn.addEventListener('click', () => {
        const text = docVisualBody ? docVisualBody.innerText : (fullSourceText ? fullSourceText.value : '');
        if (text) loadScannedDataIntoEditor(text, 'Manual Update');
    });
}

// Sidebar Scrolling
const sidebar = document.getElementById('sidebar');
const scrollUpBtn = document.getElementById('scrollUp');
const scrollDownBtn = document.getElementById('scrollDown');

if (scrollUpBtn && scrollDownBtn && sidebar) {
    scrollUpBtn.addEventListener('click', () => {
        sidebar.scrollBy({ top: -150, behavior: 'smooth' });
    });

    scrollDownBtn.addEventListener('click', () => {
        sidebar.scrollBy({ top: 150, behavior: 'smooth' });
    });

    const toggleScrollBtns = () => {
        const isScrollable = sidebar.scrollHeight > sidebar.clientHeight;
        scrollUpBtn.style.display = isScrollable ? 'flex' : 'none';
        scrollDownBtn.style.display = isScrollable ? 'flex' : 'none';

        if (window.innerWidth <= 992) {
            scrollUpBtn.style.display = 'none';
            scrollDownBtn.style.display = 'none';
        }
    };

    window.addEventListener('resize', toggleScrollBtns);
    setTimeout(toggleScrollBtns, 500);
}

// Init
renderToolbars();
updatePreview();
