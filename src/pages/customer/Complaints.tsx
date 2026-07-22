import React, { useState, useEffect } from "react";
import api from "../../utils/api";
import { Complaint } from "../../types";
import { AlertOctagon, Plus, CheckCircle, Clock, Calendar, MessageSquare, X, Filter } from "lucide-react";
import toast from "react-hot-toast";

export default function CustomerComplaints() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("WIFI");
  const [description, setDescription] = useState("");

  useEffect(() => {
    fetchMyComplaints();
  }, []);

  const fetchMyComplaints = async () => {
    try {
      setLoading(true);
      const profileRes = await api.get("/auth/me");
      const customer = profileRes.data.customer;

      if (customer) {
        const complaintRes = await api.get("/complaints");
        setComplaints(complaintRes.data.filter((c: any) => c.customerId === customer.id));
      }
    } catch (e: any) {
      toast.error("Failed to load your raised tickets.");
    } finally {
      setLoading(false);
    }
  };

  const handleRaiseTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) {
      toast.error("Please fill in the ticket title and description.");
      return;
    }

    try {
      const profileRes = await api.get("/auth/me");
      const customer = profileRes.data.customer;

      if (!customer) {
        toast.error("No active resident profile found.");
        return;
      }

      await api.post("/complaints", {
        customerId: customer.id,
        title,
        description,
        category
      });

      toast.success("Support ticket raised successfully!");
      setShowModal(false);
      // Reset form
      setTitle("");
      setDescription("");
      fetchMyComplaints();
    } catch (err: any) {
      toast.error(err.message || "Failed to log complaint.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Your Support Tickets</h2>
          <p className="text-slate-500 text-sm">Raise support requests for WiFi connection issues, cleanings, plumbing, or electrical breakdowns.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-lg shadow-sm hover:shadow-md transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Raise Support Ticket
        </button>
      </div>

      {/* Tickets List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : complaints.length === 0 ? (
        <div className="bg-white rounded-xl py-16 text-center border border-dashed border-slate-300">
          <AlertOctagon className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 font-medium">You haven't logged any support tickets yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {complaints.map((ticket) => {
            const isPending = ticket.status === "PENDING";
            const isInProgress = ticket.status === "IN_PROGRESS";
            const isResolved = ticket.status === "RESOLVED";

            return (
              <div 
                key={ticket.id} 
                className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 font-semibold text-xs tracking-wide">
                      {ticket.category}
                    </span>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${
                      isResolved 
                        ? "bg-emerald-50 text-emerald-600" 
                        : isInProgress 
                        ? "bg-blue-50 text-blue-600" 
                        : "bg-rose-50 text-rose-600"
                    }`}>
                      {isResolved ? <CheckCircle className="h-3.5 w-3.5" /> : isInProgress ? <Clock className="h-3.5 w-3.5" /> : <AlertOctagon className="h-3.5 w-3.5" />}
                      {ticket.status}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-bold text-slate-900 text-base leading-tight">{ticket.title}</h3>
                    <p className="text-slate-500 text-xs leading-relaxed font-medium line-clamp-3">{ticket.description}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-xs text-slate-400 font-medium">
                    <span className="flex items-center gap-1 font-semibold text-slate-500">
                      <MessageSquare className="h-3.5 w-3.5 text-slate-400" />
                      Ticket ID: #{ticket.id}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      Logged: {new Date(ticket.raisedDate).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                </div>

                {isResolved && ticket.resolvedDate && (
                  <div className="mt-4 pt-3 border-t border-slate-100 text-2xs text-emerald-600 font-bold flex items-center gap-1 justify-end">
                    <CheckCircle className="h-3.5 w-3.5" />
                    Resolved on: {new Date(ticket.resolvedDate).toLocaleDateString("en-IN")}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Ticket Modal Form Entry */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800 text-base">File New Support Ticket</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleRaiseTicket} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Issue Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 bg-white rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="WIFI">WiFi & Internet</option>
                  <option value="PLUMBING">Bathroom & Plumbing</option>
                  <option value="ELECTRICAL">Power & Electrical</option>
                  <option value="CLEANING">Room Housekeeping</option>
                  <option value="OTHERS">Others / General</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Brief Title / Topic *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g. WiFi Router not connecting in B-Block"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Detailed Description *</label>
                <textarea
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 h-24 resize-none"
                  placeholder="Explain your problem clearly. Add room details or equipment specs."
                />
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
                  className="flex-1 py-2 px-4 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm rounded-lg shadow-sm transition-colors cursor-pointer"
                >
                  Log Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
