import React, { useState, useEffect } from "react";
import api from "../../utils/api";
import { Payment, Customer } from "../../types";
import { CreditCard, Plus, Filter, CheckCircle, Clock, AlertCircle, X, DollarSign, Image } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminPayments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form states
  const [customerId, setCustomerId] = useState("");
  const [amount, setAmount] = useState("");
  const [month, setMonth] = useState("July");
  const [year, setYear] = useState(2026);
  const [status, setStatus] = useState<"PAID" | "PENDING">("PENDING");

  // Filters
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    fetchPayments();
    fetchSupportData();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const response = await api.get("/payments");
      setPayments(response.data);
    } catch (e: any) {
      toast.error(e.message || "Failed to load payment history logs.");
    } finally {
      setLoading(false);
    }
  };

  const fetchSupportData = async () => {
    try {
      const response = await api.get("/customers");
      setCustomers(response.data.filter((c: any) => c.status === "ACTIVE"));
    } catch (err: any) {
      console.error("Failed to load active customers for billing", err);
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || !amount) {
      toast.error("Please provide a resident and amount.");
      return;
    }

    try {
      await api.post("/payments", {
        customerId: Number(customerId),
        amount: Number(amount),
        month,
        year: Number(year),
        status
      });
      toast.success("Rent invoice logged successfully!");
      setShowModal(false);
      // Reset form
      setCustomerId("");
      setAmount("");
      fetchPayments();
    } catch (err: any) {
      toast.error(err.message || "Billing creation failed. Verify active allocation.");
    }
  };

  const handleMarkAsPaid = async (id: number) => {
    if (!window.confirm("Verify receipt and mark this rent invoice as PAID?")) {
      return;
    }

    try {
      await api.put(`/payments/${id}/status`, {
        status: "PAID"
      });
      toast.success("Rent collection recorded successfully!");
      fetchPayments();
    } catch (err: any) {
      toast.error(err.message || "Failed to update payment status.");
    }
  };

  const handleMarkAsOverdue = async (id: number) => {
    try {
      await api.put(`/payments/${id}/status`, {
        status: "OVERDUE"
      });
      toast.success("Invoice marked as OVERDUE.");
      fetchPayments();
    } catch (err: any) {
      toast.error(err.message || "Failed to update payment status.");
    }
  };

  // Filter payments
  const filteredPayments = payments.filter(p => {
    if (statusFilter === "ALL") return true;
    return p.status === statusFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">PG Rent Billing & Collection</h2>
          <p className="text-slate-500 text-sm">Create monthly rental invoices, track pending dues, and verify receipts.</p>
        </div>
        <button
          onClick={() => {
            fetchSupportData();
            setShowModal(true);
          }}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-lg shadow-sm hover:shadow-md transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Log Rent Invoice
        </button>
      </div>

      {/* Toolbar Filter */}
      <div className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400" />
          <span className="text-sm font-semibold text-slate-700">Filter Invoices:</span>
        </div>
        <div className="flex gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-slate-50 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Payments</option>
            <option value="PAID">Paid Only</option>
            <option value="PENDING">Pending Collection</option>
            <option value="OVERDUE">Overdue Dues</option>
          </select>
        </div>
      </div>

      {/* Payments Logs List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : filteredPayments.length === 0 ? (
        <div className="bg-white rounded-xl py-16 text-center border border-dashed border-slate-300">
          <CreditCard className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 font-medium">No billing logs found matching selection.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">Resident Info</th>
                  <th className="px-6 py-4">Billing Period</th>
                  <th className="px-6 py-4">Rent Amount</th>
                  <th className="px-6 py-4">Collection Date</th>
                  <th className="px-6 py-4">Receipt Proof</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action Key</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                {filteredPayments.map((p) => {
                  const isPaid = p.status === "PAID";
                  const isOverdue = p.status === "OVERDUE";

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.customer?.user?.profileImageUrl}
                            alt={p.customer?.user?.name}
                            referrerPolicy="no-referrer"
                            className="h-9 w-9 rounded-full object-cover border border-slate-200"
                          />
                          <div>
                            <p className="font-bold text-slate-900">{p.customer?.user?.name}</p>
                            <p className="text-xs text-slate-400 font-medium">Room {p.room?.roomNumber || "N/A"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-semibold text-slate-700">{p.month} {p.year}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-bold text-slate-900">
                        ₹{p.amount.toLocaleString("en-IN")}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-medium">
                        {p.paymentDate ? new Date(p.paymentDate).toLocaleDateString("en-IN", {
                          year: "numeric", month: "short", day: "numeric"
                        }) : <span className="text-slate-300 italic">Not collected</span>}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500">
                        {p.receiptImageUrl ? (
                          <a 
                            href={p.receiptImageUrl} 
                            target="_blank" 
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-500 font-semibold cursor-pointer"
                          >
                            <Image className="h-4 w-4" />
                            View Receipt
                          </a>
                        ) : (
                          <span className="text-slate-300 italic">No receipt proof</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          isPaid 
                            ? "bg-emerald-50 text-emerald-600" 
                            : isOverdue 
                            ? "bg-rose-50 text-rose-600" 
                            : "bg-amber-50 text-amber-600"
                        }`}>
                          {isPaid ? <CheckCircle className="h-3.5 w-3.5" /> : isOverdue ? <AlertCircle className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
                          {p.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        {!isPaid && (
                          <div className="inline-flex gap-2">
                            <button
                              onClick={() => handleMarkAsPaid(p.id)}
                              className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-100 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                            >
                              Log Paid
                            </button>
                            {!isOverdue && (
                              <button
                                onClick={() => handleMarkAsOverdue(p.id)}
                                className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-100 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                              >
                                Overdue
                              </button>
                            )}
                          </div>
                        )}
                        {isPaid && (
                          <span className="text-slate-300 italic text-xs font-semibold">Logged</span>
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

      {/* Invoice Modal Entry */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800 text-base">Generate Monthly Rent Invoice</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleRecordPayment} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Select Resident *</label>
                <select
                  required
                  value={customerId}
                  onChange={(e) => {
                    setCustomerId(e.target.value);
                    // Autofill rent from customer details if found
                    const matched = customers.find(cust => cust.id === Number(e.target.value));
                    if (matched?.allocatedRoom) {
                      setAmount(matched.allocatedRoom.baseRent.toString());
                    }
                  }}
                  className="w-full px-3 py-2 border border-slate-300 bg-white rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Choose Resident --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.user?.name} {c.allocatedRoom ? `(Room ${c.allocatedRoom.roomNumber})` : "(No Room)"}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Rent Amount (INR) *</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <DollarSign className="h-4.5 w-4.5" />
                  </div>
                  <input
                    type="number"
                    required
                    min={0}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g. 8500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Billing Month</label>
                  <select
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 bg-white rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="January">January</option>
                    <option value="February">February</option>
                    <option value="March">March</option>
                    <option value="April">April</option>
                    <option value="May">May</option>
                    <option value="June">June</option>
                    <option value="July">July</option>
                    <option value="August">August</option>
                    <option value="September">September</option>
                    <option value="October">October</option>
                    <option value="November">November</option>
                    <option value="December">December</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Billing Year</label>
                  <input
                    type="number"
                    required
                    min={2026}
                    max={2030}
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Payment Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-300 bg-white rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="PENDING">Pending Collection</option>
                  <option value="PAID">Paid</option>
                </select>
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
                  className="flex-1 py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-lg shadow-sm transition-colors cursor-pointer"
                >
                  Create Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
