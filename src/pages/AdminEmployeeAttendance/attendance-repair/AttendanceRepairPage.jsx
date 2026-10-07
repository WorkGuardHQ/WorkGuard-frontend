// AttendanceRepairPage.jsx

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate }    from 'react-router-dom';
import RecalculateDayCard       from './RecalculateDayCard';
import CloseOpenAttendancesCard from './CloseOpenAttendancesCard';
import '../../../style/attendanceRepair.css';


export default function AttendanceRepairPage() {
  const { t, i18n } = useTranslation('attendanceRepair');
  const navigate     = useNavigate();
  const isRTL        = i18n.language === 'ar';

  const pageNotes = useMemo(() => [
    t('notes.note1'),
    t('notes.note2'),
    t('notes.note3'),
    t('notes.note4'),

      t('notes.attendanceAutomationNote1'),
  t('notes.attendanceAutomationNote2'),
  t('notes.attendanceAutomationNote3')

  ].filter(Boolean), [t]);

  return (
    <div className="repair-page" dir={isRTL ? 'rtl' : 'ltr'}>

      {/* Header */}
      <div className="repair-page-header">
        <button className="repair-back-btn" onClick={() => navigate(-1)}>
          <i className={`fas fa-chevron-${isRTL ? 'right' : 'left'}`} />
        </button>
        <div>
          <h2><i className="fas fa-tools" /> {t('page.title')}</h2>
          <p className="repair-page-subtitle">{t('page.subtitle')}</p>
        </div>
      </div>

      {/* Notes */}
      <div className="repair-notes-card">
        <div className="repair-notes-title">
          <i className="fas fa-shield-alt" />
          {t('notes.title')}
        </div>
        <ul className="repair-notes-list">
          {pageNotes.map((note, idx) => (
            <li key={idx}>{note}</li>
          ))}
        </ul>
      </div>

<div className="repair-warning-banner">
  
  {t('notes.warning')}
</div>
      {/* Cards */}
      <div className="repair-grid">
        <RecalculateDayCard />
        <CloseOpenAttendancesCard />
      </div>

    </div>
  );
}