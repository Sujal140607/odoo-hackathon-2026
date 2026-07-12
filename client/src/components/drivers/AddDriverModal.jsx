import { useState } from 'react';
import { createDriver } from '../../api/driverApi';

const EMPTY = {
  fullName: '',
  licenseNumber: '',
  licenseCategory: 'HMV',
  licenseExpiryDate: '',
  contactNumber: '',
  safetyScore: '',
};

const CATEGORIES = ['LMV', 'HMV', 'HPMV', 'MGV', 'HTV', 'Articulated'];

export default function AddDriverModal({ onClose, onCreated }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState([]);
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors.length) setErrors([]);
  };

  const validate = () => {
    const errs = [];
    if (!form.fullName.trim()) errs.push('Driver name is required');
    if (!form.licenseNumber.trim()) errs.push('License number is required');
    if (!form.licenseCategory) errs.push('License category is required');
    if (!form.licenseExpiryDate) errs.push('License expiry date is required');
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (errs.length) { setErrors(errs); return; }

    setSaving(true);
    try {
      const res = await createDriver(form);
      if (res.success) {
        onCreated(res.data);
        onClose();
      } else {
        setErrors(res.errors || ['Failed to create driver']);
      }
    } catch {
      setErrors(['Network error — is the server running?']);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">➕ Add New Driver</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {errors.length > 0 && (
              <div className="error-box">
                <strong>Please fix the following:</strong>
                <ul>{errors.map((e, i) => <li key={i}>{e}</li>)}</ul>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Driver Name *</label>
              <input name="fullName" className="form-control" placeholder="e.g. Ramesh Kumar"
                value={form.fullName} onChange={handleChange} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">License Number *</label>
                <input name="licenseNumber" className="form-control" placeholder="MH-14-20230001234"
                  value={form.licenseNumber} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select name="licenseCategory" className="form-control" value={form.licenseCategory} onChange={handleChange}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">License Expiry Date *</label>
                <input name="licenseExpiryDate" type="date" className="form-control"
                  value={form.licenseExpiryDate} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Contact Number</label>
                <input name="contactNumber" className="form-control" placeholder="9876543210"
                  value={form.contactNumber} onChange={handleChange} />
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label">Safety Score</label>
              <input name="safetyScore" type="number" min="0" max="100" step="1" className="form-control" placeholder="e.g. 95"
                value={form.safetyScore} onChange={handleChange} />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? '⏳ Saving…' : '✓ Add Driver'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
