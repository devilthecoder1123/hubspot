import { useState } from "react";
import { EmployeeTable } from "./components/EmployeeTable";
import { AddEmployeeModal } from "./components/AddEmployeeModal";
import { ConnectionStatus } from "./components/ConnectionStatus";
import { useWebSocket } from "./hooks/useWebSocket";
import { Employee } from "./types/Employee";

function App() {
  const {
    employees,
    isConnected,
    addEmployee,
    updateEmployee,
    deleteEmployee,
  } = useWebSocket();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddEmployee = () => {
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  const handleEmployeeSubmit = (employeeData: Omit<Employee, "id">) => {
    addEmployee(employeeData);
  };

  const handleUpdateEmployee = (employee: Employee) => {
    updateEmployee(employee);
  };

  const handleDeleteEmployee = (employeeId: string) => {
    deleteEmployee(employeeId);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Employee Management
            </h1>
            <p className="text-gray-600 mt-1">
              Manage your team with real-time updates
            </p>
          </div>
          <ConnectionStatus isConnected={isConnected} />
        </div>

        {/* Main Content */}
        <EmployeeTable
          employees={employees}
          onAddEmployee={handleAddEmployee}
          onUpdateEmployee={handleUpdateEmployee}
          onDeleteEmployee={handleDeleteEmployee}
        />

        {/* Add Employee Modal */}
        <AddEmployeeModal
          isOpen={isModalOpen}
          onClose={handleModalClose}
          onSubmit={handleEmployeeSubmit}
        />
      </div>
    </div>
  );
}

export default App;
