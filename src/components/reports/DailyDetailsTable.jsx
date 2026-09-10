
// // src/pages/Reports/components/DailyDetailsTable.jsx
// import { useTranslation } from 'react-i18next';
// import {
//   formatDisplayTime,
// } from '../../helpers/timezone';

// import '../../style/Reports.css';

// const fmtTime = (ts, timezone) =>
//   formatDisplayTime(ts, timezone);

// function fmtMin(m) {
//   if (!m) return '—';
//   return `${Math.floor(m / 60)}h ${m % 60}m`;
// }

// const ROW_CLASS = {
//   WORKING_DAY:          'day-row-working',
//   ABSENT_NO_PERMISSION: 'day-row-absent',
//   LEAVE_PAID:           'day-row-paid-leave',
//   LEAVE_UNPAID:         'day-row-unpaid',
//   NON_WORKING_DAY:      'day-row-off',
//   NO_DATA:              'day-row-no-data',
// };

// export default function DailyDetailsTable({
//   days = [],
//   timezone = 'UTC',
// }) {
//   const { t } = useTranslation('companyReport');

//   if (!days.length) return (
//     <div className="report-empty">
//       <i className="fa-solid fa-calendar-days" />
//       <p>{t('empty.noData')}</p>
//     </div>
//   );

//   const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));

//   return (
//     <div className="report-table-wrap">
//       <table className="report-table">
//         <thead>
//           <tr>
//             <th>{t('table.date')}</th>
//             <th>{t('table.day')}</th>
//             <th>{t('table.status')}</th>
//             <th>{t('table.checkIn')}</th>
//             <th>{t('table.checkOut')}</th>
//          <th>Deductions</th>
// <th>Break Time</th>

//             <th>OT In</th>
//             <th>OT Out</th>
//             <th>{t('table.mode')}</th>
//             <th>{t('table.notes')}</th>
//           </tr>
//         </thead>
//         <tbody>
//           {sorted.map(d => {
//             const rowCls = ROW_CLASS[d.decisionType] || '';
//             const statusLabel = t(`dayStatus.${d.decisionType}`, { defaultValue: d.dayStatus || d.decisionType });


//             const deductionsStr = [
//   d.totalLateMinutes > 0 &&
//     `Late: ${fmtMin(d.totalLateMinutes)}`,

//   d.totalEarlyLeaveMinutes > 0 &&
//     `Early: ${fmtMin(d.totalEarlyLeaveMinutes)}`,

//   d.totalTransitDeductionMinutes > 0 &&
//     `Transit: ${fmtMin(d.totalTransitDeductionMinutes)}`,

//   d.totalGapDeductionMinutes > 0 &&
//     `Break Ded.: ${fmtMin(d.totalGapDeductionMinutes)}`,
// ]
// .filter(Boolean)
// .join('\n');

//          const adminNotes = Array.isArray(d.adminNotes)
//   ? d.adminNotes
//   : d.adminNotes
//     ? [String(d.adminNotes)]
//     : [];


//    const attendanceRecordNotes =
//   (d.attendanceRecords || [])
//     .flatMap(record => [
//       ...(record.notes || []),
//       ...(record.adminNotes || []),
//     ])
//     .filter(Boolean); 

// const notesStr = [
//   ...attendanceRecordNotes,

//   ...adminNotes,

//   d.adminOverride
//     ? `Override: ${d.adminOverride.decision}`
//     : null,

//   ...(d.transits || []).map(tr =>
//     tr.deductionMinutes
//       ? `Transit ${tr.fromBranchName || ''} → ${tr.toBranchName || ''} (${tr.deductionMinutes}m)`
//       : null
//   ),

//  (d.branchesVisited || []).length
//   ? `Branches: ${(d.branchesVisited || [])
//       .map(b => b.name)
//       .join(', ')}`
//   : null,

// ].filter(Boolean).join(' | ') || '—';

