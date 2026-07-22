import { useState, useEffect } from "react";
import api from "../../utils/api";
import { Complaint } from "../../types";
import { AlertOctagon, Filter, CheckCircle, Clock, PlayCircle, Calendar, MessageSquare, X } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const response = await api.get("/complaints");
      setComplaints(response.data);
    } catch (e: any) {
      toast.error(e.message || "Failed to load support tickets.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: number, status: "PENDING" | "IN_PROGRESS" | "RESOLVED") => {
    try {
      await api.put(`/complaints/${id}/status`, { status });
      toast.success(`Ticket marked as ${status}!`);
      fetchComplaints();
    } catch (err: any) {
      toast.error(err.message || "Failed to update complaint ticket.");
    }
  };

  // Filters logic
  const filteredComplaints = complaints.filter(c => {
    if (statusFilter === "ALL") return true;
    return c.status === statusFilter;
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">PG Support & Maintenance Hub</h2>
        <p className="text-slate-500 text-sm">Monitor issues logged by residents, dispatch technicians, and track resolution timelines.</p>
      </div>

      {/* Toolbar Filters */}
      <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400" />
          <span className="text-sm font-semibold text-slate-700">Filter Tickets:</span>
        </div>
        <div className="flex gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-slate-50 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Complaints</option>
            <option value="PENDING">Pending Action</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved Tickets</option>
          </select>
        </div>
      </div>

      {/* Tickets List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : filteredComplaints.length === 0 ? (
        <div className="bg-white rounded-xl py-16 text-center border border-dashed border-slate-300">
          <AlertOctagon className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 font-medium">No complaints are currently logged in selection.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredComplaints.map((ticket) => {
            const isPending = ticket.status === "PENDING";
            const isInProgress = ticket.status === "IN_PROGRESS";
            const isResolved = ticket.status === "RESOLVED";

            return (
              <div 
                key={ticket.id} 
                className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Category and status pill */}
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

                  {/* Title & Description */}
                  <div className="space-y-1.5">
                    <h3 className="font-bold text-slate-900 text-base leading-tight">{ticket.title}</h3>
                    <p className="text-slate-500 text-xs leading-relaxed font-medium line-clamp-3">{ticket.description}</p>
                  </div>

                  {/* Creator Profile & Date */}
                  <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-xs text-slate-400 font-medium">
                    <div className="flex items-center gap-2">
                      <img 
                        src={ticket.customer?.user?.profileImageUrl} 
                        alt="customer" 
                        className="h-6 w-6 rounded-full object-cover border border-slate-200"
                      />
                      <span>{ticket.customer?.user?.name} (Room #{ticket.customer?.allocatedRoom?.roomNumber || "N/A"})</span>
                    </div>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(ticket.raisedDate).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                </div>

                {/* Operations Key Actions */}
                {!isResolved && (
                  <div className="mt-5 pt-4 border-t border-slate-100 flex gap-2.5 justify-end">
                    {isPending && (
                      <button
                        onClick={() => handleUpdateStatus(ticket.id, "IN_PROGRESS")}
                        className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-100 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <PlayCircle className="h-3.5 w-3.5" />
                        In Progress
                      </button>
                    )}
                    <button
                      onClick={() => handleUpdateStatus(ticket.id, "RESOLVED")}
                      className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-100 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <CheckCircle className="h-3.5 w-3.5" />
                      Mark Resolved
                    </button>
                  </div>
                )}
                {isResolved && ticket.resolvedDate && (
                  <div className="mt-5 pt-4 border-t border-slate-100 text-2xs text-emerald-600 font-bold flex items-center gap-1 justify-end">
                    <CheckCircle className="h-3.5 w-3.5" />
                    Resolved on {new Date(ticket.resolvedDate).toLocaleDateString("en-IN", {
                      year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
