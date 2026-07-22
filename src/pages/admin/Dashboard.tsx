import { useState, useEffect } from "react";
import api from "../../utils/api";
import { DashboardStats, ChartData } from "../../types";
import { 
  Users, 
  BedDouble, 
  DollarSign, 
  AlertOctagon, 
  TrendingUp, 
  PieChart as PieIcon, 
  Activity,
  ArrowUpRight
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import toast from "react-hot-toast";

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [charts, setCharts] = useState<ChartData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await api.get("/dashboard/stats");
      setStats(response.data.stats);
      setCharts(response.data.charts);
    } catch (e: any) {
      toast.error(e.message || "Failed to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const statCards = [
    {
      name: "Active Customers",
      value: stats?.totalCustomers ?? 0,
      sub: "Currently Checked In",
      icon: Users,
      color: "from-blue-500 to-indigo-600",
      bgLight: "bg-blue-50"
    },
    {
      name: "Occupancy Rate",
      value: `${stats?.occupancyPercentage ?? 0}%`,
      sub: `${stats?.occupiedBeds ?? 0} of ${stats?.totalBeds ?? 0} Beds Full`,
      icon: BedDouble,
      color: "from-emerald-500 to-teal-600",
      bgLight: "bg-emerald-50"
    },
    {
      name: "Pending Dues",
      value: `₹${(stats?.pendingDues ?? 0).toLocaleString("en-IN")}`,
      sub: "July 2026 Collection",
      icon: DollarSign,
      color: "from-amber-500 to-orange-600",
      bgLight: "bg-amber-50"
    },
    {
      name: "Open Complaints",
      value: stats?.openComplaints ?? 0,
      sub: "Awaiting Action",
      icon: AlertOctagon,
      color: "from-rose-500 to-red-600",
      bgLight: "bg-rose-50"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-md relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="absolute inset-0 opacity-10 bg-radial from-white via-transparent to-transparent pointer-events-none" />
        <div className="space-y-2 z-10">
          <h2 className="text-2xl font-bold tracking-tight">StayEase Command Center</h2>
          <p className="text-slate-300 text-sm">Real-time occupancy metrics, automated billing logs, and maintenance logs.</p>
        </div>
        <button 
          onClick={fetchDashboardData}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-xs font-semibold tracking-wider transition-colors z-10 flex items-center gap-1.5 cursor-pointer"
        >
          Refresh Stats
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="bg-white rounded-xl p-6 border border-slate-200/80 shadow-xs flex items-center gap-5 hover:shadow-md transition-shadow">
              <div className={`p-4 rounded-xl ${card.bgLight} text-slate-800`}>
                <Icon className="h-6 w-6 text-indigo-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{card.name}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{card.value}</p>
                <p className="text-xs text-slate-500 mt-1 truncate">{card.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Revenue Chart */}
        <div className="bg-white rounded-xl p-6 border border-slate-200/80 shadow-xs">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Financial History</h3>
              <p className="text-base font-bold text-slate-800 mt-1">Monthly Revenue Trend (INR)</p>
            </div>
            <span className="p-2 bg-slate-50 border border-slate-100 rounded-lg text-slate-500">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts?.monthlyRevenue || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0f172a", borderRadius: "8px", border: "none" }}
                  labelStyle={{ color: "#94a3b8", fontWeight: "bold" }}
                  itemStyle={{ color: "#fff" }}
                  formatter={(value: any) => [`₹${value.toLocaleString("en-IN")}`, "Revenue"]}
                />
                <Area type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Occupancy Trends Line Chart */}
        <div className="bg-white rounded-xl p-6 border border-slate-200/80 shadow-xs">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Capacity Metrics</h3>
              <p className="text-base font-bold text-slate-800 mt-1">Bed Occupancy Trends (%)</p>
            </div>
            <span className="p-2 bg-slate-50 border border-slate-100 rounded-lg text-slate-500">
              <Activity className="h-4 w-4" />
            </span>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts?.occupancyTrends || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0f172a", borderRadius: "8px", border: "none" }}
                  labelStyle={{ color: "#94a3b8", fontWeight: "bold" }}
                  itemStyle={{ color: "#34d399" }}
                  formatter={(value: any) => [`${value}%`, "Occupancy Rate"]}
                />
                <Line type="monotone" dataKey="occupancy" stroke="#059669" strokeWidth={3} dot={{ stroke: "#059669", strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
