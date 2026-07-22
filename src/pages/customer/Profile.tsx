import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import api from "../../utils/api";
import { RootState } from "../../store";
import { updateProfileSuccess } from "../../store/authSlice";
import { User, Phone, MapPin, KeyRound, ShieldAlert, BadgeCheck, FileText, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";

export default function CustomerProfile() {
  const { user, customer } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();

  // Form states
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");

  // Password change states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [saving, setSaving] = useState(false);
  const [updatingPass, setUpdatingPass] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone || "");
    }
    if (customer) {
      setAddress(customer.address || "");
      setEmergencyContact(customer.emergencyContact || "");
    }
  }, [user, customer]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      toast.error("Full Name is required.");
      return;
    }

    try {
      setSaving(true);
      const response = await api.put(`/customers/${customer?.id}`, {
        name,
        phone,
        address,
        emergencyContact
      });

      dispatch(updateProfileSuccess({
        user: response.data.user,
        customer: response.data
      }));

      toast.success("Profile records updated successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("All password fields are required.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    try {
      setUpdatingPass(true);
      await api.post("/auth/reset-password", {
        email: user?.email,
        newPassword
      });

      toast.success("Account password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      toast.error(err.message || "Password update failed.");
    } finally {
      setUpdatingPass(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Profile summary card */}
      <div className="bg-white rounded-xl p-6 border border-slate-200/80 shadow-xs h-fit text-center space-y-4">
        <div className="relative inline-block">
          <img 
            src={user?.profileImageUrl} 
            alt={user?.name} 
            className="h-24 w-24 rounded-full mx-auto object-cover border-2 border-indigo-100"
          />
          <span className="absolute bottom-0 right-1 px-2 py-0.5 bg-indigo-600 text-white rounded-full text-3xs font-bold uppercase tracking-wider">
            Resident
          </span>
        </div>
        <div className="space-y-1">
          <h3 className="font-bold text-slate-900 text-lg">{user?.name}</h3>
          <p className="text-xs text-slate-400 font-semibold">{user?.email}</p>
        </div>

        <div className="pt-4 border-t border-slate-100 text-left space-y-3">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
            <BadgeCheck className="h-4.5 w-4.5 text-emerald-500" />
            Verified PG Resident Profile
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
            <FileText className="h-4.5 w-4.5 text-indigo-500" />
            KYC Document: <span className="text-slate-700 font-bold">Aadhaar Verified</span>
          </div>
        </div>
      </div>

      {/* Edit Profile details and change password */}
      <div className="lg:col-span-2 space-y-6">
        {/* Profile details Form */}
        <div className="bg-white rounded-xl p-6 border border-slate-200/80 shadow-xs">
          <h3 className="font-bold text-slate-800 text-base pb-3 border-b border-slate-100 flex items-center gap-2">
            <User className="h-5 w-5 text-indigo-500" />
            Personal Contact Details
          </h3>
          <form onSubmit={handleUpdateProfile} className="pt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Mobile Number</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Phone className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Permanent Residential Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 top-2.5 left-3 flex items-start pointer-events-none text-slate-400">
                  <MapPin className="h-4 w-4" />
                </div>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 h-16 resize-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Emergency Relation Contact Info</label>
              <input
                type="text"
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g. Ram (Father) - +91 9999999900"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-lg shadow-sm tracking-wide transition-colors disabled:bg-slate-300 cursor-pointer"
            >
              {saving ? "Saving changes..." : "Save Profile Details"}
            </button>
          </form>
        </div>

        {/* Change password Form */}
        <div className="bg-white rounded-xl p-6 border border-slate-200/80 shadow-xs">
          <h3 className="font-bold text-slate-800 text-base pb-3 border-b border-slate-100 flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-indigo-500" />
            Security & Authentication Keys
          </h3>
          <form onSubmit={handleChangePassword} className="pt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">New Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={updatingPass}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg shadow-sm tracking-wide transition-colors disabled:bg-slate-300 cursor-pointer"
            >
              {updatingPass ? "Updating security..." : "Change Account Password"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
