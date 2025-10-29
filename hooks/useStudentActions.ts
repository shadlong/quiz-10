import { useState } from "react";
import { notification } from "antd";
import type { Student } from "./useStudents";

const API_BASE = "https://course.summitglobal.id/students";

export function useStudentActions(students: Student[], setStudents: React.Dispatch<React.SetStateAction<Student[]>>) {
  const [crudLoading, setCrudLoading] = useState(false);

  const handleEdit = async (editingStudent: Student, values: Partial<Student>) => {
    const payload = { ...editingStudent, ...values };
    setCrudLoading(true);
    try {
      const res = await fetch(`${API_BASE}/${editingStudent.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const updated = await res.json();
      setStudents((prev) =>
        prev.map((s) => (s.id === editingStudent.id ? { ...s, ...updated } : s))
      );
      notification.success({
        message: "Student updated",
        description: `${updated.name ?? payload.name} was updated successfully.`,
      });
    } catch (err: any) {
      // Optimistic update on failure
      setStudents((prev) =>
        prev.map((s) => (s.id === editingStudent.id ? { ...s, ...payload } : s))
      );
      notification.success({
        message: "Student updated (local)",
        description: "Student data updated locally. Server update failed or not supported.",
      });
    } finally {
      setCrudLoading(false);
    }
  };

  const handleDelete = async (id: string | number) => {
    setCrudLoading(true);
    const prev = students;
    setStudents((s) => s.filter((x) => x.id !== id));
    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
      if (!res.ok && res.status !== 204) throw new Error(`HTTP ${res.status}`);
      notification.success({
        message: "Student deleted",
        description: `Student was removed successfully.`,
      });
    } catch (err: any) {
      setStudents(prev);
      notification.error({
        message: "Delete failed",
        description: err.message || "Could not delete student.",
      });
    } finally {
      setCrudLoading(false);
    }
  };

  const handleAdd = () => {
    const newStudent: Student = {
      id: `local-${Date.now()}`,
      name: "New Student",
      class: "X",
      major: "Undeclared",
      age: undefined,
    };
    setStudents((s) => [newStudent, ...s]);
    notification.success({
      message: "New student added (local)",
      description: "Fill details to edit.",
    });
    return newStudent;
  };

  return { crudLoading, handleEdit, handleDelete, handleAdd };
}
