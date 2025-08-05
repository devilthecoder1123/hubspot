export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  position: string;
  team: string;
  experience: string;
  birthday: string;
  email: string;
  mobile: string;
  address: string;
  status: 'full-time' | 'part-time' | 'contract';
}

export interface WebSocketMessage {
  type: 'NEW_EMPLOYEE' | 'UPDATE_EMPLOYEE' | 'DELETE_EMPLOYEE';
  data: Employee;
}