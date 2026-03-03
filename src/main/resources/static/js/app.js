/* ─────────────────────────────────────────────────────────────────
   GMS – Group Management System  |  Frontend Application Logic
   ───────────────────────────────────────────────────────────────── */

const API_BASE = '/api/groups';

// ── State ──────────────────────────────────────────────────────────
let allGroups     = [];
let currentFilter = 'all';
let deleteTargetId = null;

// ── Init ───────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    loadGroups();
});

// ── API: Fetch All Groups ──────────────────────────────────────────
async function loadGroups() {
    showLoading(true);
    try {
        const res  = await fetch(API_BASE);
        const json = await res.json();
        if (json.success) {
            allGroups = json.data;
            renderTable();
            updateStats();
        } else {
            showToast(json.message || 'Failed to load groups', 'error');
        }
    } catch (err) {
        showToast('Cannot connect to server. Is Spring Boot running?', 'error');
    } finally {
        showLoading(false);
    }
}

// ── Render Table ───────────────────────────────────────────────────
function renderTable() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();

    const filtered = allGroups.filter(g => {
        const matchesFilter =
            currentFilter === 'all'      ? true :
            currentFilter === 'active'   ? g.isActive :
            currentFilter === 'inactive' ? !g.isActive : true;

        const matchesSearch =
            !searchTerm ||
            g.groupName.toLowerCase().includes(searchTerm) ||
            String(g.groupId).includes(searchTerm);

        return matchesFilter && matchesSearch;
    });

    const tbody = document.getElementById('groupsTableBody');
    tbody.innerHTML = '';

    const tableWrapper = document.getElementById('tableWrapper');
    const emptyState   = document.getElementById('emptyState');

    if (filtered.length === 0) {
        tableWrapper.classList.add('hidden');
        emptyState.classList.remove('hidden');
        document.getElementById('tableCount').textContent = '0 groups';
        return;
    }

    tableWrapper.classList.remove('hidden');
    emptyState.classList.add('hidden');
    document.getElementById('tableCount').textContent =
        `${filtered.length} group${filtered.length !== 1 ? 's' : ''}`;

    filtered.forEach((group, index) => {
        const tr = document.createElement('tr');
        tr.className = 'table-row-enter';
        tr.style.animationDelay = `${index * 30}ms`;
        tr.innerHTML = `
            <td><span class="group-id-badge">#${group.groupId}</span></td>
            <td class="group-name-cell">${escapeHtml(group.groupName)}</td>
            <td>
                <span class="badge ${group.isActive ? 'badge-active' : 'badge-inactive'}">
                    ${group.isActive ? 'Active' : 'Inactive'}
                </span>
            </td>
            <td class="date-cell">${formatDate(group.createdAt)}</td>
            <td class="date-cell">${formatDate(group.updatedAt)}</td>
            <td>
                <div class="actions-cell">
                    <button
                        class="action-btn action-edit"
                        title="Edit Group"
                        onclick="showEditModal(${group.groupId}, '${escapeAttr(group.groupName)}')">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                    </button>
                    <button
                        class="action-btn action-toggle"
                        title="${group.isActive ? 'Deactivate' : 'Activate'} Group"
                        onclick="toggleStatus(${group.groupId})">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            ${group.isActive
                                ? '<path d="M18.364 18.364A9 9 0 0 0 5.636 5.636"/><path d="M9.88 9.88a3 3 0 1 0 4.243 4.243"/><line x1="3" y1="3" x2="21" y2="21"/>'
                                : '<polyline points="20 6 9 17 4 12"/>'}
                        </svg>
                    </button>
                    <button
                        class="action-btn action-delete"
                        title="Delete Group"
                        onclick="showDeleteModal(${group.groupId}, '${escapeAttr(group.groupName)}')">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                            <path d="M10 11v6"/><path d="M14 11v6"/>
                            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                        </svg>
                    </button>
                </div>
            </td>`;
        tbody.appendChild(tr);
    });
}

// ── Update Stats Cards ─────────────────────────────────────────────
function updateStats() {
    const total    = allGroups.length;
    const active   = allGroups.filter(g => g.isActive).length;
    const inactive = total - active;

    animateCount('totalCount',    total);
    animateCount('activeCount',   active);
    animateCount('inactiveCount', inactive);
}

