import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import api from "../../utils/api";
import { RootState } from "../../store";
import { Room, Allocation, Payment, Complaint } from "../../types";
import { Home, Layers, Calendar, CreditCard, AlertOctagon, User, ShieldAlert, BadgeInfo } from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

export default function CustomerDashboard() {
  const { user } = useSelector((state: RootState) => state.auth);
  const [allocation, setAllocation] = useState<Allocation | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCustomerDashboardData();
  }, []);

  const fetchCustomerDashboardData = async () => {
    try {
      setLoading(true);
      // Let's load the logged-in customer's profile, payments, and complaints
      const [profileRes, paymentRes, complaintRes] = await Promise.all([
        api.get("/auth/me"),
        api.get("/payments"),
        api.get("/complaints")
      ]);

      const myUserId = user?.id;
      const customer = profileRes.data.customer;

      if (customer) {
        // Find active allocation for this customer
        const allAllocationsRes = await api.get("/allocations");
        const myActiveAlloc = allAllocationsRes.data.find(
          (a: any) => a.customerId === customer.id && a.status === "ACTIVE"
        );
        setAllocation(myActiveAlloc || null);

        // Filter payments and complaints
        setPayments(paymentRes.data.filter((p: any) => p.customerId === customer.id));
        setComplaints(complaintRes.data.filter((c: any) => c.customerId === customer.id));
      }
    } catch (e: any) {
      toast.error("Failed to load resident dashboard stats.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const unpaidInvoices = payments.filter((p) => p.status !== "PAID");
  const totalUnpaidDues = unpaidInvoices.reduce((acc, p) => acc + p.amount, 0);
  const openComplaintsCount = complaints.filter((c) => c.status !== "RESOLVED").length;

  return (
    <div className="space-y-6">
      {/* Welcome Board */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-md relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="absolute inset-0 opacity-10 bg-radial from-white via-transparent to-transparent pointer-events-none" />
        <div className="space-y-2 z-10">
          <h2 className="text-2xl font-bold tracking-tight">Welcome to StayEase, {user?.name}!</h2>
          <p className="text-slate-300 text-sm">Your digital PG resident console. Track rent schedules, raise maintenance tickets, and update documents.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Allocated Room Details Card */}
        <div className="lg:col-span-2 bg-white rounded-xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                <Home className="h-5 w-5 text-indigo-500" />
                Your Allocated Accomodation
              </h3>
              {allocation ? (
                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-bold uppercase tracking-wider">
                  Active Stay
                </span>
              ) : (
                <span className="px-2.5 py-1 bg-slate-100 text-slate-500 rounded-full text-xs font-bold uppercase tracking-wider">
                  No Room Allocated
                </span>
              )}
            </div>

            {allocation ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5">
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Room Number</p>
                    <p className="text-2xl font-black text-slate-800 mt-1">Room {allocation.room?.roomNumber}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Assigned Bed</p>
                    <p className="text-base font-bold text-slate-700 mt-1">Bed Number #{allocation.assignedBedNumber}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Floor Level</p>
                    <p className="text-base font-bold text-slate-700 mt-1">Floor {allocation.room?.floor}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Sharing Tier & Rent</p>
                    <p className="text-base font-bold text-indigo-600 mt-1 capitalize">
                      {allocation.room?.sharingType.toLowerCase()} Shared (₹{allocation.room?.baseRent}/mo)
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <ShieldAlert className="h-10 w-10 text-slate-400 mx-auto mb-2" />
                <p className="text-slate-500 text-sm font-medium">You don't have an active PG room allocation yet.</p>
                <p className="text-slate-400 text-xs mt-1">Please contact the PG warden/admin to assign your bed.</p>
              </div>
            )}
          </div>

          {allocation && (
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-400 font-medium">
              <Calendar className="h-4 w-4 text-slate-400" />
              Resident Checked In on: <span className="font-semibold text-slate-600">{allocation.checkInDate}</span>
            </div>
          )}
        </div>

        {/* Quick Ledger Widgets */}
        <div className="space-y-6">
          {/* Outstanding Balance */}
          <div className="bg-white rounded-xl p-6 border border-slate-200/80 shadow-xs">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-3">
              <CreditCard className="h-4.5 w-4.5 text-slate-400" />
              Pending Rent Balance
            </h4>
            <p className="text-3xl font-black text-slate-900">₹{totalUnpaidDues.toLocaleString("en-IN")}</p>
            {totalUnpaidDues > 0 ? (
              <div className="mt-4 flex flex-col gap-2">
                <p className="text-xs text-rose-500 font-bold">You have pending rent invoices requiring attention.</p>
                <Link
                  to="/customer/payments"
                  className="w-full text-center py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg tracking-wide transition-colors mt-2"
                >
                  Pay Pending Dues
                </Link>
              </div>
            ) : (
              <p className="text-xs text-emerald-600 font-bold mt-4 flex items-center gap-1">
                <BadgeInfo className="h-3.5 w-3.5" />
                All your monthly bills are cleared!
              </p>
            )}
          </div>

          {/* Logged Tickets */}
          <div className="bg-white rounded-xl p-6 border border-slate-200/80 shadow-xs">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-3">
              <AlertOctagon className="h-4.5 w-4.5 text-slate-400" />
              Open Support Tickets
            </h4>
            <p className="text-3xl font-black text-slate-900">{openComplaintsCount}</p>
            <div className="mt-4 flex flex-col gap-2">
              <p className="text-xs text-slate-500 font-medium">Active issues undergoing maintenance reviews.</p>
              <Link
                to="/customer/complaints"
                className="w-full text-center py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg tracking-wide transition-colors mt-2"
              >
                Raise New Ticket
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
