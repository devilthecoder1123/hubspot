import React, { useState, useRef, useEffect } from "react";
import { MoreHorizontal, Edit3, Trash2, Eye } from "lucide-react";
import { Employee } from "../types/Employee";
import { DeleteConfirmationModal } from "./DeleteConfirmationModal";

interface EmployeeActionsDropdownProps {
  employee: Employee;
  onEdit: () => void;
  onDelete: () => void;
  isExpanded: boolean;
}

export const EmployeeActionsDropdown: React.FC<
  EmployeeActionsDropdownProps
> = ({ employee, onEdit, onDelete, isExpanded }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleDelete = () => {
    setShowDeleteModal(true);
    setIsOpen(false);
  };

  const confirmDelete = () => {
    onDelete();
    setShowDeleteModal(false);
  };

  const handleEdit = () => {
    onEdit();
    setIsOpen(false);
  };

  return (
    <>
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-md hover:bg-gray-100"
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>

        {isOpen && (
          <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-50">
            <div className="py-1">
              {!isExpanded && (
                <button
                  onClick={handleEdit}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  <Eye className="w-4 h-4 mr-3" />
                  View Details
                </button>
              )}
              <button
                onClick={handleEdit}
                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <Edit3 className="w-4 h-4 mr-3" />
                Edit Employee
              </button>
              <hr className="my-1" />
              <button
                onClick={handleDelete}
                className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-4 h-4 mr-3" />
                Delete Employee
              </button>
            </div>
          </div>
        )}
      </div>

      <DeleteConfirmationModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={confirmDelete}
        employeeName={`${employee.firstName} ${employee.lastName}`}
      />
    </>
  );
};