//             return (
//               <tr key={d.date} className={rowCls}>
//                 <td className="ddt-td-date">{d.date}</td>
//                 <td className="ddt-td-weekday">{(d.weekday || '').slice(0, 3)}</td>
//                 <td>
//                   <span className="ddt-status-badge">
//                     {statusLabel}
//                   </span>
//                 </td>
//                 <td>{d.hasCheckIn ? fmtTime(
//   d.firstCheckInTime,
//   d.firstCheckInTimezone || d.shiftTimezone || timezone
// ) : '—'}</td>
//                 <td>{d.hasCheckOut ? fmtTime(
//   d.lastCheckOutTime,
//   d.lastCheckOutTimezone || d.shiftTimezone || timezone
// ) : '—'}</td>
//                 {/* <td>
//                   <span style={{ color: d.totalLateMinutes ? '#fd7e14' : 'inherit', fontWeight: d.totalLateMinutes ? 600 : 400 }}>
//                     {fmtMin(d.totalLateMinutes)}
//                   </span>
//                 </td>
//                 <td>{fmtMin(d.totalEarlyLeaveMinutes)}</td>
//                 <td>
//                   <span style={{ color: d.totalTransitDeductionMinutes ? '#dc3545' : 'inherit' }}>
//                     {fmtMin(d.totalTransitDeductionMinutes)}
//                   </span>
//                 </td>
//                 <td>
//   <span style={{
//     color: d.totalGapMinutes ? '#0d6efd' : 'inherit',
//     fontWeight: d.totalGapMinutes ? 600 : 400,
//   }}>
//     {fmtMin(d.totalGapMinutes)}
//   </span>
// </td>

// <td>
//   <span style={{
//     color: d.totalGapDeductionMinutes ? '#dc3545' : 'inherit',
//     fontWeight: d.totalGapDeductionMinutes ? 600 : 400,
//   }}>
//     {fmtMin(d.totalGapDeductionMinutes)}
//   </span>
// </td> */}
// <td className={`ddt-td-deductions ${deductionsStr ? 'ddt-td-deductions--active' : ''}`}>
//   {deductionsStr || '—'}
// </td>

// <td>
//   <span className={d.totalGapMinutes ? 'ddt-gap-active' : 'ddt-gap-empty'}>
//     {fmtMin(d.totalGapMinutes)}
//   </span>
// </td>

//                 <td className={d.earlyArrivalMinutes ? 'ddt-early-arrival' : 'ddt-val-muted'}>
//                   {fmtMin(d.earlyArrivalMinutes)}
//                 </td>
//                 <td className={d.lateDepartureMinutes ? 'ddt-late-departure' : 'ddt-val-muted'}>
//                   {fmtMin(d.lateDepartureMinutes)}
//                 </td>
//                 <td>
//                   <span className={`ddt-work-mode ${d.workMode === 'REMOTE' ? 'ddt-work-mode--remote' : 'ddt-work-mode--onsite'}`}>
//                     {d.workMode === 'REMOTE' ? 'Remote' : 'Onsite'}
//                   </span>
//                 </td>
//                 <td className="text-start ddt-td-notes">
//                   {notesStr}
//                 </td>
//               </tr>
//             );
//           })}
//         </tbody>
//       </table>

//       {/* Legend */}
//       <div className="d-flex flex-wrap gap-3 p-2 mt-2 ddt-legend">
//         {[
//           ['day-row-working',    t('dayStatus.WORKING_DAY')],
//           ['day-row-absent',     t('dayStatus.ABSENT_NO_PERMISSION')],
//           ['day-row-paid-leave', t('dayStatus.LEAVE_PAID')],
//           ['day-row-unpaid',     t('dayStatus.LEAVE_UNPAID')],
//           ['day-row-off',        t('dayStatus.NON_WORKING_DAY')],
//         ].map(([cls, lbl]) => (
//           <div key={cls} className="d-flex align-items-center gap-1">
//             <span className={`${cls} ddt-legend-swatch`} />
//             {lbl}
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }


// src/pages/Reports/components/DailyDetailsTable.jsx

import { useTranslation } from 'react-i18next';
import {
  formatDisplayTime,
} from '../../helpers/timezone';

import '../../style/Reports.css';

/* ============================================================
   HELPERS
============================================================ */

const fmtTime = (ts, timezone) =>
  ts
    ? formatDisplayTime(ts, timezone)
    : '—';

function fmtMin(m) {
  if (!m) return '—';

  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

function asArray(value) {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }

  if (value == null || value === '') {
    return [];
  }

  return [String(value)];
}

function recordTimezone(record, day, fallbackTimezone) {
  return (
    record?.branchTimezone ||
    day?.shiftTimezone ||
    fallbackTimezone ||
    'UTC'
  );
}