function animateCount(elId, targetValue) {
    const el = document.getElementById(elId);
    const start = parseInt(el.textContent) || 0;
    const duration = 400;
    const startTime = performance.now();

    function step(now) {
        const elapsed  = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased    = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(start + (targetValue - start) * eased);
        if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

// ── Filter & Search ────────────────────────────────────────────────
function setFilter(filter, btnEl) {
    currentFilter = filter;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btnEl.classList.add('active');
    renderTable();
}

function filterGroups() {
    renderTable();
}

// ── Loading State ──────────────────────────────────────────────────
function showLoading(show) {
    document.getElementById('loadingState').classList.toggle('hidden', !show);
    document.getElementById('tableWrapper').classList.add('hidden');
    document.getElementById('emptyState').classList.add('hidden');
}

// ── Add Group ──────────────────────────────────────────────────────
function showAddModal() {
    document.getElementById('addGroupName').value = '';
    clearError('addGroupNameError', 'addGroupName');
    showModal('addModal');
    setTimeout(() => document.getElementById('addGroupName').focus(), 150);
}

async function submitAddGroup(event) {
    event.preventDefault();
    const nameInput = document.getElementById('addGroupName');
    const name      = nameInput.value.trim();

    clearError('addGroupNameError', 'addGroupName');

    // Client-side validation
    if (!name) {
        setError('addGroupNameError', 'addGroupName', 'Group name cannot be empty.');
        return;
    }
    if (name.length < 2) {
        setError('addGroupNameError', 'addGroupName', 'Group name must be at least 2 characters.');
        return;
    }

    setButtonLoading('addSubmitBtn', true);

    try {
        const res  = await fetch(API_BASE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ groupName: name })
        });
        const json = await res.json();

        if (json.success) {
            hideModal('addModal');
            showToast(`Group "${name}" created successfully!`, 'success');
            await loadGroups();
        } else if (res.status === 409) {
            // Duplicate name
            setError('addGroupNameError', 'addGroupName',
                json.message || 'Group name already exists.');
        } else if (res.status === 400 && json.data) {
            // Validation errors
            const msgs = Object.values(json.data).join(' ');
            setError('addGroupNameError', 'addGroupName', msgs);
        } else {
            showToast(json.message || 'Failed to create group.', 'error');
        }
    } catch (err) {
        showToast('Network error. Please try again.', 'error');
    } finally {
        setButtonLoading('addSubmitBtn', false);
    }
}

// ── Edit Group ─────────────────────────────────────────────────────
function showEditModal(id, currentName) {
    document.getElementById('editGroupId').value   = id;
    document.getElementById('editGroupName').value = currentName;
    clearError('editGroupNameError', 'editGroupName');
    showModal('editModal');
    setTimeout(() => document.getElementById('editGroupName').focus(), 150);
}

