"use client";

// Student Management Page
import React, { useEffect, useMemo, useState } from "react";
import {
  Layout,
  Input,
  Table,
  Button,
  Modal,
  Form,
  InputNumber,
  Select,
  Spin,
  notification,
  Typography,
  Row,
  Col,
  Space,
  Pagination,
} from "antd";
import { PlusOutlined, SearchOutlined } from "@ant-design/icons";
import type { TableProps } from "antd/es/table";

import { useStudents, type Student } from "../hooks/useStudents";
import { useStudentActions } from "../hooks/useStudentActions";
import { useTableConfig } from "../hooks/useTableConfig";
import type { SorterInfo } from "../types";

const { Content, Header } = Layout;
const { Title } = Typography;

export default function StudentManagementPage() {
  const { students, setStudents, loading, fetchError, fetchStudents } = useStudents();
  const { crudLoading, handleEdit, handleDelete, handleAdd } = useStudentActions(students, setStudents);

  const [searchText, setSearchText] = useState("");
  const [sorterInfo, setSorterInfo] = useState<SorterInfo>({});
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const [form] = Form.useForm();

  useEffect(() => {
    fetchStudents();
  }, []);

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) => {
      const name = (s.name || "").toLowerCase();
      const major = (s.major || "").toLowerCase();
      return name.includes(q) || major.includes(q);
    });
  }, [students, searchText]);

  const handleChange: TableProps<Student>["onChange"] = (_, __, sorter) => {
    setSorterInfo(sorter as typeof sorterInfo);
  };

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  const { columns } = useTableConfig(sorterInfo, handleDelete, openEditModal);

  function openEditModal(student: Student) {
    setEditingStudent(student);
    form.setFieldsValue({
      name: student.name ?? "",
      class: student.class ?? "",
      major: student.major ?? "",
      age: student.age ?? null,
    });
    setEditModalVisible(true);
  }

  const handleEditSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (!editingStudent) return;
      await handleEdit(editingStudent, values);
      setEditModalVisible(false);
      setEditingStudent(null);
    } catch {
      // validation error, do nothing
    }
  };



  const onPageChange = (page: number, size: number) => {
    setCurrentPage(page);
    setPageSize(size);
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Header
        style={{
          background: "#fff",
          padding: "16px 24px",
          borderBottom: "1px solid #f0f0f0",
        }}
      >
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={4} style={{ margin: 0 }}>
              Student Management
            </Title>
          </Col>
          <Col>
            <Space>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => {
                  const newStudent = handleAdd();
                  openEditModal(newStudent);
                }}
              >
                Add Student
              </Button>
              <Button onClick={fetchStudents}>Refresh</Button>
            </Space>
          </Col>
        </Row>
      </Header>

      <Content style={{ margin: "24px" }}>
        <Spin
          spinning={loading || crudLoading}
          tip={loading ? "Loading students..." : "Processing..."}
        >
          <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
            <Col xs={24} sm={16}>
              <Input
                placeholder="Search by name or major..."
                value={searchText}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setSearchText(e.target.value);
                  setCurrentPage(1);
                }}
                prefix={<SearchOutlined />}
                allowClear
              />
            </Col>
            <Col xs={24} sm={8} style={{ textAlign: "right" }}>
              <span style={{ color: "rgba(0,0,0,0.45)" }}>
                Showing {filtered.length} result{filtered.length !== 1 ? "s" : ""}
              </span>
            </Col>
          </Row>

          <Table<Student>
            dataSource={paginated}
            columns={columns}
            rowKey={(record) => String(record.id)}
            pagination={false}
            onChange={handleChange}
            bordered
            size="middle"
            locale={{
              emptyText: fetchError ? (
                <div>
                  <div style={{ marginBottom: 8 }}>Failed to load students.</div>
                  <Button onClick={fetchStudents}>Retry</Button>
                </div>
              ) : (
                "No students found"
              ),
            }}
            style={{ background: "#fff" }}
          />

          <Row justify="end" style={{ marginTop: 16 }}>
            <Col>
              <Pagination
                current={currentPage}
                pageSize={pageSize}
                total={filtered.length}
                showSizeChanger
                pageSizeOptions={["5", "8", "12", "20"]}
                onChange={onPageChange}
                onShowSizeChange={onPageChange}
                showTotal={(total: number, range: [number, number]) =>
                  `${range[0]}-${range[1]} of ${total}`
                }
              />
            </Col>
          </Row>
        </Spin>

        <Modal
          title={
            editingStudent
              ? `Edit ${editingStudent.name || "Student"}`
              : "Edit Student"
          }
          open={editModalVisible}
          onOk={handleEditSubmit}
          onCancel={() => {
            setEditModalVisible(false);
            setEditingStudent(null);
          }}
          okText="Save"
          confirmLoading={crudLoading}
        >
          <Form form={form} layout="vertical">
            <Form.Item
              label="Full Name"
              name="name"
              rules={[{ required: true, message: "Please input name" }]}
            >
              <Input placeholder="Full name" />
            </Form.Item>

            <Form.Item label="Class" name="class" rules={[{ required: true }]}>
              <Input placeholder="Class (e.g., X, XI, 10)" />
            </Form.Item>

            <Form.Item label="Major" name="major" rules={[{ required: true }]}>
              <Select placeholder="Select major">
                <Select.Option value="Science">Science</Select.Option>
                <Select.Option value="Social">Social</Select.Option>
                <Select.Option value="Language">Language</Select.Option>
                <Select.Option value="Vocational">Vocational</Select.Option>
                <Select.Option value="Undeclared">Undeclared</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item label="Age" name="age">
              <InputNumber min={0} max={150} style={{ width: "100%" }} />
            </Form.Item>
          </Form>
        </Modal>
      </Content>
    </Layout>
  );
}