/* ============================================================
   ROW COLORS
============================================================ */

const ROW_CLASS = {
  WORKING_DAY:          'day-row-working',
  ABSENT_NO_PERMISSION: 'day-row-absent',
  LEAVE_PAID:           'day-row-paid-leave',
  LEAVE_UNPAID:         'day-row-unpaid',
  NON_WORKING_DAY:      'day-row-off',
  NO_DATA:              'day-row-no-data',
};

/* ============================================================
   ATTENDANCE RECORD CARD
   نفس الـ record بيتعرض بتفاصيله الخاصة
============================================================ */

function AttendanceRecordCard({
  record,
  day,
  timezone,
  type,
}) {
  const tz = recordTimezone(
    record,
    day,
    timezone
  );

  const isCheckIn = type === 'checkIn';

  const time = isCheckIn
    ? record.checkInTime
    : record.checkOutTime;

  const branchName =
    record.branchName || null;

  const hasOverride =
    !!record.adminOverride;

  return (
    <div
      className={
        `ddt-record-item ${
          record.invalidated
            ? 'ddt-record-item--invalidated'
            : ''
        }`
      }
    >
      {/* Time */}
      <div
        className={
          `ddt-record-time ${
            !time
              ? 'ddt-record-time--missing'
              : ''
          }`
        }
      >
        {time
          ? fmtTime(time, tz)
          : isCheckIn
            ? 'No Check-in'
            : 'No Check-out'
        }
      </div>

      {/* Branch + timezone + state */}
      <div className="ddt-record-meta">

        {branchName && (
          <span className="ddt-record-branch">
            <i className="fas fa-building me-1" />
            {branchName}
          </span>
        )}

        <span className="ddt-record-tz">
          {tz}
        </span>

        {record.invalidated && (
          <span className="ddt-record-invalid">
            <i className="fas fa-ban me-1" />
            Invalidated
          </span>
        )}

        {hasOverride && (
          <span className="ddt-record-override">
            <i className="fas fa-user-shield me-1" />
            Override
          </span>
        )}

      </div>

      {/* Invalidated reason */}
      {record.invalidated &&
        record.invalidatedReason && (
          <div className="ddt-record-invalid-reason">
            {record.invalidatedReason}
          </div>
        )}
    </div>
  );
}

/* ============================================================
   MAIN
============================================================ */

