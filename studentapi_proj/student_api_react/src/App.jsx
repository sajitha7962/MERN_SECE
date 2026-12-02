import { useEffect, useMemo, useRef, useState } from 'react';
import {
  createStudent,
  deleteStudent,
  getStudents,
  updateStudent,
} from './services/studentApi';
import './App.css';

const INITIAL_FORM = {
  name: '',
  course: '',
  year: '1',
};

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || '?';
}

function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const fileInputRef = useRef(null);

  const loadStudents = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getStudents();
      setStudents(data);
    } catch (err) {
      setError(err.message || 'Could not load students.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getStudents()
      .then((data) => {
        if (active) setStudents(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load students.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return students;
    return students.filter(
      (student) =>
        student.name.toLowerCase().includes(query) ||
        student.course.toLowerCase().includes(query) ||
        String(student.year).includes(query)
    );
  }, [students, search]);

  const resetForm = () => {
    if (imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setForm(INITIAL_FORM);
    setImageFile(null);
    setImagePreview('');
    setEditingId(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    if (imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(file);
    setImagePreview(file ? URL.createObjectURL(file) : '');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');

    const trimmedName = form.name.trim();
    const trimmedCourse = form.course.trim();
    const parsedYear = Number(form.year);

    if (trimmedName.length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (!trimmedCourse) {
      setError('Course is required.');
      return;
    }
    if (!Number.isInteger(parsedYear) || parsedYear < 1 || parsedYear > 5) {
      setError('Year must be between 1 and 5.');
      return;
    }

    const payload = new FormData();
    payload.append('name', trimmedName);
    payload.append('course', trimmedCourse);
    payload.append('year', String(parsedYear));
    if (imageFile) {
      payload.append('profile_image', imageFile);
    }

    setSubmitting(true);
    try {
      if (editingId) {
        const updated = await updateStudent(editingId, payload);
        setStudents((prev) =>
          prev.map((item) => (item._id === editingId ? updated : item))
        );
        setNotice(`Updated ${updated.name}.`);
      } else {
        const created = await createStudent(payload);
        setStudents((prev) => [created, ...prev]);
        setNotice(`Added ${created.name}.`);
      }
      resetForm();
    } catch (err) {
      setError(err.message || 'Failed to save student.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (student) => {
    if (imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setEditingId(student._id);
    setForm({
      name: student.name || '',
      course: student.course || '',
      year: String(student.year ?? 1),
    });
    setImageFile(null);
    setImagePreview(student.profile_image || '');
    setError('');
    setNotice('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (student) => {
    if (!window.confirm(`Delete ${student.name}?`)) return;
    setError('');
    setNotice('');
    setDeletingId(student._id);
    try {
      await deleteStudent(student._id);
      setStudents((prev) => prev.filter((item) => item._id !== student._id));
      if (editingId === student._id) {
        resetForm();
      }
      setNotice(`Deleted ${student.name}.`);
    } catch (err) {
      setError(err.message || 'Failed to delete student.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Student API</p>
          <h1>Student Directory</h1>
        </div>
        <div className="header-stats">
          <span className="stat-pill">
            {students.length} {students.length === 1 ? 'Student' : 'Students'}
          </span>
        </div>
      </header>

      {(error || notice) && (
        <div className={`alert ${error ? 'alert-error' : 'alert-success'}`} role="status">
          <span>{error || notice}</span>
          <button
            type="button"
            className="alert-close"
            onClick={() => {
              setError('');
              setNotice('');
            }}
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

      <main className="layout-grid">
        <section className="panel form-panel" aria-labelledby="form-heading">
          <h2 id="form-heading">{editingId ? 'Edit Student' : 'Add Student'}</h2>
          <form onSubmit={handleSubmit} className="student-form">
            <label className="field">
              <span>Name</span>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleInputChange}
                placeholder="e.g. Aisha Patel"
                minLength={2}
                required
              />
            </label>

            <label className="field">
              <span>Course</span>
              <input
                type="text"
                name="course"
                value={form.course}
                onChange={handleInputChange}
                placeholder="e.g. Computer Science"
                required
              />
            </label>

            <label className="field">
              <span>Year</span>
              <select name="year" value={form.year} onChange={handleInputChange}>
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
                <option value="4">Year 4</option>
                <option value="5">Year 5</option>
              </select>
            </label>

            <label className="field">
              <span>Profile Photo (optional)</span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
              />
            </label>

            {imagePreview && (
              <div className="preview-box">
                <img src={imagePreview} alt="Student preview" className="preview-img" />
              </div>
            )}

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting
                  ? 'Saving...'
                  : editingId
                    ? 'Update Student'
                    : 'Add Student'}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={resetForm}
                  disabled={submitting}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="panel list-panel" aria-labelledby="list-heading">
          <div className="list-toolbar">
            <h2 id="list-heading">Students</h2>
            <div className="toolbar-controls">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, course, or year..."
                className="search-input"
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={loadStudents}
                disabled={loading}
              >
                Refresh
              </button>
            </div>
          </div>

          {loading ? (
            <p className="empty-state">Loading students...</p>
          ) : filteredStudents.length === 0 ? (
            <p className="empty-state">
              {students.length === 0
                ? 'No students yet. Add your first student using the form.'
                : 'No students match your search.'}
            </p>
          ) : (
            <ul className="student-list">
              {filteredStudents.map((student) => (
                <li
                  key={student._id}
                  className={`student-card ${editingId === student._id ? 'is-editing' : ''}`}
                >
                  <div className="student-main">
                    {student.profile_image ? (
                      <img
                        src={student.profile_image}
                        alt={student.name}
                        className="avatar-img"
                      />
                    ) : (
                      <div className="avatar-fallback" aria-hidden="true">
                        {getInitials(student.name)}
                      </div>
                    )}
                    <div className="student-info">
                      <h3>{student.name}</h3>
                      <p className="student-meta">
                        <span>{student.course}</span>
                        <span className="dot" aria-hidden="true">•</span>
                        <span>Year {student.year}</span>
                      </p>
                    </div>
                  </div>
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn btn-small btn-secondary"
                      onClick={() => handleEdit(student)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-small btn-danger"
                      onClick={() => handleDelete(student)}
                      disabled={deletingId === student._id}
                    >
                      {deletingId === student._id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
