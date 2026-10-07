
//profile /leave details
// src/components/leave/components/LeaveBalanceSummary.jsx
import { useTranslation } from 'react-i18next';

function LeaveBalanceSummary({ summary }) {
const { t } = useTranslation('leave');
// const { t: tCommon } = useTranslation('translation');


  if (!summary) return null;

  const { year, annual, sick, unpaid } = summary;

  // Guard
  if (!annual || !sick) return null;

  return (
    <div className="card shadow-sm mb-4">
      <div className="card-header fw-semibold">
        📊 {t('leave.balance.title', { year })}
      </div>

      <div className="card-body row g-4">

        {/* Annual Leave */}
        <div className="col-md-4">
          <div className="border rounded p-3 h-100">
            <h6 className="fw-semibold mb-3">
              {t('leave.types.annual')}
            </h6>

            <div className="d-flex justify-content-between">
              <span>{t('leave.balance.total')}:</span>
              <strong>{annual.total}</strong>
            </div>

            <div className="d-flex justify-content-between text-success">
              <span>{t('leave.balance.usedPaid')}:</span>
              <strong>{annual.usedPaid}</strong>
            </div>
{/* 
            <div className="d-flex justify-content-between text-muted">
              <span>{t('leave.balance.usedUnpaid')}:</span>
              <strong>{annual.usedUnpaid}</strong>
            </div> */}

            <hr />

            <div className="d-flex justify-content-between fw-semibold">
              <span>{t('leave.balance.remaining')}:</span>
              <strong>{annual.remaining}</strong>
            </div>
          </div>
        </div>

        {/* Sick Leave */}
        <div className="col-md-4">
          <div className="border rounded p-3 h-100">
            <h6 className="fw-semibold mb-3">
              {t('leave.types.sick')}
            </h6>

            <div className="d-flex justify-content-between">
              <span>{t('leave.balance.total')}:</span>
              <strong>{sick.total}</strong>
            </div>

            <div className="d-flex justify-content-between text-success">
              <span>{t('leave.balance.used')}:</span>
              {/* <strong>{sick.used} */}
<strong>{sick.usedPaid}

              </strong>
            </div>

            <hr />

            <div className="d-flex justify-content-between fw-semibold">
              <span>{t('leave.balance.remaining')}:</span>
              <strong>{sick.remaining}</strong>
            </div>
          </div>
        </div>

        {/* Unpaid (Independent) */}
        {unpaid && (
          <div className="col-md-4">
            <div className="border rounded p-3 h-100">
              <h6 className="fw-semibold mb-3">
                {t('leave.types.unpaid')}
              </h6>

              <div className="d-flex justify-content-between">
                <span>{t('leave.balance.absentDays')}:</span>
                <strong>{unpaid.absentDays}</strong>
              </div>

              <div className="d-flex justify-content-between text-danger">
                <span>{t('leave.balance.unpaidDays')}:</span>
                <strong>{unpaid.unpaidLeaveDays}</strong>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default LeaveBalanceSummary;