export default function DailyDetailsTable({
  days = [],
  timezone = 'UTC',
}) {
  const { t } =
    useTranslation('companyReport');

  if (!days.length) {
    return (
      <div className="report-empty">
        <i className="fa-solid fa-calendar-days" />
        <p>
          {t('empty.noData')}
        </p>
      </div>
    );
  }

  const sorted = [...days].sort(
    (a, b) =>
      String(a.date).localeCompare(
        String(b.date)
      )
  );

  return (
    <div className="report-table-wrap">

      <table className="report-table">

        {/* ====================================================
            HEADER
        ==================================================== */}

        <thead>
          <tr>
            <th>
              {t('table.date')}
            </th>

            <th>
              {t('table.day')}
            </th>

            <th>
              {t('table.status')}
            </th>

            <th>
              {t('table.checkIn')}
            </th>

            <th>
              {t('table.checkOut')}
            </th>

            <th>
              Deductions
            </th>

            <th>
              Break Time
            </th>

            <th>
              OT In
            </th>

            <th>
              OT Out
            </th>

            <th>
              {t('table.mode')}
            </th>

            <th>
              {t('table.notes')}
            </th>
          </tr>
        </thead>

        {/* ====================================================
            BODY
        ==================================================== */}

        <tbody>

          {sorted.map(day => {

            const rowCls =
              ROW_CLASS[
                day.decisionType
              ] || '';

            const statusLabel =
              t(
                `dayStatus.${day.decisionType}`,
                {
                  defaultValue:
                    day.dayStatus ||
                    day.decisionType,
                }
              );

            /* ------------------------------------------------
               ATTENDANCE RECORDS
            ------------------------------------------------ */

            const records =
              Array.isArray(
                day.attendanceRecords
              )
                ? day.attendanceRecords
                : [];

            /* ------------------------------------------------
               DEDUCTIONS
            ------------------------------------------------ */

           const transitDeductionLines =
  (day.transits || [])
    .filter(
      transit =>
        Number(transit?.deductionMinutes || 0) > 0
    )
    .map(transit => {
      const from =
        transit.fromBranchName || 'Unknown';

      const to =
        transit.toBranchName || 'Unknown';

      const actualMinutes =
        Number(transit.gapMinutes || 0);

      const allowedMinutes =
        Number(transit.threshold || 0);

      const deductionMinutes =
        Number(transit.deductionMinutes || 0);

      return (
        `↳ ${from} → ${to}: ` +
        `${fmtMin(deductionMinutes)} deducted` +
        ` (Actual ${fmtMin(actualMinutes)}, ` +
        `Allowed ${fmtMin(allowedMinutes)})`
      );
    });

const deductionsStr = [
  day.totalLateMinutes > 0 &&
    `Late: ${fmtMin(day.totalLateMinutes)}`,

  day.totalEarlyLeaveMinutes > 0 &&
    `Early: ${fmtMin(day.totalEarlyLeaveMinutes)}`,

  ...(transitDeductionLines.length
    ? [
        `Transit: ${fmtMin(
          day.totalTransitDeductionMinutes
        )}`,
        ...transitDeductionLines,
      ]
    : []),

  day.totalGapDeductionMinutes > 0 &&
    `Break Ded.: ${fmtMin(
      day.totalGapDeductionMinutes
    )}`,
]
  .filter(Boolean)
  .join('\n');

            /* ------------------------------------------------
               DAY LEVEL NOTES
            ------------------------------------------------ */

            const adminNotes =
              Array.isArray(day.adminNotes)
                ? day.adminNotes
                : day.adminNotes
                  ? [String(day.adminNotes)]
                  : [];

            /* ------------------------------------------------
               RECORD LEVEL NOTES
               بدون تكرار، لكن كل الـ records محسوبة
            ------------------------------------------------ */

            const attendanceRecordNotes =
              records.flatMap(record => [
                ...asArray(record.notes),
                ...asArray(record.adminNotes),
              ]);

            /* ------------------------------------------------
               BRANCHES VISITED
            ------------------------------------------------ */

            // const branchesVisited =
            //   Array.isArray(
            //     day.branchesVisited
            //   )
            //     ? day.branchesVisited
            //         .map(
            //           branch =>
            //             branch?.name
            //         )
            //         .filter(Boolean)
            //     : [];

            /* ------------------------------------------------
               TRANSIT NOTES
            ------------------------------------------------ */

            // const transitNotes =
            //   (day.transits || [])
            //     .map(transit => {

            //       if (
            //         !transit?.deductionMinutes
            //       ) {
            //         return null;
            //       }

            //       return (
            //         `Transit ${
            //           transit.fromBranchName ||
            //           ''
            //         } → ${
            //           transit.toBranchName ||
            //           ''
            //         } (${
            //           transit.deductionMinutes
            //         }m)`
            //       );
            //     })
            //     .filter(Boolean);

            /* ------------------------------------------------
               OVERRIDE
            ------------------------------------------------ */

            const overrideNote =
              day.adminOverride
                ? `Override: ${day.adminOverride.decision}`
                : null;

            /* ------------------------------------------------
               FINAL NOTES
            ------------------------------------------------ */

            const notesStr = [
              ...attendanceRecordNotes,
              ...adminNotes,
              overrideNote,
              // ...transitNotes,

              // branchesVisited.length
              //   ? `Branches: ${branchesVisited.join(
              //       ', '
              //     )}`
              //   : null,
            ]
              .filter(Boolean)
              .join(' | ');

            return (
              <tr
                key={day.date}
                className={rowCls}
              >

                {/* ==================================================
                    DATE
                ================================================== */}

                <td className="ddt-td-date">
                  {day.date}
                </td>

                {/* ==================================================
                    WEEKDAY
                ================================================== */}

                <td className="ddt-td-weekday">
                  {(day.weekday || '')
                    .slice(0, 3)}
                </td>

                {/* ==================================================
                    STATUS
                ================================================== */}

                <td>
                  <span className="ddt-status-badge">
                    {statusLabel}
                  </span>
                </td>

                {/* ==================================================
                    CHECK IN
                    كل records مش أول واحد بس
                ================================================== */}

                <td className="ddt-td-records">

                  {records.length > 0 ? (

                    <div className="ddt-records-stack">

                      {records.map(
                        (record, index) => (
                          <AttendanceRecordCard
                            key={
                              record.id ||
                              record._id ||
                              `checkin-${index}`
                            }
                            record={record}
                            day={day}
                            timezone={timezone}
                            type="checkIn"
                          />
                        )
                      )}

                    </div>

                  ) : (

                    <span className="ddt-val-muted">
                      —
                    </span>

                  )}

                </td>

                {/* ==================================================
                    CHECK OUT
                    كل records مش آخر واحد بس
                ================================================== */}

                <td className="ddt-td-records">

                  {records.length > 0 ? (

                    <div className="ddt-records-stack">

                      {records.map(
                        (record, index) => (
                          <AttendanceRecordCard
                            key={
                              record.id ||
                              record._id ||
                              `checkout-${index}`
                            }
                            record={record}
                            day={day}
                            timezone={timezone}
                            type="checkOut"
                          />
                        )
                      )}

                    </div>

                  ) : (

                    <span className="ddt-val-muted">
                      —
                    </span>

                  )}

                </td>

                {/* ==================================================
                    DEDUCTIONS
                ================================================== */}

               <td
  className={
    `ddt-td-deductions ${
      deductionsStr
        ? 'ddt-td-deductions--active'
        : ''
    }`
  }
>
  {deductionsStr
    ? deductionsStr.split('\n').map((line, index) => (
        <div key={index}>
          {line}
        </div>
      ))
    : '—'}
</td>

                {/* ==================================================
                    BREAK
                ================================================== */}

                <td>
                  <span
                    className={
                      day.totalGapMinutes
                        ? 'ddt-gap-active'
                        : 'ddt-gap-empty'
                    }
                  >
                    {fmtMin(
                      day.totalGapMinutes
                    )}
                  </span>
                </td>

                {/* ==================================================
                    OT BEFORE SHIFT
                ================================================== */}

                <td
                  className={
                    day.earlyArrivalMinutes
                      ? 'ddt-early-arrival'
                      : 'ddt-val-muted'
                  }
                >
                  {fmtMin(
                    day.earlyArrivalMinutes
                  )}
                </td>

                {/* ==================================================
                    OT AFTER SHIFT
                ================================================== */}

                <td
                  className={
                    day.lateDepartureMinutes
                      ? 'ddt-late-departure'
                      : 'ddt-val-muted'
                  }
                >
                  {fmtMin(
                    day.lateDepartureMinutes
                  )}
                </td>

                {/* ==================================================
                    WORK MODE
                ================================================== */}

                <td>
                  <span
                    className={
                      `ddt-work-mode ${
                        day.workMode ===
                        'REMOTE'
                          ? 'ddt-work-mode--remote'
                          : 'ddt-work-mode--onsite'
                      }`
                    }
                  >
                    {day.workMode === 'REMOTE'
                      ? 'Remote'
                      : 'Onsite'}
                  </span>
                </td>

                {/* ==================================================
                    NOTES
                ================================================== */}

                <td
                  className="text-start ddt-td-notes"
                >
                  {notesStr || '—'}
                </td>

              </tr>
            );
          })}

        </tbody>
      </table>

      {/* ==========================================================
          LEGEND
      ========================================================== */}

      <div className="d-flex flex-wrap gap-3 p-2 mt-2 ddt-legend">

        {[
          [
            'day-row-working',
            t(
              'dayStatus.WORKING_DAY'
            ),
          ],

          [
            'day-row-absent',
            t(
              'dayStatus.ABSENT_NO_PERMISSION'
            ),
          ],

          [
            'day-row-paid-leave',
            t(
              'dayStatus.LEAVE_PAID'
            ),
          ],

          [
            'day-row-unpaid',
            t(
              'dayStatus.LEAVE_UNPAID'
            ),
          ],

          [
            'day-row-off',
            t(
              'dayStatus.NON_WORKING_DAY'
            ),
          ],

          [
            'day-row-no-data',
            t(
              'dayStatus.NO_DATA',
              {
                defaultValue:
                  'No Data',
              }
            ),
          ],
        ].map(
          ([cls, lbl]) => (
            <div
              key={cls}
              className="d-flex align-items-center gap-1"
            >
              <span
                className={
                  `${cls} ddt-legend-swatch`
                }
              />

              {lbl}
            </div>
          )
        )}

      </div>

    </div>
  );
}