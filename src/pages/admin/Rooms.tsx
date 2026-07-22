import React, { useState, useEffect } from "react";
import api from "../../utils/api";
import { Room } from "../../types";
import { BedDouble, Plus, Trash2, Edit2, Filter, AlertTriangle, Layers, X } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminRooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);

  // Form states
  const [roomNumber, setRoomNumber] = useState("");
  const [floor, setFloor] = useState(1);
  const [sharingType, setSharingType] = useState<"SINGLE" | "DOUBLE" | "TRIPLE">("SINGLE");
  const [baseRent, setBaseRent] = useState("");
  const [totalBeds, setTotalBeds] = useState(1);
  const [status, setStatus] = useState<"AVAILABLE" | "FULL" | "MAINTENANCE">("AVAILABLE");

  // Filters
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sharingFilter, setSharingFilter] = useState("ALL");

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const response = await api.get("/rooms");
      setRooms(response.data);
    } catch (e: any) {
      toast.error(e.message || "Failed to load rooms list.");
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingRoom(null);
    setRoomNumber("");
    setFloor(1);
    setSharingType("SINGLE");
    setBaseRent("");
    setTotalBeds(1);
    setStatus("AVAILABLE");
    setShowModal(true);
  };

  const openEditModal = (room: Room) => {
    setEditingRoom(room);
    setRoomNumber(room.roomNumber);
    setFloor(room.floor);
    setSharingType(room.sharingType);
    setBaseRent(room.baseRent.toString());
    setTotalBeds(room.totalBeds);
    setStatus(room.status);
    setShowModal(true);
  };

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomNumber || !baseRent) {
      toast.error("Please fill in all fields.");
      return;
    }

    const payload = {
      roomNumber,
      floor: Number(floor),
      sharingType,
      baseRent: Number(baseRent),
      totalBeds: Number(totalBeds),
      status
    };

    try {
      if (editingRoom) {
        await api.put(`/rooms/${editingRoom.id}`, payload);
        toast.success("Room updated successfully!");
      } else {
        await api.post("/rooms", payload);
        toast.success("New room registered successfully!");
      }
      setShowModal(false);
      fetchRooms();
    } catch (err: any) {
      toast.error(err.message || "Failed to save room details.");
    }
  };

  const handleDeleteRoom = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this room? This action is irreversible.")) {
      return;
    }

    try {
      await api.delete(`/rooms/${id}`);
      toast.success("Room removed successfully.");
      fetchRooms();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete room.");
    }
  };

  // Filter logic
  const filteredRooms = rooms.filter(room => {
    const matchesStatus = statusFilter === "ALL" || room.status === statusFilter;
    const matchesSharing = sharingFilter === "ALL" || room.sharingType === sharingFilter;
    return matchesStatus && matchesSharing;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Room Inventory & Configuration</h2>
          <p className="text-slate-500 text-sm">Add, configure sharing tiers, and monitor bed assignments.</p>
        </div>
        <button
          onClick={openAddModal}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-lg shadow-sm hover:shadow-md transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add New Room
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400" />
          <span className="text-sm font-semibold text-slate-700">Filter By:</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-slate-50 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="AVAILABLE">Available Only</option>
            <option value="FULL">Fully Occupied</option>
            <option value="MAINTENANCE">Under Maintenance</option>
          </select>

          <select
            value={sharingFilter}
            onChange={(e) => setSharingFilter(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-slate-50 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Sharing Tiers</option>
            <option value="SINGLE">Single Sharing</option>
            <option value="DOUBLE">Double Sharing</option>
            <option value="TRIPLE">Triple Sharing</option>
          </select>
        </div>
      </div>

      {/* Rooms List Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="bg-white rounded-xl py-16 text-center border border-dashed border-slate-300">
          <BedDouble className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 font-medium">No matching rooms found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRooms.map((room) => {
            const isAvailable = room.status === "AVAILABLE";
            const isMaintenance = room.status === "MAINTENANCE";

            return (
              <div 
                key={room.id}
                className="bg-white border border-slate-200/80 rounded-xl shadow-xs overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                {/* Header card with status badge */}
                <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg">
                      <Layers className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800">Room {room.roomNumber}</h3>
                      <p className="text-xs text-slate-400 font-medium">Floor {room.floor}</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    isMaintenance 
                      ? "bg-rose-50 text-rose-600" 
                      : room.status === "FULL"
                      ? "bg-amber-50 text-amber-600"
                      : "bg-emerald-50 text-emerald-600"
                  }`}>
                    {room.status}
                  </span>
                </div>

                {/* Info block */}
                <div className="p-5 flex-1 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-slate-400 font-semibold uppercase">Rent Plan</p>
                      <p className="text-lg font-bold text-slate-800 mt-0.5">₹{room.baseRent.toLocaleString("en-IN")}/mo</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-semibold uppercase">Room Category</p>
                      <p className="text-sm font-semibold text-slate-800 mt-1 capitalize">{room.sharingType.toLowerCase()}</p>
                    </div>
                  </div>

                  {/* Bed Meter */}
                  <div>
                    <div className="flex justify-between items-center text-xs font-semibold text-slate-500 mb-1">
                      <span>Bed Vacancies</span>
                      <span>{room.availableBeds} / {room.totalBeds} Vacant</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${
                          room.availableBeds === 0 
                            ? "bg-amber-500" 
                            : isMaintenance
                            ? "bg-rose-400"
                            : "bg-emerald-500"
                        }`} 
                        style={{ width: `${((room.totalBeds - room.availableBeds) / room.totalBeds) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Footer action keys */}
                <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-2.5">
                  <button 
                    onClick={() => openEditModal(room)}
                    className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-lg transition-colors cursor-pointer"
                    title="Edit Room Config"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => handleDeleteRoom(room.id)}
                    className="p-1.5 hover:bg-rose-50 text-rose-500 rounded-lg transition-colors cursor-pointer"
                    title="Remove Room"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Drawer */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800 text-base">
                {editingRoom ? "Edit Room Configuration" : "Register New PG Room"}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveRoom} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Room Number *</label>
                <input
                  type="text"
                  required
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g. 101, 203B"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Floor Level</label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={10}
                    value={floor}
                    onChange={(e) => setFloor(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Total Beds</label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={10}
                    value={totalBeds}
                    onChange={(e) => setTotalBeds(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Sharing Category</label>
                  <select
                    value={sharingType}
                    onChange={(e) => setSharingType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 bg-white rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="SINGLE">Single Sharing</option>
                    <option value="DOUBLE">Double Sharing</option>
                    <option value="TRIPLE">Triple Sharing</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Base Rent (INR/mo) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={baseRent}
                    onChange={(e) => setBaseRent(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g. 8500"
                  />
                </div>
              </div>

              {editingRoom && (
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Maintenance Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 bg-white rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="AVAILABLE">Available</option>
                    <option value="FULL">Fully Booked</option>
                    <option value="MAINTENANCE">Under Maintenance</option>
                  </select>
                </div>
              )}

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
                  className="flex-1 py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-lg shadow-sm transition-colors cursor-pointer"
                >
                  {editingRoom ? "Save Changes" : "Register Room"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
