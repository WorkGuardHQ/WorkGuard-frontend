import { useEffect, useState } from 'react';
import platformApi from '../../helpers/platformApi';

const mb = (b = 0) => `${(b / 1048576).toFixed(b >= 10485760 ? 0 : 1)} MB`;

export default function TenantStorageCard({ tenantId, onToast }) {
  const [d, setD] = useState(null);
  const [val, setVal] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => platformApi.get(`/tenants/${tenantId}/storage`)
    .then((r) => { setD(r.data); setVal(r.data.override != null ? String(Math.round(r.data.override / 1048576)) : ''); })
    .catch(() => {});
  useEffect(() => { load(); }, [tenantId]); // eslint-disable-line

  if (!d) return null;
  const save = async (reset) => {
    setSaving(true);
    try {
      await platformApi.put(`/tenants/${tenantId}/storage-quota`, { mb: reset || val === '' ? null : Number(val) });
      onToast?.({ type: 'success', message: 'Storage quota updated' }); await load();
    } catch (e) { onToast?.({ type: 'error', message: e.response?.data?.message || 'Failed' }); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, marginBottom: 20 }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid #334155', fontWeight: 700, color: '#f1f5f9', fontSize: 14 }}>
        <i className="fas fa-database me-2 text-primary" />Document Storage
      </div>
      <div style={{ padding: '16px 20px', color: '#e2e8f0', fontSize: 13 }}>
        <div className="d-flex justify-content-between mb-1">
          <span>{mb(d.usedBytes)} / {mb(d.quotaBytes)} · {d.fileCount} files</span><span>{d.percent}%</span>
        </div>
        <div className="progress mb-3" style={{ height: 8 }}>
          <div className={`progress-bar ${d.percent >= 90 ? 'bg-danger' : d.percent >= 80 ? 'bg-warning' : 'bg-success'}`} style={{ width: `${Math.min(d.percent, 100)}%` }} />
        </div>
        {d.byCategory.map((c) => (
          <div key={c._id} className="d-flex justify-content-between" style={{ color: '#94a3b8' }}>
            <span>{c._id}</span><span>{mb(c.bytes)} · {c.files}</span>
          </div>
        ))}
        <div className="d-flex gap-2 align-items-center mt-3">
          <input type="number" min="0" className="form-control form-control-sm" style={{ maxWidth: 140, background: '#0f172a', border: '1px solid #334155', color: '#f1f5f9' }}
            placeholder="Default" value={val} onChange={(e) => setVal(e.target.value)} />
          <span style={{ color: '#64748b' }}>MB override</span>
          <button className="btn btn-sm btn-primary" disabled={saving} onClick={() => save(false)}>Save</button>
          {d.override != null && <button className="btn btn-sm btn-outline-secondary" disabled={saving} onClick={() => save(true)}>Reset</button>}
        </div>
      </div>
    </div>
  );
}