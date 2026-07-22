export interface User {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "CUSTOMER";
  phone: string;
  profileImageUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: number;
  userId: number;
  address: string;
  emergencyContact: string;
  idProofUrl: string;
  status: "ACTIVE" | "INACTIVE";
  user?: User;
  allocatedRoom?: {
    id: number;
    roomNumber: string;
    baseRent: number;
  } | null;
}

export interface Room {
  id: number;
  roomNumber: string;
  floor: number;
  sharingType: "SINGLE" | "DOUBLE" | "TRIPLE";
  baseRent: number;
  totalBeds: number;
  availableBeds: number;
  status: "AVAILABLE" | "FULL" | "MAINTENANCE";
}

export interface Allocation {
  id: number;
  customerId: number;
  roomId: number;
  checkInDate: string;
  checkOutDate: string | null;
  status: "ACTIVE" | "CHECKED_OUT";
  assignedBedNumber: number;
  customer?: Customer & { user?: User };
  room?: Room;
}

export interface Payment {
  id: number;
  customerId: number;
  allocationId: number;
  amount: number;
  month: string;
  year: number;
  paymentDate: string | null;
  status: "PAID" | "PENDING" | "OVERDUE";
  receiptImageUrl: string;
  customer?: Customer & { user?: User };
  room?: Room;
}

export interface Complaint {
  id: number;
  customerId: number;
  title: string;
  description: string;
  category: string;
  status: "PENDING" | "IN_PROGRESS" | "RESOLVED";
  raisedDate: string;
  resolvedDate: string | null;
  customer?: Customer & { user?: User };
}

export interface DashboardStats {
  totalCustomers: number;
  occupancyPercentage: number;
  pendingDues: number;
  openComplaints: number;
  totalRooms: number;
  occupiedBeds: number;
  totalBeds: number;
}

export interface ChartData {
  monthlyRevenue: { name: string; revenue: number }[];
  occupancyTrends: { name: string; occupancy: number }[];
}
