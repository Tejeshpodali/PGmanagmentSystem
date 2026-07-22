import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

// Local storage files to persist data across dev restarts
const DATA_FILE = path.join(process.cwd(), "stayease_data.json");

interface User {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "CUSTOMER";
  phone: string;
  profileImageUrl: string;
  createdAt: string;
  updatedAt: string;
}

interface Customer {
  id: number;
  userId: number;
  address: string;
  emergencyContact: string;
  idProofUrl: string;
  status: "ACTIVE" | "INACTIVE";
}

interface Room {
  id: number;
  roomNumber: string;
  floor: number;
  sharingType: "SINGLE" | "DOUBLE" | "TRIPLE";
  baseRent: number;
  totalBeds: number;
  availableBeds: number;
  status: "AVAILABLE" | "FULL" | "MAINTENANCE";
}

interface Allocation {
  id: number;
  customerId: number;
  roomId: number;
  checkInDate: string;
  checkOutDate: string | null;
  status: "ACTIVE" | "CHECKED_OUT";
  assignedBedNumber: number;
}

interface Payment {
  id: number;
  customerId: number;
  allocationId: number;
  amount: number;
  month: string;
  year: number;
  paymentDate: string | null;
  status: "PAID" | "PENDING" | "OVERDUE";
  receiptImageUrl: string;
}

interface Complaint {
  id: number;
  customerId: number;
  title: string;
  description: string;
  category: string;
  status: "PENDING" | "IN_PROGRESS" | "RESOLVED";
  raisedDate: string;
  resolvedDate: string | null;
}

