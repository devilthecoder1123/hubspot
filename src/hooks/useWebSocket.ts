import { useEffect, useState, useRef } from "react";
import { Employee, WebSocketMessage } from "../types/Employee";

export const useWebSocket = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    // Connect to WebSocket server - construct URL for webcontainer environment
    const wsUrl = "ws://localhost:3001";
    ws.current = new WebSocket(wsUrl);

    ws.current.onopen = () => {
      setIsConnected(true);
      console.log("Connected to WebSocket server");
    };

    ws.current.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);

        if (message.type === "NEW_EMPLOYEE") {
          setEmployees((prev) => [message.data, ...prev]);
        } else if (message.type === "UPDATE_EMPLOYEE") {
          setEmployees((prev) =>
            prev.map((emp) => (emp.id === message.data.id ? message.data : emp))
          );
        } else if (message.type === "DELETE_EMPLOYEE") {
          setEmployees((prev) =>
            prev.filter((emp) => emp.id !== message.data.id)
          );
        }
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    };

    ws.current.onclose = () => {
      setIsConnected(false);
      console.log("Disconnected from WebSocket server");
    };

    ws.current.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, []);

  const addEmployee = (employee: Omit<Employee, "id">) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(
        JSON.stringify({
          type: "ADD_EMPLOYEE",
          data: employee,
        })
      );
    }
  };

  const updateEmployee = (employee: Employee) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(
        JSON.stringify({
          type: "UPDATE_EMPLOYEE",
          data: employee,
        })
      );
    }
  };

  const deleteEmployee = (employeeId: string) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(
        JSON.stringify({
          type: "DELETE_EMPLOYEE",
          data: { id: employeeId },
        })
      );
    }
  };

  return {
    employees,
    isConnected,
    addEmployee,
    updateEmployee,
    deleteEmployee,
  };
};
