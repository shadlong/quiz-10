import React, { useMemo } from "react";
import { Button, Space, Popconfirm } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";

import type { Student } from "./useStudents";
import type { SorterInfo } from "../types";

export function useTableConfig(
  sorterInfo: SorterInfo,
  handleDelete: (id: string | number) => void,
  openEditModal: (student: Student) => void
) {
  const columns: ColumnsType<Student> = useMemo(
    () => [
      {
        title: "Name",
        dataIndex: "name",
        key: "name",
        sorter: (a: Student, b: Student) => a.name.localeCompare(b.name),
        sortOrder: sorterInfo.columnKey === "name" ? sorterInfo.order : undefined,
        render: (text: string) => React.createElement("strong", null, text),
        width: 240,
      },
      {
        title: "Class",
        dataIndex: "class",
        key: "class",
        sorter: (a: Student, b: Student) => a.class.localeCompare(b.class),
        sortOrder: sorterInfo.columnKey === "class" ? sorterInfo.order : undefined,
        width: 120,
      },
      {
        title: "Major",
        dataIndex: "major",
        key: "major",
        width: 180,
      },
      {
        title: "Age",
        dataIndex: "age",
        key: "age",
        width: 80,
        render: (a?: number) => (a ?? "-"),
      },
      {
        title: "Actions",
        key: "actions",
        width: 160,
        render: (_: any, record: Student) => React.createElement(
          Space,
          null,
          React.createElement(
            Button,
            { icon: React.createElement(EditOutlined), onClick: () => openEditModal(record), size: "small" },
            "Edit"
          ),
          React.createElement(
            Popconfirm,
            { title: `Delete ${record.name}?`, onConfirm: () => handleDelete(record.id), okText: "Yes", cancelText: "No" },
            React.createElement(
              Button,
              { danger: true, icon: React.createElement(DeleteOutlined), size: "small" },
              "Delete"
            )
          )
        ),
      },
    ],
    [sorterInfo, handleDelete, openEditModal]
  );

  return { columns };
}
