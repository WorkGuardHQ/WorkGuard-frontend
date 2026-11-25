// src/components/payroll/allowances/TypesPanel.jsx
// كتالوج أنواع البدلات (نقل، سكن، وجبات...). هوية فقط — القواعد المالية بتتحدد عند الإسناد.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { createAllowanceType, updateAllowanceType } from '../../../services/allowance.api';
import { apiError } from '../../../helpers/allowanceHelpers';

export default function TypesPanel({ types, onChanged, notify }) {
  const { t } = useTranslation('Payroll');
  const [form, setForm] = useState({ code: '', name: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);     // { _id, name, description }

  const add = async () => {
    if (!form.code.trim() || !form.name.trim()) {
      notify('error', t('allowance.err.typeRequired', 'Code and name are required')); return;
    }
    try {
      setSaving(true);
      await createAllowanceType({ code: form.code.trim(), name: form.name.trim(), description: form.description.trim() || undefined });
      setForm({ code: '', name: '', description: '' });
      notify('success', t('allowance.typeCreated', 'Allowance type created'));
      onChanged();
    } catch (err) { notify('error', apiError(err, t('allowance.err.save', 'Failed to save allowance')).message); }
    finally { setSaving(false); }
  };

  const saveEdit = async () => {
    try {
      setSaving(true);
      await updateAllowanceType(editing._id, { name: editing.name, description: editing.description });
      setEditing(null); onChanged();
    } catch (err) { notify('error', apiError(err, t('allowance.err.save', 'Failed to save allowance')).message); }
    finally { setSaving(false); }
  };

  const toggle = async (type) => {
    try {
      await updateAllowanceType(type._id, { active: !type.active });
      notify('success', type.active
        ? t('allowance.typeDeactivated', 'Type deactivated. It is no longer applied in new payroll calculations; approved payrolls are not affected.')
        : t('allowance.typeActivated', 'Type activated'));
      onChanged();
    } catch (err) { notify('error', apiError(err, t('allowance.err.save', 'Failed to save allowance')).message); }
  };

  return (
    <div>
      <div className="card border-0 shadow-sm mb-3">
        <div className="card-body">
          <h6 className="fw-bold mb-3"><i className="fas fa-plus-circle me-2 text-primary" />{t('allowance.newType', 'New allowance type')}</h6>
          <div className="row g-2 align-items-end">
            <div className="col-md-3">
              <label className="form-label small fw-semibold">{t('allowance.col.code', 'Code')}</label>
              <input className="form-control" placeholder="TRANSPORT" maxLength={32} value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, '') })} />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">{t('allowance.col.name', 'Name')}</label>
              <input className="form-control" maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">{t('allowance.col.description', 'Description')}</label>
              <input className="form-control" maxLength={300} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="col-md-2">
              <button className="btn btn-primary w-100" disabled={saving} onClick={add}>
                {saving ? <span className="spinner-border spinner-border-sm" /> : <><i className="fas fa-plus me-1" />{t('common.add', 'Add')}</>}
              </button>
            </div>
          </div>
          <div className="form-text mt-2">
            {t('allowance.typeNote', 'A type is just a name (e.g. Transport). Amounts and rules are set when you assign it to employees.')}
          </div>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-bordered table-hover align-middle bg-white">
          <thead className="table-light">
            <tr>
              <th>{t('allowance.col.code', 'Code')}</th>
              <th>{t('allowance.col.name', 'Name')}</th>
              <th>{t('allowance.col.description', 'Description')}</th>
              <th className="text-center">{t('allowance.col.status', 'Status')}</th>
              <th className="text-center" style={{ width: 150 }}>{t('common.actions', 'Actions')}</th>
            </tr>
          </thead>
          <tbody>
            {types.length === 0 && (
              <tr><td colSpan="5" className="text-center text-muted py-4">{t('allowance.noTypesYet', 'No allowance types yet')}</td></tr>
            )}
            {types.map((x) => {
              const isEditing = editing?._id === x._id;
              return (
                <tr key={x._id} className={x.active ? '' : 'table-light text-muted'}>
                  <td><code>{x.code}</code></td>
                  <td>{isEditing
                    ? <input className="form-control form-control-sm" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                    : <span className="fw-semibold">{x.name}</span>}</td>
                  <td className="small">{isEditing
                    ? <input className="form-control form-control-sm" value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
                    : (x.description || '—')}</td>
                  <td className="text-center">
                    <span className={`badge ${x.active ? 'bg-success' : 'bg-secondary'}`}>
                      {x.active ? t('allowance.status.active', 'Active') : t('allowance.status.inactive', 'Inactive')}
                    </span>
                  </td>
                  <td className="text-center">
                    {isEditing ? (
                      <>
                        <button className="btn btn-sm btn-success me-1" disabled={saving} onClick={saveEdit}><i className="fas fa-check" /></button>
                        <button className="btn btn-sm btn-outline-secondary" onClick={() => setEditing(null)}><i className="fas fa-times" /></button>
                      </>
                    ) : (
                      <>
                        <button className="btn btn-sm btn-outline-primary me-1" title={t('common.edit', 'Edit')}
                          onClick={() => setEditing({ _id: x._id, name: x.name, description: x.description })}><i className="fas fa-pen" /></button>
                        <button className={`btn btn-sm ${x.active ? 'btn-outline-warning' : 'btn-outline-success'}`}
                          title={x.active ? t('allowance.deactivate', 'Deactivate') : t('allowance.activate', 'Activate')}
                          onClick={() => toggle(x)}>
                          <i className={`fas ${x.active ? 'fa-pause' : 'fa-play'}`} />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}