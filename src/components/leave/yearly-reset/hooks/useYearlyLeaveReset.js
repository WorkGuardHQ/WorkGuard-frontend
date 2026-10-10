//src/components/leave/yearly-reset/hooks/useYearlyLeaveReset.js
import { useState, useRef  } from "react";
import {
  previewYearlyLeaveResetUnified,
  runYearlyLeaveResetUnified
} from "../../../../services/Leave-services/leave.api";

export default function useYearlyLeaveReset() {
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [stats, setStats] = useState(null);
  const [yearResetStatus, setYearResetStatus] = useState(null);

const reqRef = useRef(0);

 const fetchPreview = async (params) => {
    const id = ++reqRef.current;

  setLoading(true);
  try {
    const res = await previewYearlyLeaveResetUnified({
      year: params.year,
      types: params.types,
      page: params.page,
      limit: params.limit,
      search: params.search || "",
      status: params.status || "",
      branchId: params.branchId || ""
    });
 if (id !== reqRef.current) return null; 
    setPreview(res.data.data || []);
    setPagination(res.data.pagination || null);
    setStats(res.data.stats || null);
    setYearResetStatus(res.data.yearResetStatus || null);

    return res.data;
  } finally {
       if (id === reqRef.current) setLoading(false);

  }
};


const runReset = async ({ year, types, force = false }) => {
  setLoading(true);
  try {
    const res = await runYearlyLeaveResetUnified({
      year,
      types,
      force
    });
    return res.data;
  } finally {
    setLoading(false);
  }
};

const clearPreview = () => {
    reqRef.current++;  
    setLoading(false);
  setPreview([]);
  setStats(null);
  setPagination(null);
   setYearResetStatus(null);
};

  return {
    loading,
    preview,
    pagination,
    stats,
    yearResetStatus,
    fetchPreview,
    runReset,
    clearPreview
  };
}
