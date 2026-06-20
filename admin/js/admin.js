/* =====================================================
   ADMIN PANEL SCRIPT
   Talks to /api/projects, /api/skills, /api/contact, /api/auth/*
   (Vercel serverless functions + MongoDB)
   ===================================================== */

(() => {
  'use strict';

  let cache = { projects: [], skills: [], messages: [] };
  let modalMode = null; // 'project' | 'skill'

  document.addEventListener('DOMContentLoaded', async () => {
    const session = await checkSession();
    if (!session) {
      window.location.href = 'login.html';
      return;
    }
    const welcomeEl = document.getElementById('adminWelcome');
    if (welcomeEl) welcomeEl.textContent = `Hi, ${session.username}`;

    initTabs();
    initModal();
    loadProjects();
    loadSkills();
    loadMessages();

    document.getElementById('addProjectBtn').addEventListener('click', () => openProjectModal());
    document.getElementById('addSkillBtn').addEventListener('click', () => openSkillModal());

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
  });

  /* ---------- Session / logout ---------- */
  async function checkSession() {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'same-origin' });
      if (!res.ok) return null;
      return await res.json();
    } catch (_) {
      return null;
    }
  }

  async function handleLogout(e) {
    e.preventDefault();
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    } finally {
      window.location.href = 'login.html';
    }
  }

  /* ---------- Tabs ---------- */
  function initTabs() {
    const tabs = document.querySelectorAll('.admin-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.toggle('active', t === tab));
        document.querySelectorAll('.admin-panel').forEach(p => {
          p.classList.toggle('active', p.id === `panel-${tab.dataset.tab}`);
        });
      });
    });
  }

  /* ---------- Toast ---------- */
  function toast(message, isError = false) {
    const el = document.getElementById('adminToast');
    el.textContent = message;
    el.classList.toggle('error', isError);
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 3500);
  }

  /* ---------- Fetch helpers ---------- */
  async function apiGet(url) {
    const res = await fetch(url, { credentials: 'same-origin' });
    if (!res.ok) throw new Error((await safeJson(res)).error || 'Request failed');
    return res.json();
  }
  async function apiSend(url, method, body) {
    const res = await fetch(url, {
      method,
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error((await safeJson(res)).error || 'Request failed');
    return res.json();
  }
  async function safeJson(res) { try { return await res.json(); } catch (_) { return {}; } }

  /* ================= PROJECTS ================= */
  async function loadProjects() {
    const tbody = document.querySelector('#projectsTable tbody');
    try {
      cache.projects = await apiGet('/api/projects');
      if (!cache.projects.length) {
        tbody.innerHTML = `<tr><td colspan="6" class="admin-loading">No projects yet — add your first one.</td></tr>`;
        return;
      }
      tbody.innerHTML = cache.projects.map(p => `
        <tr>
          <td>${escapeHTML(p.title)}</td>
          <td><span class="badge">${escapeHTML(p.category)}</span></td>
          <td>${(p.tags || []).map(t => `<span class="tag-pill">${escapeHTML(t)}</span>`).join('')}</td>
          <td>${p.featured ? 'Yes' : '—'}</td>
          <td>${p.sort_order}</td>
          <td><div class="row-actions">
            <button data-edit="${p.id}">Edit</button>
            <button data-delete="${p.id}" class="delete">Delete</button>
          </div></td>
        </tr>
      `).join('');

      tbody.querySelectorAll('[data-edit]').forEach(btn => btn.addEventListener('click', () => openProjectModal(btn.dataset.edit)));
      tbody.querySelectorAll('[data-delete]').forEach(btn => btn.addEventListener('click', () => deleteProject(btn.dataset.delete)));
    } catch (e) {
      tbody.innerHTML = `<tr><td colspan="6" class="admin-loading">Couldn't load projects — check the MONGODB_URI environment variable.</td></tr>`;
    }
  }

  function openProjectModal(id) {
    modalMode = 'project';
    const record = id ? cache.projects.find(p => String(p.id) === String(id)) : null;
    document.getElementById('modalTitle').textContent = record ? 'Edit Project' : 'Add Project';
    document.getElementById('modalId').value = record ? record.id : '';

    document.getElementById('modalFields').innerHTML = `
      <div class="form-group"><label>Title</label><input type="text" id="f_title" required value="${attr(record?.title)}"></div>
      <div class="form-group"><label>Description</label><textarea id="f_description" rows="3">${escapeHTML(record?.description || '')}</textarea></div>
      <div class="form-group"><label>Category</label>
        <select id="f_category">
          <option value="web" ${record?.category === 'web' ? 'selected' : ''}>Web App</option>
          <option value="design" ${record?.category === 'design' ? 'selected' : ''}>UI / UX</option>
          <option value="api" ${record?.category === 'api' ? 'selected' : ''}>API / Backend</option>
        </select>
      </div>
      <div class="form-group"><label>Tags (comma separated)</label><input type="text" id="f_tags" value="${attr((record?.tags || []).join(', '))}"></div>
      <div class="form-group"><label>Live URL</label><input type="text" id="f_live_url" value="${attr(record?.live_url || '#')}"></div>
      <div class="form-group"><label>Repo URL</label><input type="text" id="f_repo_url" value="${attr(record?.repo_url || '#')}"></div>
      <div class="form-group"><label>Sort order</label><input type="number" id="f_sort_order" value="${record?.sort_order ?? 0}"></div>
      <div class="form-group"><label><input type="checkbox" id="f_featured" ${record?.featured ? 'checked' : ''} style="width:auto;margin-right:8px;">Featured project</label></div>
    `;
    openModal();
  }

  async function saveProject(id) {
    const body = {
      title: document.getElementById('f_title').value.trim(),
      description: document.getElementById('f_description').value.trim(),
      category: document.getElementById('f_category').value,
      tags: document.getElementById('f_tags').value.split(',').map(t => t.trim()).filter(Boolean),
      live_url: document.getElementById('f_live_url').value.trim() || '#',
      repo_url: document.getElementById('f_repo_url').value.trim() || '#',
      sort_order: parseInt(document.getElementById('f_sort_order').value, 10) || 0,
      featured: document.getElementById('f_featured').checked,
    };
    if (!body.title) { toast('Title is required.', true); return; }

    if (id) await apiSend(`/api/projects/${id}`, 'PUT', body);
    else await apiSend('/api/projects', 'POST', body);

    toast(id ? 'Project updated.' : 'Project added.');
    closeModal();
    loadProjects();
  }

  async function deleteProject(id) {
    if (!confirm('Delete this project? This cannot be undone.')) return;
    try {
      await apiSend(`/api/projects/${id}`, 'DELETE');
      toast('Project deleted.');
      loadProjects();
    } catch (e) { toast(e.message, true); }
  }

  /* ================= SKILLS ================= */
  async function loadSkills() {
    const tbody = document.querySelector('#skillsTable tbody');
    try {
      cache.skills = await apiGet('/api/skills');
      if (!cache.skills.length) {
        tbody.innerHTML = `<tr><td colspan="5" class="admin-loading">No skills yet — add your first one.</td></tr>`;
        return;
      }
      tbody.innerHTML = cache.skills.map(s => `
        <tr>
          <td><span class="badge">${escapeHTML(s.category)}</span></td>
          <td>${escapeHTML(s.name)}</td>
          <td>${s.level}%</td>
          <td>${s.sort_order}</td>
          <td><div class="row-actions">
            <button data-edit="${s.id}">Edit</button>
            <button data-delete="${s.id}" class="delete">Delete</button>
          </div></td>
        </tr>
      `).join('');

      tbody.querySelectorAll('[data-edit]').forEach(btn => btn.addEventListener('click', () => openSkillModal(btn.dataset.edit)));
      tbody.querySelectorAll('[data-delete]').forEach(btn => btn.addEventListener('click', () => deleteSkill(btn.dataset.delete)));
    } catch (e) {
      tbody.innerHTML = `<tr><td colspan="5" class="admin-loading">Couldn't load skills — check the MONGODB_URI environment variable.</td></tr>`;
    }
  }

  function openSkillModal(id) {
    modalMode = 'skill';
    const record = id ? cache.skills.find(s => String(s.id) === String(id)) : null;
    document.getElementById('modalTitle').textContent = record ? 'Edit Skill' : 'Add Skill';
    document.getElementById('modalId').value = record ? record.id : '';

    document.getElementById('modalFields').innerHTML = `
      <div class="form-group"><label>Category</label><input type="text" id="f_category2" placeholder="e.g. Frontend" required value="${attr(record?.category)}"></div>
      <div class="form-group"><label>Skill name</label><input type="text" id="f_name" required value="${attr(record?.name)}"></div>
      <div class="form-group"><label>Level (0–100)</label><input type="number" id="f_level" min="0" max="100" value="${record?.level ?? 50}"></div>
      <div class="form-group"><label>Sort order</label><input type="number" id="f_sort_order2" value="${record?.sort_order ?? 0}"></div>
    `;
    openModal();
  }

  async function saveSkill(id) {
    const body = {
      category: document.getElementById('f_category2').value.trim(),
      name: document.getElementById('f_name').value.trim(),
      level: parseInt(document.getElementById('f_level').value, 10) || 0,
      sort_order: parseInt(document.getElementById('f_sort_order2').value, 10) || 0,
    };
    if (!body.category || !body.name) { toast('Category and name are required.', true); return; }

    if (id) await apiSend(`/api/skills/${id}`, 'PUT', body);
    else await apiSend('/api/skills', 'POST', body);

    toast(id ? 'Skill updated.' : 'Skill added.');
    closeModal();
    loadSkills();
  }

  async function deleteSkill(id) {
    if (!confirm('Delete this skill?')) return;
    try {
      await apiSend(`/api/skills/${id}`, 'DELETE');
      toast('Skill deleted.');
      loadSkills();
    } catch (e) { toast(e.message, true); }
  }

  /* ================= MESSAGES ================= */
  async function loadMessages() {
    const tbody = document.querySelector('#messagesTable tbody');
    try {
      cache.messages = await apiGet('/api/contact');
      if (!cache.messages.length) {
        tbody.innerHTML = `<tr><td colspan="5" class="admin-loading">No messages yet.</td></tr>`;
        return;
      }
      tbody.innerHTML = cache.messages.map(m => `
        <tr>
          <td>${escapeHTML(m.name)}<br><span style="color:var(--text-faint);font-size:.78rem;">${escapeHTML(m.email)}</span></td>
          <td>${escapeHTML(m.subject || '—')}</td>
          <td class="wrap">${escapeHTML(m.message)}</td>
          <td>${escapeHTML(m.created_at)}</td>
          <td><div class="row-actions"><button data-delete-msg="${m.id}" class="delete">Delete</button></div></td>
        </tr>
      `).join('');

      tbody.querySelectorAll('[data-delete-msg]').forEach(btn => btn.addEventListener('click', () => deleteMessage(btn.dataset.deleteMsg)));
    } catch (e) {
      tbody.innerHTML = `<tr><td colspan="5" class="admin-loading">Couldn't load messages.</td></tr>`;
    }
  }

  async function deleteMessage(id) {
    if (!confirm('Delete this message?')) return;
    try {
      await apiSend(`/api/contact/${id}`, 'DELETE');
      toast('Message deleted.');
      loadMessages();
    } catch (e) { toast(e.message, true); }
  }

  /* ================= MODAL ================= */
  function initModal() {
    const overlay = document.getElementById('modalOverlay');
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('modalCancel').addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });

    document.getElementById('modalForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('modalId').value || null;
      try {
        if (modalMode === 'project') await saveProject(id);
        else if (modalMode === 'skill') await saveSkill(id);
      } catch (err) {
        toast(err.message, true);
      }
    });
  }
  function openModal() { document.getElementById('modalOverlay').classList.add('open'); }
  function closeModal() { document.getElementById('modalOverlay').classList.remove('open'); }

  /* ---------- Helpers ---------- */
  function escapeHTML(str = '') {
    return String(str).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }
  function attr(str = '') { return escapeHTML(str || ''); }

})();
