import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import api from "../../utils/api";
import { RootState } from "../../store";
import { Payment } from "../../types";
import { CreditCard, CheckCircle, Clock, AlertCircle, Image, ArrowUpRight, DollarSign, X } from "lucide-react";
import toast from "react-hot-toast";

export default function CustomerPayments() {
  const { user } = useSelector((state: RootState) => state.auth);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState<Payment | null>(null);
  const [showPayModal, setShowPayModal] = useState(false);

  // Form states for transaction simulation
  const [transactionRef, setTransactionRef] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchMyPayments();
  }, []);

  const fetchMyPayments = async () => {
    try {
      setLoading(true);
      const profileRes = await api.get("/auth/me");
      const customer = profileRes.data.customer;

      if (customer) {
        const paymentRes = await api.get("/payments");
        setPayments(paymentRes.data.filter((p: any) => p.customerId === customer.id));
      }
    } catch (e: any) {
      toast.error("Failed to load your billing history.");
    } finally {
      setLoading(false);
    }
  };

  const openPayModal = (invoice: Payment) => {
    setSelectedInvoice(invoice);
    setTransactionRef("");
    setShowPayModal(true);
  };

  const handleSimulatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;

    try {
      setSubmitting(true);
      // Simulate real file receipt or transaction ID update
      const simulatedReceipt = "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=600";

      await api.put(`/payments/${selectedInvoice.id}/status`, {
        status: "PAID",
        receiptImageUrl: simulatedReceipt
      });

      toast.success(`Payment of ₹${selectedInvoice.amount} for ${selectedInvoice.month} recorded successfully!`);
      setShowPayModal(false);
      setSelectedInvoice(null);
      fetchMyPayments();
    } catch (err: any) {
      toast.error(err.message || "Payment simulation failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Your Rent Ledger</h2>
        <p className="text-slate-500 text-sm">View complete monthly invoices, verify payment receipts, and clear dues instantly.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : payments.length === 0 ? (
        <div className="bg-white rounded-xl py-16 text-center border border-dashed border-slate-300">
          <CreditCard className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 font-medium">You have no recorded rental payments in our systems.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">Invoice Period</th>
                  <th className="px-6 py-4">Due Rent</th>
                  <th className="px-6 py-4">Clearing Date</th>
                  <th className="px-6 py-4">Verification Proof</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Quick Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                {payments.map((p) => {
                  const isPaid = p.status === "PAID";
                  const isOverdue = p.status === "OVERDUE";

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-bold text-slate-900">{p.month} {p.year}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-black text-slate-800">
                        ₹{p.amount.toLocaleString("en-IN")}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-medium">
                        {p.paymentDate ? new Date(p.paymentDate).toLocaleDateString("en-IN", {
                          year: "numeric", month: "short", day: "numeric"
                        }) : <span className="text-slate-300 italic">Uncollected</span>}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs font-medium">
                        {p.receiptImageUrl ? (
                          <a 
                            href={p.receiptImageUrl} 
                            target="_blank" 
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-500 cursor-pointer"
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
                        {!isPaid ? (
                          <button
                            onClick={() => openPayModal(p)}
                            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1 ml-auto cursor-pointer"
                          >
                            Pay Online
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <span className="text-emerald-600 font-bold text-xs inline-flex items-center gap-1 justify-end">
                            <CheckCircle className="h-4 w-4" />
                            Completed
                          </span>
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

      {/* Online Pay Simulation Modal Drawer */}
      {showPayModal && selectedInvoice && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800 text-base">StayEase Secure PG UPI Gateway</h3>
              <button onClick={() => setShowPayModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSimulatePayment} className="p-6 space-y-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Rent Invoice Amount</p>
                <p className="text-3xl font-black text-indigo-600 mt-1">₹{selectedInvoice.amount.toLocaleString("en-IN")}</p>
                <p className="text-xs text-slate-500 mt-2">Billing Month: {selectedInvoice.month} {selectedInvoice.year}</p>
              </div>

              {/* QR Scan Simulation */}
              <div className="flex flex-col items-center py-2 space-y-2 border-y border-dashed border-slate-200">
                <p className="text-2xs font-bold uppercase tracking-wider text-slate-400">Scan to pay via any UPI app</p>
                <div className="h-36 w-36 bg-slate-100 border border-slate-200 rounded-lg flex items-center justify-center">
                  <span className="font-mono text-2xs font-semibold text-slate-500 text-center p-3">STAYEASE_QR_UPI_SIMULATOR</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Simulated Transaction reference (Any ID)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <DollarSign className="h-4.5 w-4.5" />
                  </div>
                  <input
                    type="text"
                    required
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    placeholder="UPI Transaction ID / Ref"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowPayModal(false)}
                  className="flex-1 py-2 px-4 border border-slate-200 text-slate-600 font-semibold text-sm rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-lg shadow-sm transition-colors cursor-pointer"
                >
                  {submitting ? "Processing..." : "Confirm Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