async function submitEditGroup(event) {
    event.preventDefault();
    const id        = document.getElementById('editGroupId').value;
    const nameInput = document.getElementById('editGroupName');
    const name      = nameInput.value.trim();

    clearError('editGroupNameError', 'editGroupName');

    if (!name) {
        setError('editGroupNameError', 'editGroupName', 'Group name cannot be empty.');
        return;
    }
    if (name.length < 2) {
        setError('editGroupNameError', 'editGroupName', 'Group name must be at least 2 characters.');
        return;
    }

    setButtonLoading('editSubmitBtn', true);

    try {
        const res  = await fetch(`${API_BASE}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ groupName: name })
        });
        const json = await res.json();

        if (json.success) {
            hideModal('editModal');
            showToast(`Group updated to "${name}"!`, 'success');
            await loadGroups();
        } else if (res.status === 409) {
            setError('editGroupNameError', 'editGroupName',
                json.message || 'Group name already exists.');
        } else if (res.status === 400 && json.data) {
            const msgs = Object.values(json.data).join(' ');
            setError('editGroupNameError', 'editGroupName', msgs);
        } else {
            showToast(json.message || 'Failed to update group.', 'error');
        }
    } catch (err) {
        showToast('Network error. Please try again.', 'error');
    } finally {
        setButtonLoading('editSubmitBtn', false);
    }
}

// ── Delete / Soft-Delete Group ─────────────────────────────────────
function showDeleteModal(id, name) {
    deleteTargetId = id;
    document.getElementById('deleteGroupName').textContent = name;
    showModal('deleteModal');
}

async function confirmDelete() {
    if (!deleteTargetId) return;
    setButtonLoading('deleteConfirmBtn', true);

    try {
        const res  = await fetch(`${API_BASE}/${deleteTargetId}`, { method: 'DELETE' });
        const json = await res.json();

        if (json.success) {
            hideModal('deleteModal');
            showToast('Group deactivated (soft deleted) successfully!', 'success');
            await loadGroups();
        } else if (res.status === 400) {
            hideModal('deleteModal');
            showToast(json.message || 'Cannot delete this group.', 'error');
        } else {
            showToast(json.message || 'Failed to delete group.', 'error');
        }
    } catch (err) {
        showToast('Network error. Please try again.', 'error');
    } finally {
        setButtonLoading('deleteConfirmBtn', false);
        deleteTargetId = null;
    }
}

// ── Toggle Active/Inactive ─────────────────────────────────────────
async function toggleStatus(id) {
    try {
        const res  = await fetch(`${API_BASE}/${id}/toggle`, { method: 'PATCH' });
        const json = await res.json();

        if (json.success) {
            const status = json.data.isActive ? 'activated' : 'deactivated';
            showToast(`Group "${json.data.groupName}" ${status}!`, 'success');
            await loadGroups();
        } else {
            showToast(json.message || 'Failed to toggle status.', 'error');
        }
    } catch (err) {
        showToast('Network error. Please try again.', 'error');
    }
}

// ── Modal Helpers ──────────────────────────────────────────────────
function showModal(id) {
    document.getElementById(id).classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function hideModal(id) {
    document.getElementById(id).classList.add('hidden');
    document.body.style.overflow = '';
}

function closeModalOnOverlay(event, modalId) {
    if (event.target.classList.contains('modal-overlay')) {
        hideModal(modalId);
    }
}

// Close modals on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        ['addModal', 'editModal', 'deleteModal'].forEach(hideModal);
    }
});

// ── Form Error Helpers ─────────────────────────────────────────────
function setError(errorElId, inputElId, message) {
    document.getElementById(errorElId).textContent = message;
    document.getElementById(inputElId).classList.add('error');
}

function clearError(errorElId, inputElId) {
    document.getElementById(errorElId).textContent = '';
    document.getElementById(inputElId).classList.remove('error');
}

// ── Button Loading State ───────────────────────────────────────────
function setButtonLoading(btnId, loading) {
    const btn     = document.getElementById(btnId);
    const text    = btn.querySelector('.btn-text');
    const spinner = btn.querySelector('.btn-spinner');
    btn.disabled  = loading;
    text.classList.toggle('hidden', loading);
    spinner.classList.toggle('hidden', !loading);
}

// ── Toast Notification ─────────────────────────────────────────────
let toastTimeout = null;

function showToast(message, type = 'success') {
    const toast   = document.getElementById('toast');
    const iconEl  = document.getElementById('toastIcon');
    const msgEl   = document.getElementById('toastMessage');

    // Set content
    msgEl.textContent = message;
    toast.className   = `toast toast-${type}`;

    iconEl.innerHTML =
        type === 'success' ? '✓' :
        type === 'error'   ? '✕' : '!';

    // Show
    toast.classList.remove('hidden');

    // Auto-hide
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.add('hidden');
    }, 4000);
}

// ── Utility: HTML Escaping ─────────────────────────────────────────
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function escapeAttr(str) {
    return String(str)
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'")
        .replace(/"/g, '&quot;');
}

// ── Utility: Date Formatting ───────────────────────────────────────
function formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (isNaN(d)) return '—';
    return d.toLocaleDateString('en-IN', {
        day:   '2-digit',
        month: 'short',
        year:  'numeric',
        hour:  '2-digit',
        minute:'2-digit',
        hour12: true
    });
}
