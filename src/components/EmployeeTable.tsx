import React, { useState } from "react";
import { Employee } from "../types/Employee";
import {
  Search,
  Grid,
  List,
  Plus,
  ChevronDown,
  ChevronUp,
  Edit3,
  Save,
  X,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { EmployeeActionsDropdown } from "./EmployeeActionsDropdown";

interface EmployeeTableProps {
  employees: Employee[];
  onAddEmployee: () => void;
  onUpdateEmployee: (employee: Employee) => void;
  onDeleteEmployee: (employeeId: string) => void;
}

export const EmployeeTable: React.FC<EmployeeTableProps> = ({
  employees,
  onAddEmployee,
  onUpdateEmployee,
  onDeleteEmployee,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All categories");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [editingEmployee, setEditingEmployee] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<Employee | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState<{
    key: keyof Employee;
    direction: "asc" | "desc";
  } | null>(null);

  const itemsPerPage = 5;

  const categories = [
    "All categories",
    "Designer",
    "Product manager",
    "Developer",
    "Marketing",
  ];

  const filteredEmployees = employees.filter((employee) => {
    const matchesSearch =
      employee.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.position.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "All categories" ||
      employee.position.toLowerCase().includes(selectedCategory.toLowerCase());

    return matchesSearch && matchesCategory;
  });

  const sortedEmployees = [...filteredEmployees].sort((a, b) => {
    if (!sortConfig) return 0;

    const key = sortConfig.key;
    const direction = sortConfig.direction === "asc" ? 1 : -1;

    const aVal = a[key];
    const bVal = b[key];

    if (typeof aVal === "string" && typeof bVal === "string") {
      return aVal.localeCompare(bVal) * direction;
    }

    if (typeof aVal === "number" && typeof bVal === "number") {
      return (aVal - bVal) * direction;
    }

    return 0;
  });

  const totalPages = Math.ceil(sortedEmployees.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedEmployees = sortedEmployees.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const toggleRowExpansion = (employeeId: string) => {
    setExpandedRows((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(employeeId)) {
        newSet.delete(employeeId);
      } else {
        newSet.add(employeeId);
      }
      return newSet;
    });
  };

  const handleSort = (key: keyof Employee) => {
    setSortConfig((prev) => {
      if (prev?.key === key) {
        return {
          key,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      return { key, direction: "asc" };
    });
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee.id);
    setEditFormData({ ...employee });
    if (viewMode === "table") {
      setExpandedRows((prev) => new Set(prev).add(employee.id));
    }
  };

  const handleSave = () => {
    if (editFormData) {
      onUpdateEmployee(editFormData);
      setEditingEmployee(null);
      setEditFormData(null);
    }
  };

  const handleCancel = () => {
    setEditingEmployee(null);
    setEditFormData(null);
  };

  const handleInputChange = (field: keyof Employee, value: string) => {
    if (editFormData) {
      setEditFormData({ ...editFormData, [field]: value });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "full-time":
        return "bg-green-100 text-green-800";
      case "part-time":
        return "bg-blue-100 text-blue-800";
      case "contract":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const renderSortableHeader = (label: string, key: keyof Employee) => (
    <th
      onClick={() => handleSort(key)}
      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer select-none hover:bg-gray-100 transition-colors group"
    >
      <div className="flex items-center space-x-1">
        <span>{label}</span>
        <div className="flex flex-col">
          {sortConfig?.key === key ? (
            sortConfig.direction === "asc" ? (
              <ArrowUp className="w-3 h-3 text-teal-600" />
            ) : (
              <ArrowDown className="w-3 h-3 text-teal-600" />
            )
          ) : (
            <ArrowUpDown className="w-3 h-3 text-gray-400 group-hover:text-gray-600 transition-colors" />
          )}
        </div>
      </div>
    </th>
  );

  const renderGridView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-6">
      {paginatedEmployees.map((employee) => (
        <div
          key={employee.id}
          className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
        >
          <div className="p-6">
            {/* Employee Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="h-12 w-12 rounded-full bg-teal-100 flex items-center justify-center">
                  <span className="text-lg font-medium text-teal-600">
                    {employee.firstName[0]}
                    {employee.lastName[0]}
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {employee.firstName} {employee.lastName}
                  </h3>
                  <p className="text-sm text-gray-500">
                    #{employee.id.slice(-6)}
                  </p>
                </div>
              </div>
              <EmployeeActionsDropdown
                employee={employee}
                onEdit={() => handleEdit(employee)}
                onDelete={() => onDeleteEmployee(employee.id)}
                isExpanded={expandedRows.has(employee.id)}
              />
            </div>

            {/* Basic Info */}
            <div className="space-y-2 mb-4">
              <div>
                <span className="text-sm font-medium text-gray-700">
                  Position:
                </span>
                <span className="text-sm text-gray-900 ml-2">
                  {employee.position}
                </span>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-700">Team:</span>
                <span className="text-sm text-gray-900 ml-2">
                  {employee.team}
                </span>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-700">
                  Email:
                </span>
                <span className="text-sm text-teal-600 ml-2">
                  {employee.email}
                </span>
              </div>
            </div>

            {/* Status */}
            <div className="mb-4">
              <span
                className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                  employee.status
                )}`}
              >
                {employee.status}
              </span>
            </div>

            {/* Expand/Collapse Button */}
            <button
              onClick={() => toggleRowExpansion(employee.id)}
              className="w-full text-sm text-teal-600 hover:text-teal-700 font-medium flex items-center justify-center space-x-1"
            >
              <span>{expandedRows.has(employee.id) ? "Less" : "More"}</span>
              {expandedRows.has(employee.id) ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {/* Expanded Details */}
            {expandedRows.has(employee.id) && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                {editingEmployee === employee.id ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          First Name
                        </label>
                        <input
                          type="text"
                          value={editFormData?.firstName || ""}
                          onChange={(e) =>
                            handleInputChange("firstName", e.target.value)
                          }
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Last Name
                        </label>
                        <input
                          type="text"
                          value={editFormData?.lastName || ""}
                          onChange={(e) =>
                            handleInputChange("lastName", e.target.value)
                          }
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Position
                        </label>
                        <input
                          type="text"
                          value={editFormData?.position || ""}
                          onChange={(e) =>
                            handleInputChange("position", e.target.value)
                          }
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Team
                        </label>
                        <input
                          type="text"
                          value={editFormData?.team || ""}
                          onChange={(e) =>
                            handleInputChange("team", e.target.value)
                          }
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Mobile
                        </label>
                        <input
                          type="text"
                          value={editFormData?.mobile || ""}
                          onChange={(e) =>
                            handleInputChange("mobile", e.target.value)
                          }
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2 pt-2">
                      <button
                        onClick={handleCancel}
                        className="px-3 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors flex items-center space-x-1"
                      >
                        <X className="w-3 h-3" />
                        <span>Cancel</span>
                      </button>
                      <button
                        onClick={handleSave}
                        className="px-3 py-1 text-xs font-medium text-white bg-teal-500 rounded hover:bg-teal-600 transition-colors flex items-center space-x-1"
                      >
                        <Save className="w-3 h-3" />
                        <span>Save</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div>
                      <span className="text-xs font-medium text-gray-700">
                        Experience:
                      </span>
                      <span className="text-xs text-gray-900 ml-2">
                        {employee.experience}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-gray-700">
                        Birthday:
                      </span>
                      <span className="text-xs text-gray-900 ml-2">
                        {formatDate(employee.birthday)}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-gray-700">
                        Mobile:
                      </span>
                      <span className="text-xs text-gray-900 ml-2">
                        {employee.mobile}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-gray-700">
                        Address:
                      </span>
                      <span className="text-xs text-gray-900 ml-2">
                        {employee.address}
                      </span>
                    </div>
                    <div className="pt-2">
                      <button
                        onClick={() => handleEdit(employee)}
                        className="w-full px-3 py-1 text-xs font-medium text-white bg-teal-500 rounded hover:bg-teal-600 transition-colors flex items-center justify-center space-x-1"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  const renderTableView = () => (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="w-8 px-6 py-3">
              <input
                type="checkbox"
                className="rounded border-gray-300 text-teal-600 focus:ring-teal-500"
              />
            </th>
            {renderSortableHeader("Name/ID", "firstName")}
            {renderSortableHeader("Position", "position")}
            {renderSortableHeader("Team", "team")}
            {renderSortableHeader("BDay", "birthday")}
            {renderSortableHeader("E-mail / Mobile", "email")}
            {renderSortableHeader("Address", "address")}
            {renderSortableHeader("Status", "status")}
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {paginatedEmployees.map((employee, index) => (
            <React.Fragment key={employee.id}>
              <tr
                className={`hover:bg-gray-50 transition-colors ${
                  index === 0 && startIndex === 0
                    ? "animate-pulse bg-teal-50"
                    : ""
                }`}
              >
                <td className="px-6 py-4">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                  />
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <div className="h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center">
                        <span className="text-sm font-medium text-teal-600">
                          {employee.firstName[0]}
                          {employee.lastName[0]}
                        </span>
                      </div>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        {employee.firstName} {employee.lastName}
                      </div>
                      <div className="text-sm text-gray-500">
                        #{employee.id.slice(-6)}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-900">
                    {employee.position}
                  </div>
                  <div className="text-sm text-gray-500">
                    {employee.experience}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {employee.team}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {formatDate(employee.birthday)}
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-teal-600">{employee.email}</div>
                  <div className="text-sm text-gray-500">{employee.mobile}</div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {employee.address}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                      employee.status
                    )}`}
                  >
                    {employee.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end space-x-2">
                    <button
                      onClick={() => toggleRowExpansion(employee.id)}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {expandedRows.has(employee.id) ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                    <EmployeeActionsDropdown
                      employee={employee}
                      onEdit={() => handleEdit(employee)}
                      onDelete={() => onDeleteEmployee(employee.id)}
                      isExpanded={expandedRows.has(employee.id)}
                    />
                  </div>
                </td>
              </tr>

              {expandedRows.has(employee.id) && (
                <tr className="bg-gray-50">
                  <td colSpan={9} className="px-6 py-4">
                    <div className="bg-white rounded-lg p-4 shadow-sm border">
                      {editingEmployee === employee.id ? (
                        <div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                First Name
                              </label>
                              <input
                                type="text"
                                value={editFormData?.firstName || ""}
                                onChange={(e) =>
                                  handleInputChange("firstName", e.target.value)
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Last Name
                              </label>
                              <input
                                type="text"
                                value={editFormData?.lastName || ""}
                                onChange={(e) =>
                                  handleInputChange("lastName", e.target.value)
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Position
                              </label>
                              <input
                                type="text"
                                value={editFormData?.position || ""}
                                onChange={(e) =>
                                  handleInputChange("position", e.target.value)
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Experience
                              </label>
                              <input
                                type="text"
                                value={editFormData?.experience || ""}
                                onChange={(e) =>
                                  handleInputChange(
                                    "experience",
                                    e.target.value
                                  )
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Team
                              </label>
                              <input
                                type="text"
                                value={editFormData?.team || ""}
                                onChange={(e) =>
                                  handleInputChange("team", e.target.value)
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Birthday
                              </label>
                              <input
                                type="date"
                                value={editFormData?.birthday || ""}
                                onChange={(e) =>
                                  handleInputChange("birthday", e.target.value)
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Email
                              </label>
                              <input
                                type="email"
                                value={editFormData?.email || ""}
                                onChange={(e) =>
                                  handleInputChange("email", e.target.value)
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Mobile
                              </label>
                              <input
                                type="tel"
                                value={editFormData?.mobile || ""}
                                onChange={(e) =>
                                  handleInputChange("mobile", e.target.value)
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                              />
                            </div>
                            <div className="md:col-span-2">
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Address
                              </label>
                              <input
                                type="text"
                                value={editFormData?.address || ""}
                                onChange={(e) =>
                                  handleInputChange("address", e.target.value)
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Status
                              </label>
                              <select
                                value={editFormData?.status || ""}
                                onChange={(e) =>
                                  handleInputChange("status", e.target.value)
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                              >
                                <option value="full-time">Full-time</option>
                                <option value="part-time">Part-time</option>
                                <option value="contract">Contract</option>
                              </select>
                            </div>
                          </div>
                          <div className="mt-4 flex justify-end space-x-3">
                            <button
                              onClick={handleCancel}
                              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors flex items-center space-x-2"
                            >
                              <X className="w-4 h-4" />
                              <span>Cancel</span>
                            </button>
                            <button
                              onClick={handleSave}
                              className="px-4 py-2 text-sm font-medium text-white bg-teal-500 rounded-md hover:bg-teal-600 transition-colors flex items-center space-x-2"
                            >
                              <Save className="w-4 h-4" />
                              <span>Save</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                First Name
                              </label>
                              <input
                                type="text"
                                value={employee.firstName}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                                readOnly
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Last Name
                              </label>
                              <input
                                type="text"
                                value={employee.lastName}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                                readOnly
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Position
                              </label>
                              <input
                                type="text"
                                value={employee.position}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                                readOnly
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Experience
                              </label>
                              <input
                                type="text"
                                value={employee.experience}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                                readOnly
                              />
                            </div>
                          </div>
                          <div className="mt-4 flex justify-end">
                            <button
                              onClick={() => handleEdit(employee)}
                              className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center space-x-2"
                            >
                              <Edit3 className="w-4 h-4" />
                              <span>Edit</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="bg-white rounded-lg shadow-sm">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-semibold text-sm">W</span>
            </div>
            <h1 className="text-xl font-semibold text-gray-900">Employees</h1>
          </div>

          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <div className="relative">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="appearance-none bg-white border border-gray-300 rounded-md px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>
            </div>

            <button
              onClick={onAddEmployee}
              className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center space-x-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add employee</span>
            </button>

            <div className="flex border border-gray-300 rounded-md">
              <button
                onClick={() => setViewMode("table")}
                className={`p-2 ${
                  viewMode === "table"
                    ? "bg-gray-100 text-gray-900"
                    : "text-gray-400 hover:text-gray-600"
                } transition-colors`}
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 ${
                  viewMode === "grid"
                    ? "bg-gray-100 text-gray-900"
                    : "text-gray-400 hover:text-gray-600"
                } transition-colors`}
              >
                <Grid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      {viewMode === "table" ? renderTableView() : renderGridView()}

      {/* Pagination */}
      <div className="px-6 py-4 flex items-center justify-between border-t border-gray-200">
        <div className="text-sm text-gray-500">
          {filteredEmployees.length} employees
        </div>
        <div className="flex items-center space-x-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`px-3 py-2 text-sm rounded-md transition-colors ${
                currentPage === page
                  ? "bg-teal-500 text-white"
                  : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
              }`}
            >
              {page}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
