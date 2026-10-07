

/**
 * =========================================================
 * useLeaveProfileSnapshot
 * =========================================================
 *
 * 🔹 Purpose:
 * This hook acts as a central data aggregator for the
 * Employee Leave Profile page.
 *
 * It combines multiple data sources into one unified object:
 * - Leave Summary (annual / sick balances)
 * - Leave Requests (paginated)
 * - Absence Data (monthly / yearly)
 *
 * ---------------------------------------------------------
 * 🔹 Why this hook exists:
 * Instead of calling multiple hooks inside the UI component,
 * this hook centralizes all data logic in one place.
 *
 * This helps with:
 * - Cleaner components
 * - Easier maintenance
 * - Better separation of concerns
 *
 * ---------------------------------------------------------
 * 🔹 When to use:
 * Use this hook when you need ALL leave-related data together
 * (e.g., in a profile page with tabs).
 *
 * If each section is independent, you may skip this hook
 * and use individual hooks directly.
 * 
 * 
 * //used in EmployeeLeaveProfile.jsx //
 * =========================================================
 */

import useLeaves from './useLeaves'; // Handles leave requests (list + pagination)
import useLeaveMeta from './useLeaveMeta'; // Handles leave summary & leave year
import useAbsenceSnapshot from './useAbsenceSnapshot'; // Handles absence data

export default function useLeaveProfileSnapshot({
  userId,
  year,
  month,
  status,
  isAdmin,
  activeTab
}) {

  /**
   * =========================================================
   * Tab State Helpers
   * =========================================================
   * These flags determine which tab is currently active.
   * Used to control:
   * - Loading state
   * - Error state
   */
  const isSummary = activeTab === 'summary';
  const isRequests = activeTab === 'requests';
  const isAbsence = activeTab === 'absence';


  /**
   * =========================================================
   * Leave Requests Hook
   * =========================================================
   * Fetches:
   * - Leave requests list
   * - Pagination (page, pages)
   *
   * mode:
   * - 'admin' → full access
   * - 'employee' → limited access
   */
  const leaves = useLeaves({
    mode: isAdmin ? 'admin' : 'employee',
    userId,
     year,
    status
  });


  /**
   * =========================================================
   * Leave Meta Hook
   * =========================================================
   * Fetches:
   * - Leave summary (annual / sick balances)
   * - Leave year info
   */
  const meta = useLeaveMeta({ userId, year });


  /**
   * =========================================================
   * Absence Snapshot Hook
   * =========================================================
   * Fetches:
   * - Monthly absence
   * - Yearly absence
   *
   * enabled: true → preload data immediately
   * (can be optimized later for lazy loading)
   */
  const absence = useAbsenceSnapshot({
    userId,
    year,
    month,
    enabled: true
  });


  /**
   * =========================================================
   * Returned Data Contract
   * =========================================================
   * This is the unified structure consumed by the UI.
   */
  return {

    /**
     * -------------------------------------------------------
     * Loading State (based on active tab)
     * -------------------------------------------------------
     * Only the active tab controls loading to avoid
     * unnecessary spinners from other data sources.
     */
    loading:
      (isSummary && meta.loading) ||
      (isRequests && leaves.loading) ||
      (isAbsence && absence.loading),

    /**
     * -------------------------------------------------------
     * Error State (based on active tab)
     * -------------------------------------------------------
     */
    error:
      (isSummary && meta.error) ||
      (isRequests && leaves.error) ||
      (isAbsence && absence.error),


    /**
     * -------------------------------------------------------
     * Summary Data
     * -------------------------------------------------------
     */
    summary: meta.summary,
    leaveYear: meta.leaveYear,


    /**
     * -------------------------------------------------------
     * Leave Requests Data
     * -------------------------------------------------------
     */
    leaves: leaves.leaves,
    page: leaves.page,
    pages: leaves.pages,
    setPage: leaves.setPage,


    /**
     * -------------------------------------------------------
     * Absence Data
     * -------------------------------------------------------
     * Assumes backend already returns clean absence-only data.
     */
    absenceMonth: absence.monthly,
    absenceYear: absence.yearly,

adjustmentHistory: meta.adjustmentHistory || [],
  historyPage:       meta.historyPage,   
  historyPages:      meta.historyPages,  
  historyTotal:      meta.historyTotal,  
  setHistoryPage:    meta.setHistoryPage,
    /**
     * -------------------------------------------------------
     * Refresh Function
     * -------------------------------------------------------
     * Currently refreshes only leave requests.
     * Can be extended to refresh other data sources if needed.
     */
    refresh: () => {
      leaves.refresh();
       meta.refresh();
    }
  };
}