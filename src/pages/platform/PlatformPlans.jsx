// src/pages/platform/PlatformPlans.jsx
import { useState, useEffect } from 'react';
import {
  getPlans, createPlan, updatePlan, togglePlan, deletePlan,
} from '../../services/platform/platformPlans.service';
import PlatformLayout from '../../components/platform/PlatformLayout';
import Toast from '../../components/ui/Toast';
import PlanCard from '../../components/platform/plans/PlanCard';
import PlanFormModal from '../../components/platform/plans/PlanFormModal';
/* ─── Plan Form Modal ────────────────────────── */


/* ─── Plan Card ──────────────────────────────── */

const formatLimit = (value) =>
  value == null
    ? 'Unlimited'
    : value;



/* ─── Main ───────────────────────────────────── */
export default function PlatformPlans() {
  const [plans, setPlans]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toast, setToast]     = useState({ show: false, message: '', type: 'success' });

  const showToast = (message, type = 'success') => setToast({ show: true, message, type });

  const load = async () => {
    setLoading(true);
    try {
      const r = await getPlans({ activeOnly: 'false', limit: 50 });
      setPlans(r.data.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleToggle = async (id) => {
    try { await togglePlan(id); load(); showToast('Plan updated'); }
    catch { showToast('Failed to update plan', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deactivate this plan? Existing subscriptions are unaffected.')) return;
    try { await deletePlan(id); load(); showToast('Plan deactivated'); }
    catch { showToast('Failed', 'error'); }
  };

  return (
    <PlatformLayout>
      {/* <div style={{ maxWidth: 1100 }}> */}
<div style={{ width: '100%' }}>
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h4 style={{ color: '#f1f5f9', fontWeight: 700, margin: 0 }}>
            <i className="fas fa-box me-2 text-primary" />
            Subscription Plans
          </h4>
          <button className="btn btn-primary btn-sm" onClick={() => { setEditing(null); setShowForm(true); }}>
            <i className="fas fa-plus me-1" /> New Plan
          </button>
        </div>

        {loading
          ? <div className="text-center py-5"><span className="spinner-border" style={{ color: '#3b82f6' }} /></div>
          : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
              {plans.map(p => (
                <PlanCard
                  key={p._id} plan={p}
                  onEdit={(plan) => { setEditing(plan); setShowForm(true); }}
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                />
              ))}
              {!plans.length && (
                <div style={{ gridColumn: '1/-1', textAlign: 'center', color: '#475569', padding: '3rem' }}>
                  No plans yet — create your first plan
                </div>
              )}
            </div>
          )
        }
      </div>

      <PlanFormModal
        show={showForm}
        plan={editing}
        onClose={() => setShowForm(false)}
        onSuccess={(msg) => { setShowForm(false); load(); showToast(msg); }}
        onError={(msg) => showToast(msg, 'error')}
      />

      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast(p => ({ ...p, show: false }))}
      />
    </PlatformLayout>
  );
}