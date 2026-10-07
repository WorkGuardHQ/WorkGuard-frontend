import { useEffect, useState, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useRegisterOverlay } from "../../helpers/keyboardActions";

import { toDateInputValue } from '../../helpers/dateHelpers';

import {
  getAttendanceSummary,
  getAttendanceDayDetails,
} from '../../services/admin.api';

import EmployeeAttendanceFilters      from './EmployeeAttendanceFilters';
import EmployeeAttendanceSummaryTable from '../../components/attendance/share/EmployeeAttendanceSummaryTable';
import EmployeeAttendanceDetailsModal from '../../components/attendance/share/EmployeeAttendanceDetailsModal';
import '../../style/Employeeattendance.css';

import AttendanceRepair from './attendance-repair/AttendanceRepairPage';


const PAGE_LIMIT = 10;

const EmployeeAttendancePage = () => {
  const { t, i18n } = useTranslation('attendance');
  const navigate     = useNavigate();
  const isRTL        = i18n.language === 'ar';

  const [filters, setFilters] = useState({
    branchId: '', from: '', to: '', name: '', decisionType: '', invalidated: '',
  });

  const [rows,    setRows]    = useState([]);
  const [page,    setPage]    = useState(1);
  const [pages,   setPages]   = useState(1);
  // const [total,   setTotal]   = useState(0);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const [selectedDay,    setSelectedDay]    = useState(null);
  const [dayDetails,     setDayDetails]     = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const nameTimer = useRef(null);

  // ─────────────────────────────────────────
  // Fetch Summary
  // ─────────────────────────────────────────
  const fetchSummary = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const params = { page, limit: PAGE_LIMIT };

      if (filters.branchId)     params.branchId     = filters.branchId;
      if (filters.from)         params.from         = filters.from;
      if (filters.to)           params.to           = filters.to;
      if (filters.name)         params.name         = filters.name;
      if (filters.decisionType) params.decisionType = filters.decisionType;
      if (filters.invalidated)  params.invalidated  = filters.invalidated;

      const res = await getAttendanceSummary(params);

      setRows(res.data?.data   || []);
      setPages(res.data?.pages || 1);
      // setTotal(res.data?.total || 0);

    } catch (err) {
      console.error('fetchSummary:', err);
      setError(t('fetchError'));
    } finally {
      setLoading(false);
    }
  }, [page, filters, t]);

  useEffect(() => { fetchSummary(); }, [fetchSummary]);

  // ─────────────────────────────────────────
  // Filters
  // ─────────────────────────────────────────
  const handleFiltersChange = (newFilters) => {
    setPage(1);

    if (newFilters.name !== filters.name) {
      clearTimeout(nameTimer.current);
      nameTimer.current = setTimeout(() => setFilters(newFilters), 500);
    } else {
      setFilters(newFilters);
    }
  };

  // ─────────────────────────────────────────
  // 🔥 OPEN DETAILS (FIXED 100%)
  // ─────────────────────────────────────────
  const openDetails = async (row) => {
    if (!row?.user?._id || !row?.date) return;

    // ✅ أهم تعديل: استخدم timezone من الباك فقط
    const tz =
      row.firstCheckInTimezone ||
      row.lastCheckOutTimezone ||
      'UTC';

    const dateStr = toDateInputValue(row.date, tz);

    setSelectedDay(row);
    setDayDetails(null);
    setDetailsLoading(true);

    try {
      const res = await getAttendanceDayDetails(row.user._id, dateStr);
      setDayDetails(res.data);
    } catch (err) {
      console.error('openDetails:', err);
      setDayDetails({ records: [], transits: [] });
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeModal = () => {
    setSelectedDay(null);
    setDayDetails(null);
  };

//for keyboard ESC
useRegisterOverlay(!!selectedDay, closeModal);

  return (
    <div className="att-page" dir={isRTL ? 'rtl' : 'ltr'}>

      {/* Header */}
      <div className="att-page-header">
        <h2 className="att-page-title">
          <i className="fas fa-clipboard-check" />
          {t('employeeAttendance')}
        </h2>

        <div className="att-page-header-right">
          {/* <span className="att-total-badge">
            {t('total')}: {total}
          </span> */}

          <button
            className="att-btn-policy"
            onClick={() => navigate('/admin/attendance-policies')}
          >
            <i className="fas fa-sliders-h" />
            {t('attendancePolicy.manage')}
          </button>

          <button
  className="att-btn-policy"
  onClick={() => navigate('/admin/attendance-repair')}
>
  <i className="fas fa-tools" />
  {t('attendanceRepair.title')}
</button>
        </div>
      </div>

      {/* Filters */}
      <EmployeeAttendanceFilters
        filters={filters}
        onChange={handleFiltersChange}
      />

      {/* Table */}
      <EmployeeAttendanceSummaryTable
        rows={rows}
        loading={loading}
        onOpenDetails={openDetails}
      />

      {/* Pagination */}
      {pages > 1 && (
        <div className="att-pagination">
          <button
            className="att-pagination-btn"
            disabled={page <= 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
          >
            <i className={`fas fa-chevron-${isRTL ? 'right' : 'left'}`} />
            {t('previous')}
          </button>

          <span className="att-pagination-info">{page} / {pages}</span>

          <button
            className="att-pagination-btn"
            disabled={page >= pages}
            onClick={() => setPage(p => Math.min(pages, p + 1))}
          >
            {t('next')}
            <i className={`fas fa-chevron-${isRTL ? 'left' : 'right'}`} />
          </button>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="att-error">
          <i className="fas fa-exclamation-triangle" />
          {error}
        </div>
      )}

      {/* 🔥 Modal */}
      {selectedDay && (
        <EmployeeAttendanceDetailsModal
          show
          loading={detailsLoading}
          dayDetails={dayDetails}
          user={selectedDay.user}

          // ✅ نفس الفكرة هنا
          date={toDateInputValue(
            selectedDay.date,
            selectedDay.firstCheckInTimezone ||
            selectedDay.lastCheckOutTimezone ||
            'UTC'
          )}

          isAdmin
          onClose={closeModal}

          onSaved={async () => {
            fetchSummary();

            if (selectedDay) {
              setDetailsLoading(true);

              try {
                const tz =
                  selectedDay.firstCheckInTimezone ||
                  selectedDay.lastCheckOutTimezone ||
                  'UTC';

                const dateStr = toDateInputValue(selectedDay.date, tz);

                const res = await getAttendanceDayDetails(
                  selectedDay.user._id,
                  dateStr,
                  true
                );

                setDayDetails(res.data);

              } catch (err) {
                console.error('onSaved re-fetch:', err);
              } finally {
                setDetailsLoading(false);
              }
            }
          }}
        />
      )}
    </div>
  );
};

export default EmployeeAttendancePage;