// Initial seed data if no database exists
const initialUsers = [
  {
    id: 1,
    name: "StayEase Admin",
    email: "admin@stayease.com",
    role: "ADMIN" as const,
    phone: "+91 9876543210",
    profileImageUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    name: "Rohan Sharma",
    email: "rohan@stayease.com",
    role: "CUSTOMER" as const,
    phone: "+91 9988776655",
    profileImageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 3,
    name: "Ananya Iyer",
    email: "ananya@stayease.com",
    role: "CUSTOMER" as const,
    phone: "+91 8877665544",
    profileImageUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
];

const initialCustomers = [
  {
    id: 1,
    userId: 2,
    address: "123, Block-A, Sector 62, Noida, UP",
    emergencyContact: "Sunita Sharma (Mother) - +91 9988776600",
    idProofUrl: "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=400",
    status: "ACTIVE" as const,
  },
  {
    id: 2,
    userId: 3,
    address: "Apt 405, Prestige Shantiniketan, Bengaluru, KA",
    emergencyContact: "Gopal Iyer (Father) - +91 8877665500",
    idProofUrl: "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=400",
    status: "ACTIVE" as const,
  }
];

const initialRooms = [
  {
    id: 1,
    roomNumber: "101",
    floor: 1,
    sharingType: "SINGLE" as const,
    baseRent: 12000,
    totalBeds: 1,
    availableBeds: 0,
    status: "FULL" as const,
  },
  {
    id: 2,
    roomNumber: "102",
    floor: 1,
    sharingType: "DOUBLE" as const,
    baseRent: 8500,
    totalBeds: 2,
    availableBeds: 1,
    status: "AVAILABLE" as const,
  },
  {
    id: 3,
    roomNumber: "201",
    floor: 2,
    sharingType: "TRIPLE" as const,
    baseRent: 6500,
    totalBeds: 3,
    availableBeds: 3,
    status: "AVAILABLE" as const,
  },
  {
    id: 4,
    roomNumber: "202",
    floor: 2,
    sharingType: "SINGLE" as const,
    baseRent: 13000,
    totalBeds: 1,
    availableBeds: 1,
    status: "AVAILABLE" as const,
  }
];

const initialAllocations = [
  {
    id: 1,
    customerId: 1, // Rohan (userId 2)
    roomId: 1, // 101 single
    checkInDate: "2026-01-10",
    checkOutDate: null,
    status: "ACTIVE" as const,
    assignedBedNumber: 1,
  },
  {
    id: 2,
    customerId: 2, // Ananya (userId 3)
    roomId: 2, // 102 double
    checkInDate: "2026-02-15",
    checkOutDate: null,
    status: "ACTIVE" as const,
    assignedBedNumber: 1,
  }
];

const initialPayments = [
  {
    id: 1,
    customerId: 1,
    allocationId: 1,
    amount: 12000,
    month: "July",
    year: 2026,
    paymentDate: "2026-07-05T10:30:00.000Z",
    status: "PAID" as const,
    receiptImageUrl: "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=400",
  },
  {
    id: 2,
    customerId: 2,
    allocationId: 2,
    amount: 8500,
    month: "July",
    year: 2026,
    paymentDate: null,
    status: "PENDING" as const,
    receiptImageUrl: "",
  },
  {
    id: 3,
    customerId: 1,
    allocationId: 1,
    amount: 12000,
    month: "June",
    year: 2026,
    paymentDate: "2026-06-03T11:45:00.000Z",
    status: "PAID" as const,
    receiptImageUrl: "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=400",
  }
];

const initialComplaints = [
  {
    id: 1,
    customerId: 1,
    title: "WiFi not working in Room 101",
    description: "The connection keeps dropping every 5 minutes. Please restart the router or replace the cable.",
    category: "WIFI",
    status: "PENDING" as const,
    raisedDate: "2026-07-15T14:20:00.000Z",
    resolvedDate: null,
  },
  {
    id: 2,
    customerId: 2,
    title: "Leaking tap in bathroom",
    description: "The bathroom tap is constantly dripping, causing water wastage.",
    category: "PLUMBING",
    status: "RESOLVED" as const,
    raisedDate: "2026-07-10T09:15:00.000Z",
    resolvedDate: "2026-07-12T11:00:00.000Z",
  }
];

// Load or Seed Data Helper
function loadDb() {
  if (fs.existsSync(DATA_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
    } catch (e) {
      console.error("Error reading db file, re-initializing", e);
    }
  }
  const db = {
    users: initialUsers,
    customers: initialCustomers,
    rooms: initialRooms,
    allocations: initialAllocations,
    payments: initialPayments,
    complaints: initialComplaints,
    passwords: {
      "admin@stayease.com": "admin123",
      "rohan@stayease.com": "rohan123",
      "ananya@stayease.com": "ananya123"
    }
  };
  saveDb(db);
  return db;
}

function saveDb(db: any) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), "utf-8");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Setup database
  let db = loadDb();

  // Middleware to authenticate simulated tokens
  app.use((req, res, next) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      try {
        const parts = token.split(".");
        if (parts.length === 3) {
          const payload = JSON.parse(Buffer.from(parts[1], "base64").toString("utf-8"));
          (req as any).user = payload;
        }
      } catch (e) {
        // Safe to ignore, invalid token
      }
    }
    next();
  });

  // Auth Helpers
  function generateSimulatedToken(user: any) {
    const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64");
    const payload = Buffer.from(JSON.stringify({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    })).toString("base64");
    const signature = "stayeasesignaturehash";
    return `${header}.${payload}.${signature}`;
  }

  // API Endpoints
  // ==========================================
  // AUTH
  // ==========================================
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.users.find((u: any) => u.email.toLowerCase() === email?.toLowerCase());
    const savedPassword = db.passwords[email?.toLowerCase()];

    if (!user || savedPassword !== password) {
      return res.status(401).json({ error: "Unauthorized", message: "Invalid email or password." });
    }

    const accessToken = generateSimulatedToken(user);
    const refreshToken = generateSimulatedToken(user);
    const customer = user.role === "CUSTOMER" ? db.customers.find((c: any) => c.userId === user.id) : null;

    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        profileImageUrl: user.profileImageUrl
      },
      customer
    });
  });

  app.post("/api/auth/register", (req, res) => {
    const { name, email, password, phone, address, emergencyContact } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Bad Request", message: "Missing required fields." });
    }

    if (db.users.some((u: any) => u.email.toLowerCase() === email.toLowerCase())) {
      return res.status(400).json({ error: "Bad Request", message: "Email is already registered." });
    }

    const newUser: User = {
      id: db.users.length + 1,
      name,
      email: email.toLowerCase(),
      role: "CUSTOMER",
      phone: phone || "",
      profileImageUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const newCustomer: Customer = {
      id: db.customers.length + 1,
      userId: newUser.id,
      address: address || "",
      emergencyContact: emergencyContact || "",
      idProofUrl: "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=400",
      status: "ACTIVE"
    };

    db.users.push(newUser);
    db.customers.push(newCustomer);
    db.passwords[email.toLowerCase()] = password;
    saveDb(db);

    const accessToken = generateSimulatedToken(newUser);

    res.status(201).json({
      accessToken,
      user: newUser,
      customer: newCustomer
    });
  });

  app.get("/api/auth/me", (req, res) => {
    const authUser = (req as any).user;
    if (!authUser) {
      return res.status(401).json({ error: "Unauthorized", message: "Not logged in" });
    }

    const user = db.users.find((u: any) => u.id === authUser.id);
    if (!user) {
      return res.status(404).json({ error: "Not Found", message: "User not found" });
    }

    const customer = db.customers.find((c: any) => c.userId === user.id);

    res.json({
      user,
      customer
    });
  });

  app.post("/api/auth/forgot-password", (req, res) => {
    const { email } = req.body;
    const user = db.users.find((u: any) => u.email.toLowerCase() === email?.toLowerCase());
    if (!user) {
      return res.status(404).json({ error: "Not Found", message: "Email not found" });
    }
    // Simulated success
    res.json({ message: "Password reset link has been sent to your email address." });
  });

  app.post("/api/auth/reset-password", (req, res) => {
    const { email, newPassword } = req.body;
    const user = db.users.find((u: any) => u.email.toLowerCase() === email?.toLowerCase());
    if (!user) {
      return res.status(404).json({ error: "Not Found", message: "User not found" });
    }
    db.passwords[email.toLowerCase()] = newPassword;
    saveDb(db);
    res.json({ message: "Password reset successfully!" });
  });

  // ==========================================
  // DASHBOARD & ANALYTICS (Admin)
  // ==========================================
  app.get("/api/dashboard/stats", (req, res) => {
    const activeCustomers = db.customers.filter((c: any) => c.status === "ACTIVE").length;
    const totalRooms = db.rooms.length;
    const totalBeds = db.rooms.reduce((acc: number, r: any) => acc + r.totalBeds, 0);
    const availableBeds = db.rooms.reduce((acc: number, r: any) => acc + r.availableBeds, 0);
    const occupiedBeds = totalBeds - availableBeds;
    const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

    const pendingPayments = db.payments.filter((p: any) => p.status === "PENDING");
    const pendingDues = pendingPayments.reduce((acc: number, p: any) => acc + p.amount, 0);

    const openComplaints = db.complaints.filter((c: any) => c.status !== "RESOLVED").length;

    // Chart Data calculations
    const monthlyRevenue = [
      { name: "Feb", revenue: 18500 },
      { name: "Mar", revenue: 20500 },
      { name: "Apr", revenue: 25000 },
      { name: "May", revenue: 24500 },
      { name: "Jun", revenue: 30500 },
      { name: "Jul", revenue: db.payments.filter((p: any) => p.status === "PAID" && p.month === "July").reduce((acc: number, p: any) => acc + p.amount, 0) }
    ];

    const occupancyTrends = [
      { name: "Feb", occupancy: 50 },
      { name: "Mar", occupancy: 60 },
      { name: "Apr", occupancy: 75 },
      { name: "May", occupancy: 70 },
      { name: "Jun", occupancy: 85 },
      { name: "Jul", occupancy: occupancyRate }
    ];

    res.json({
      stats: {
        totalCustomers: activeCustomers,
        occupancyPercentage: occupancyRate,
        pendingDues,
        openComplaints,
        totalRooms,
        occupiedBeds,
        totalBeds
      },
      charts: {
        monthlyRevenue,
        occupancyTrends
      }
    });
  });

  // ==========================================
  // ROOMS (Admin)
  // ==========================================
  app.get("/api/rooms", (req, res) => {
    res.json(db.rooms);
  });

  app.post("/api/rooms", (req, res) => {
    const { roomNumber, floor, sharingType, baseRent, totalBeds } = req.body;
    if (!roomNumber || !sharingType || !baseRent || !totalBeds) {
      return res.status(400).json({ error: "Bad Request", message: "All fields are required" });
    }

    if (db.rooms.some((r: any) => r.roomNumber === roomNumber)) {
      return res.status(400).json({ error: "Bad Request", message: "Room number already exists" });
    }

    const newRoom: Room = {
      id: db.rooms.length + 1,
      roomNumber,
      floor: Number(floor) || 1,
      sharingType,
      baseRent: Number(baseRent),
      totalBeds: Number(totalBeds),
      availableBeds: Number(totalBeds),
      status: "AVAILABLE"
    };

    db.rooms.push(newRoom);
    saveDb(db);
    res.status(201).json(newRoom);
  });

  app.put("/api/rooms/:id", (req, res) => {
    const id = Number(req.params.id);
    const room = db.rooms.find((r: any) => r.id === id);
    if (!room) {
      return res.status(404).json({ error: "Not Found", message: "Room not found" });
    }

    const { roomNumber, floor, sharingType, baseRent, totalBeds, status } = req.body;

    if (roomNumber) room.roomNumber = roomNumber;
    if (floor !== undefined) room.floor = Number(floor);
    if (sharingType) room.sharingType = sharingType;
    if (baseRent !== undefined) room.baseRent = Number(baseRent);
    if (totalBeds !== undefined) {
      const difference = Number(totalBeds) - room.totalBeds;
      room.totalBeds = Number(totalBeds);
      room.availableBeds = Math.max(0, room.availableBeds + difference);
    }
    if (status) {
      room.status = status;
    } else {
      room.status = room.availableBeds === 0 ? "FULL" : "AVAILABLE";
    }

    saveDb(db);
    res.json(room);
  });

  app.delete("/api/rooms/:id", (req, res) => {
    const id = Number(req.params.id);
    const index = db.rooms.findIndex((r: any) => r.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Not Found", message: "Room not found" });
    }
    db.rooms.splice(index, 1);
    saveDb(db);
    res.json({ message: "Room deleted successfully" });
  });

  // ==========================================
  // CUSTOMERS (Admin)
  // ==========================================
  app.get("/api/customers", (req, res) => {
    const customersWithUsers = db.customers.map((c: any) => {
      const user = db.users.find((u: any) => u.id === c.userId);
      const allocation = db.allocations.find((a: any) => a.customerId === c.id && a.status === "ACTIVE");
      const room = allocation ? db.rooms.find((r: any) => r.id === allocation.roomId) : null;
      return {
        ...c,
        user,
        allocatedRoom: room ? { id: room.id, roomNumber: room.roomNumber, baseRent: room.baseRent } : null
      };
    });
    res.json(customersWithUsers);
  });

  app.post("/api/customers", (req, res) => {
    const { name, email, phone, address, emergencyContact } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: "Bad Request", message: "Name and Email are required" });
    }

    if (db.users.some((u: any) => u.email.toLowerCase() === email.toLowerCase())) {
      return res.status(400).json({ error: "Bad Request", message: "Email is already registered" });
    }

    const newUser: User = {
      id: db.users.length + 1,
      name,
      email: email.toLowerCase(),
      role: "CUSTOMER",
      phone: phone || "",
      profileImageUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const newCustomer: Customer = {
      id: db.customers.length + 1,
      userId: newUser.id,
      address: address || "",
      emergencyContact: emergencyContact || "",
      idProofUrl: "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=400",
      status: "ACTIVE"
    };

    db.users.push(newUser);
    db.customers.push(newCustomer);
    db.passwords[email.toLowerCase()] = "password123"; // default password
    saveDb(db);

    res.status(201).json({
      ...newCustomer,
      user: newUser
    });
  });

  app.put("/api/customers/:id", (req, res) => {
    const id = Number(req.params.id);
    const customer = db.customers.find((c: any) => c.id === id);
    if (!customer) {
      return res.status(404).json({ error: "Not Found", message: "Customer not found" });
    }

    const { name, phone, address, emergencyContact, status, profileImageUrl } = req.body;
    const user = db.users.find((u: any) => u.id === customer.userId);

    if (user) {
      if (name) user.name = name;
      if (phone) user.phone = phone;
      if (profileImageUrl) user.profileImageUrl = profileImageUrl;
      user.updatedAt = new Date().toISOString();
    }

    if (address !== undefined) customer.address = address;
    if (emergencyContact !== undefined) customer.emergencyContact = emergencyContact;
    if (status) customer.status = status;

    saveDb(db);
    res.json({
      ...customer,
      user
    });
  });

  // ==========================================
  // ALLOCATIONS (Admin)
  // ==========================================
  app.get("/api/allocations", (req, res) => {
    const list = db.allocations.map((a: any) => {
      const customer = db.customers.find((c: any) => c.id === a.customerId);
      const user = customer ? db.users.find((u: any) => u.id === customer.userId) : null;
      const room = db.rooms.find((r: any) => r.id === a.roomId);
      return {
        ...a,
        customer: { ...customer, user },
        room
      };
    });
    res.json(list);
  });

  app.post("/api/allocations", (req, res) => {
    const { customerId, roomId, checkInDate } = req.body;
    if (!customerId || !roomId || !checkInDate) {
      return res.status(400).json({ error: "Bad Request", message: "Missing required fields" });
    }

    const customer = db.customers.find((c: any) => c.id === Number(customerId));
    const room = db.rooms.find((r: any) => r.id === Number(roomId));

    if (!customer || !room) {
      return res.status(404).json({ error: "Not Found", message: "Customer or Room not found" });
    }

    // Check if customer already has an active allocation
    const existingActive = db.allocations.find((a: any) => a.customerId === customer.id && a.status === "ACTIVE");
    if (existingActive) {
      return res.status(400).json({ error: "Bad Request", message: "Customer is already allocated to a room" });
    }

    if (room.availableBeds <= 0 || room.status === "MAINTENANCE") {
      return res.status(400).json({ error: "Bad Request", message: "No available beds in this room" });
    }

    // Assign bed number
    const assignedBedNumber = room.totalBeds - room.availableBeds + 1;

    // Update room availability
    room.availableBeds -= 1;
    if (room.availableBeds === 0) {
      room.status = "FULL";
    }

    const newAllocation: Allocation = {
      id: db.allocations.length + 1,
      customerId: customer.id,
      roomId: room.id,
      checkInDate,
      checkOutDate: null,
      status: "ACTIVE",
      assignedBedNumber
    };

    db.allocations.push(newAllocation);

    // Auto-generate a pending payment for the current month
    const currentMonth = "July";
    const currentYear = 2026;
    const paymentExists = db.payments.some((p: any) => p.customerId === customer.id && p.month === currentMonth && p.year === currentYear);
    if (!paymentExists) {
      const newPayment: Payment = {
        id: db.payments.length + 1,
        customerId: customer.id,
        allocationId: newAllocation.id,
        amount: room.baseRent,
        month: currentMonth,
        year: currentYear,
        paymentDate: null,
        status: "PENDING",
        receiptImageUrl: ""
      };
      db.payments.push(newPayment);
    }

    saveDb(db);
    res.status(201).json(newAllocation);
  });

  app.put("/api/allocations/:id/checkout", (req, res) => {
    const id = Number(req.params.id);
    const allocation = db.allocations.find((a: any) => a.id === id);
    if (!allocation) {
      return res.status(404).json({ error: "Not Found", message: "Allocation not found" });
    }

    if (allocation.status === "CHECKED_OUT") {
      return res.status(400).json({ error: "Bad Request", message: "Already checked out" });
    }

    const room = db.rooms.find((r: any) => r.id === allocation.roomId);
    if (room) {
      room.availableBeds = Math.min(room.totalBeds, room.availableBeds + 1);
      room.status = "AVAILABLE";
    }

    allocation.status = "CHECKED_OUT";
    allocation.checkOutDate = new Date().toISOString().split("T")[0];

    saveDb(db);
    res.json(allocation);
  });

  // ==========================================
  // PAYMENTS (Admin & Customer)
  // ==========================================
  app.get("/api/payments", (req, res) => {
    const list = db.payments.map((p: any) => {
      const customer = db.customers.find((c: any) => c.id === p.customerId);
      const user = customer ? db.users.find((u: any) => u.id === customer.userId) : null;
      const allocation = db.allocations.find((a: any) => a.id === p.allocationId);
      const room = allocation ? db.rooms.find((r: any) => r.id === allocation.roomId) : null;
      return {
        ...p,
        customer: { ...customer, user },
        room
      };
    });
    res.json(list);
  });

  app.post("/api/payments", (req, res) => {
    const { customerId, amount, month, year, status } = req.body;
    if (!customerId || !amount || !month || !year) {
      return res.status(400).json({ error: "Bad Request", message: "Missing required fields" });
    }

    const allocation = db.allocations.find((a: any) => a.customerId === Number(customerId) && a.status === "ACTIVE");
    if (!allocation) {
      return res.status(400).json({ error: "Bad Request", message: "No active room allocation found for this customer" });
    }

    const newPayment: Payment = {
      id: db.payments.length + 1,
      customerId: Number(customerId),
      allocationId: allocation.id,
      amount: Number(amount),
      month,
      year: Number(year),
      paymentDate: status === "PAID" ? new Date().toISOString() : null,
      status: status || "PENDING",
      receiptImageUrl: status === "PAID" ? "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=400" : ""
    };

    db.payments.push(newPayment);
    saveDb(db);
    res.status(201).json(newPayment);
  });

  app.put("/api/payments/:id/status", (req, res) => {
    const id = Number(req.params.id);
    const payment = db.payments.find((p: any) => p.id === id);
    if (!payment) {
      return res.status(404).json({ error: "Not Found", message: "Payment not found" });
    }

    const { status, receiptImageUrl } = req.body;
    if (status) {
      payment.status = status;
      if (status === "PAID") {
        payment.paymentDate = new Date().toISOString();
        payment.receiptImageUrl = receiptImageUrl || "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=400";
      } else {
        payment.paymentDate = null;
      }
    }

    saveDb(db);
    res.json(payment);
  });

  // ==========================================
  // COMPLAINTS (Admin & Customer)
  // ==========================================
  app.get("/api/complaints", (req, res) => {
    const list = db.complaints.map((c: any) => {
      const customer = db.customers.find((cust: any) => cust.id === c.customerId);
      const user = customer ? db.users.find((u: any) => u.id === customer.userId) : null;
      return {
        ...c,
        customer: { ...customer, user }
      };
    });
    res.json(list);
  });

  app.post("/api/complaints", (req, res) => {
    const { customerId, title, description, category } = req.body;
    if (!customerId || !title || !description || !category) {
      return res.status(400).json({ error: "Bad Request", message: "Missing required fields" });
    }

    const newComplaint: Complaint = {
      id: db.complaints.length + 1,
      customerId: Number(customerId),
      title,
      description,
      category,
      status: "PENDING",
      raisedDate: new Date().toISOString(),
      resolvedDate: null
    };

    db.complaints.push(newComplaint);
    saveDb(db);
    res.status(201).json(newComplaint);
  });

  app.put("/api/complaints/:id/status", (req, res) => {
    const id = Number(req.params.id);
    const complaint = db.complaints.find((c: any) => c.id === id);
    if (!complaint) {
      return res.status(404).json({ error: "Not Found", message: "Complaint not found" });
    }

    const { status } = req.body;
    if (status) {
      complaint.status = status;
      if (status === "RESOLVED") {
        complaint.resolvedDate = new Date().toISOString();
      } else {
        complaint.resolvedDate = null;
      }
    }

    saveDb(db);
    res.json(complaint);
  });


  // Serve static assets from build in production, otherwise Vite handles asset pipeline
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`StayEase Server running on http://localhost:${PORT}`);
  });
}

startServer();
