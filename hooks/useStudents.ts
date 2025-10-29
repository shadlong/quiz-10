import { useState, useCallback } from "react";
import { notification } from "antd";

const API_BASE = "https://course.summitglobal.id/students";

export interface Student {
  id: string | number;
  name: string;
  class: string;
  major: string;
  age?: number;
  [key: string]: any;
}

export function useStudents() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const res = await fetch(API_BASE);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setStudents(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setFetchError(err.message);
      notification.error({
        message: "Error fetching students",
        description: err.message || "Failed to fetch students.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  return { students, setStudents, loading, fetchError, fetchStudents };
}
