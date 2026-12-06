import React, { useState } from 'react';
import { useBoard } from '../../context/BoardContext';
import { useAuth } from '../../context/AuthContext';
import { X, FolderKanban, Plus, Trash2, Edit3, Check, ShieldAlert } from 'lucide-react';

const PROJECT_COLORS = ['#0052cc', '#7C3AED', '#059669', '#D97706', '#DC2626', '#0891B2'];
const PROJECT_STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'on_hold', label: 'On Hold' },
  { value: 'completed', label: 'Completed' },
  { value: 'archived', label: 'Archived' }
];

export const ProjectModal = () => {
  const {
    projects,
    activeProjectId,
    setActiveProjectId,
    createProject,
    updateProject,
    deleteProject,
    isProjectModalOpen,
    closeProjectModal,
    allTasks
  } = useBoard();
  const { hasRole } = useAuth();

  const canManageProjects = hasRole('Admin', 'Project Manager');

  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('active');
  const [color, setColor] = useState(PROJECT_COLORS[0]);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editStatus, setEditStatus] = useState('active');
  const [formError, setFormError] = useState('');

  if (!isProjectModalOpen) return null;

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!name.trim() || !key.trim()) {
      setFormError('Project name and key are required.');
      return;
    }

    const created = await createProject({
      name: name.trim(),
      key: key.trim().toUpperCase(),
      description: description.trim(),
      status,
      color
    });

    if (created) {
      setName('');
      setKey('');
      setDescription('');
      setStatus('active');
      setActiveProjectId(created.id);
    }
  };

  const startEdit = (proj) => {
    setEditingId(proj.id);
    setEditName(proj.name);
    setEditStatus(proj.status || 'active');
  };

  const saveEdit = async (projectId) => {
    if (!editName.trim()) return;
    await updateProject(projectId, { name: editName.trim(), status: editStatus });
    setEditingId(null);
  };

  const handleDelete = async (proj) => {
    const count = allTasks.filter((t) => (t.projectId || 'PRJ-101') === proj.id).length;
    if (count > 0) {
      alert(`Cannot delete '${proj.name}': It has ${count} task(s). Reassign or delete them first.`);
      return;
    }
    if (window.confirm(`Delete project "${proj.name}"?`)) {
      await deleteProject(proj.id);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={closeProjectModal}
      role="presentation"
      style={{ zIndex: 1000 }}
    >
      <div
        className="modal-dialog"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        style={{ maxWidth: '600px' }}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                backgroundColor: 'var(--jira-blue-subtle)',
                color: 'var(--jira-blue)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <FolderKanban size={18} />
            </div>
            <div>
              <h2 id="project-modal-title" className="modal-title" style={{ margin: 0, fontSize: '17px' }}>
                Projects & Workspaces
              </h2>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                {projects.length} project{projects.length !== 1 ? 's' : ''} stored in MongoDB
              </span>
            </div>
          </div>

          <button className="modal-close-btn" onClick={closeProjectModal} title="Close modal (Esc)">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ gap: '18px' }}>
          {canManageProjects ? (
            <div
              style={{
                backgroundColor: 'var(--bg-surface-secondary)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
                padding: '14px'
              }}
            >
              <h3 style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', margin: '0 0 10px 0' }}>
                Create New Project
              </h3>
              <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Project Name *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Mobile Client"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Project Key *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. MOB"
                      maxLength={8}
                      value={key}
                      onChange={(e) => setKey(e.target.value.toUpperCase())}
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Short summary..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status & Accent</label>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <select
                        className="form-select"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                      >
                        {PROJECT_STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="color"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        style={{ width: '36px', height: '32px', border: 'none', background: 'none', cursor: 'pointer' }}
                        title="Project color"
                      />
                    </div>
                  </div>
                </div>

                {formError && (
                  <span style={{ fontSize: '11px', color: 'var(--color-urgent)' }}>{formError}</span>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="submit"
                    className="btn-primary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}
                  >
                    <Plus size={14} /> Create Project
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '6px',
                backgroundColor: 'var(--bg-surface-secondary)',
                border: '1px solid var(--border-subtle)',
                fontSize: '12px',
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <ShieldAlert size={15} color="var(--jira-blue)" />
              <span>Only Admin and Project Manager roles can create, edit, or delete projects.</span>
            </div>
          )}

          {/* Project List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', margin: 0 }}>
                Available Projects
              </h3>
              <button
                type="button"
                className="btn-secondary"
                style={{ fontSize: '11px', padding: '4px 10px' }}
                onClick={() => {
                  setActiveProjectId('all');
                  closeProjectModal();
                }}
              >
                View All Projects ({allTasks.length} tasks)
              </button>
            </div>

            {projects.map((proj) => {
              const projTaskCount = allTasks.filter((t) => (t.projectId || 'PRJ-101') === proj.id).length;
              const isSelected = activeProjectId === proj.id;
              const isEditing = editingId === proj.id;

              return (
                <div
                  key={proj.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: isSelected ? '1px solid var(--jira-blue)' : '1px solid var(--border-subtle)',
                    backgroundColor: isSelected ? 'var(--jira-blue-tint)' : 'var(--bg-surface)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '6px',
                        backgroundColor: proj.color || '#0052cc',
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: '11px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      {proj.key}
                    </div>

                    {isEditing ? (
                      <div style={{ display: 'flex', gap: '6px', flex: 1 }}>
                        <input
                          type="text"
                          className="form-input"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          style={{ fontSize: '12px', padding: '4px 8px' }}
                        />
                        <select
                          className="form-select"
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value)}
                          style={{ fontSize: '12px', padding: '4px 8px', width: '120px' }}
                        >
                          {PROJECT_STATUSES.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>
                            {proj.name}
                          </span>
                          <span style={{ fontSize: '10px', padding: '1px 6px', borderRadius: '4px', backgroundColor: 'var(--bg-surface-secondary)', color: 'var(--text-secondary)' }}>
                            {proj.status}
                          </span>
                        </div>
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                          {proj.id} · {projTaskCount} task{projTaskCount !== 1 ? 's' : ''}
                        </span>
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <button
                      type="button"
                      className={isSelected ? 'btn-primary' : 'btn-secondary'}
                      style={{ fontSize: '11px', padding: '4px 10px' }}
                      onClick={() => {
                        setActiveProjectId(proj.id);
                        closeProjectModal();
                      }}
                    >
                      {isSelected ? 'Active' : 'Open Board'}
                    </button>

                    {canManageProjects && (
                      <>
                        {isEditing ? (
                          <button
                            type="button"
                            className="btn-primary"
                            style={{ padding: '4px 8px', fontSize: '11px' }}
                            onClick={() => saveEdit(proj.id)}
                            title="Save project"
                          >
                            <Check size={13} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ padding: '4px 8px', fontSize: '11px' }}
                            onClick={() => startEdit(proj)}
                            title="Edit project"
                          >
                            <Edit3 size={13} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(proj)}
                          style={{
                            padding: '5px',
                            borderRadius: '6px',
                            color: projTaskCount > 0 ? 'var(--text-disabled)' : 'var(--color-urgent)'
                          }}
                          title={projTaskCount > 0 ? 'Reassign/delete tasks first' : 'Delete project'}
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={closeProjectModal}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
