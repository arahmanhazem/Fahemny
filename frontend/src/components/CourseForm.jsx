import { useState } from 'react';

function CourseForm({ initial, categories, showEducatorField, onSubmit, saving, submitLabel }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    price: initial?.price ?? '',
    educationalCategory: initial?.educationalCategory?._id || '',
    educatorId: '',
  });
  const [formError, setFormError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.title.trim() || !form.description.trim()) {
      setFormError('Title and description are required');
      return;
    }
    if (form.price === '' || Number(form.price) < 0) {
      setFormError('Enter a price of 0 or more (0 means free)');
      return;
    }
    if (!form.educationalCategory) {
      setFormError('Choose a category');
      return;
    }
    if (showEducatorField && !form.educatorId.trim()) {
      setFormError('Enter the educator ID this course belongs to');
      return;
    }

    const data = {
      title: form.title.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      educationalCategory: form.educationalCategory,
    };
    if (showEducatorField) data.educatorId = form.educatorId.trim();

    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit} className="form-grid">
      {formError && <p className="error">{formError}</p>}

      <label>
        Title
        <input name="title" value={form.title} onChange={handleChange} placeholder="Physics for Grade 12" />
      </label>

      <label>
        Description
        <textarea name="description" value={form.description} onChange={handleChange} placeholder="What will students learn?" />
      </label>

      <label>
        Price (EGP)
        <input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} placeholder="0 for free" />
      </label>

      <label>
        Category
        <select name="educationalCategory" value={form.educationalCategory} onChange={handleChange}>
          <option value="">Choose a category</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name} ({c.type})</option>
          ))}
        </select>
      </label>

      {showEducatorField && (
        <label>
          Educator ID
          <input name="educatorId" value={form.educatorId} onChange={handleChange} placeholder="The educator's _id from the users collection" />
        </label>
      )}

      <button type="submit" disabled={saving}>
        {saving ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}

export default CourseForm;