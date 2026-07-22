import React, { useState, useEffect } from "react";
import api from "../../utils/api";
import { Allocation, Customer, Room } from "../../types";
import { KeyRound, Plus, LogOut, Calendar, Layers, X, ShieldAlert } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminAllocations() {
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form states
  const [customerId, setCustomerId] = useState("");
  const [roomId, setRoomId] = useState("");
  const [checkInDate, setCheckInDate] = useState(new Date().toISOString().split("T")[0]);

  useEffect(() => {
    fetchAllocations();
    fetchSupportData();
  }, []);

  const fetchAllocations = async () => {
    try {
      setLoading(true);
      const response = await api.get("/allocations");
      setAllocations(response.data);
    } catch (e: any) {
      toast.error(e.message || "Failed to load allocation logs.");
    } finally {
      setLoading(false);
    }
  };

  const fetchSupportData = async () => {
    try {
      const [custRes, roomRes] = await Promise.all([
        api.get("/customers"),
        api.get("/rooms")
      ]);
      setCustomers(custRes.data.filter((c: any) => c.status === "ACTIVE"));
      setRooms(roomRes.data.filter((r: any) => r.status === "AVAILABLE" && r.availableBeds > 0));
    } catch (err: any) {
      console.error("Support data fetch failed", err);
    }
  };

  const handleAllocate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || !roomId || !checkInDate) {
      toast.error("Please fill in all allocation parameters.");
      return;
    }

    try {
      await api.post("/allocations", {
        customerId: Number(customerId),
        roomId: Number(roomId),
        checkInDate
      });
      toast.success("Bed allocated successfully!");
      setShowModal(false);
      // Reset form
      setCustomerId("");
      setRoomId("");
      fetchAllocations();
      fetchSupportData();
    } catch (err: any) {
      toast.error(err.message || "Allocation failed. Please check parameters.");
    }
  };

  const handleCheckout = async (id: number) => {
    if (!window.confirm("Perform checkout operation for this resident? This will mark the bed as vacant.")) {
      return;
    }

    try {
      await api.put(`/allocations/${id}/checkout`);
      toast.success("Checkout processed successfully. Room beds updated.");
      fetchAllocations();
      fetchSupportData();
    } catch (err: any) {
      toast.error(err.message || "Checkout failed.");
    }
  };

  // Customers who do NOT have an active allocation currently
  const unallocatedCustomers = customers.filter(c => {
    const hasActive = allocations.some(a => a.customerId === c.id && a.status === "ACTIVE");
    return !hasActive;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Room & Bed Allocation Logs</h2>
          <p className="text-slate-500 text-sm">Assign available beds, record check-in calendars, and process checkouts.</p>
        </div>
        <button
          onClick={() => {
            fetchSupportData();
            setShowModal(true);
          }}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-lg shadow-sm hover:shadow-md transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          New Allocation
        </button>
      </div>

      {/* Allocation Logs Table */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : allocations.length === 0 ? (
        <div className="bg-white rounded-xl py-16 text-center border border-dashed border-slate-300">
          <KeyRound className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 font-medium">No room allocations exist in system records.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">Resident</th>
                  <th className="px-6 py-4">Assigned Room</th>
                  <th className="px-6 py-4">Bed Number</th>
                  <th className="px-6 py-4">Check-In Date</th>
                  <th className="px-6 py-4">Check-Out Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                {allocations.map((alloc) => {
                  const isActive = alloc.status === "ACTIVE";

                  return (
                    <tr key={alloc.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <img
                            src={alloc.customer?.user?.profileImageUrl}
                            alt={alloc.customer?.user?.name}
                            referrerPolicy="no-referrer"
                            className="h-9 w-9 rounded-full object-cover border border-slate-200"
                          />
                          <div>
                            <p className="font-bold text-slate-900">{alloc.customer?.user?.name}</p>
                            <p className="text-xs text-slate-400 font-medium">{alloc.customer?.user?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                          <Layers className="h-4 w-4 text-slate-400" />
                          Room {alloc.room?.roomNumber}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-xs text-slate-800">
                        Bed #{alloc.assignedBedNumber}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs font-medium text-slate-500">
                        {alloc.checkInDate}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs font-medium text-slate-500">
                        {alloc.checkOutDate || <span className="text-slate-300">--</span>}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          isActive ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"
                        }`}>
                          {alloc.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        {isActive ? (
                          <button
                            onClick={() => handleCheckout(alloc.id)}
                            className="px-2.5 py-1.5 bg-rose-50 border border-rose-100 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <LogOut className="h-3.5 w-3.5" />
                            Checkout
                          </button>
                        ) : (
                          <span className="text-xs text-slate-300 font-semibold italic">Completed</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Allocation Entry Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800 text-base">New Bed Allocation Entry</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAllocate} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Select Customer *</label>
                <select
                  required
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 bg-white rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Choose Resident --</option>
                  {unallocatedCustomers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.user?.name} ({c.user?.phone || c.user?.email})
                    </option>
                  ))}
                </select>
                {unallocatedCustomers.length === 0 && (
                  <p className="text-rose-500 text-2xs mt-1 font-semibold flex items-center gap-1">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    All active customers are already allocated. Create a new customer profile first.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Select Available Room *</label>
                <select
                  required
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 bg-white rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Choose Vacant Room --</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      Room {r.roomNumber} - Floor {r.floor} ({r.sharingType} Shared, {r.availableBeds} beds vacant)
                    </option>
                  ))}
                </select>
                {rooms.length === 0 && (
                  <p className="text-rose-500 text-2xs mt-1 font-semibold flex items-center gap-1">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    No vacant rooms with available beds in stock. Create or update a room first.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Check-In Date *</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Calendar className="h-4.5 w-4.5" />
                  </div>
                  <input
                    type="date"
                    required
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2 px-4 border border-slate-200 text-slate-600 font-semibold text-sm rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={unallocatedCustomers.length === 0 || rooms.length === 0}
                  className="flex-1 py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-lg shadow-sm transition-colors disabled:bg-slate-200 cursor-pointer"
                >
                  Allocate Bed
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
