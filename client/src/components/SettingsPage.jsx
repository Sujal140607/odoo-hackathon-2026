import { useState } from "react";
import { Save, ShieldCheck, HelpCircle } from "lucide-react";
import toast from "react-hot-toast";

const rbacData = [
  { role: "Fleet Manager", fleet: "✓", drivers: "✓", trips: "—", fuel: "—", analytics: "✓" },
  { role: "Dispatcher", fleet: "View", drivers: "—", trips: "✓", fuel: "—", analytics: "—" },
  { role: "Safety Officer", fleet: "—", drivers: "✓", trips: "View", fuel: "—", analytics: "—" },
  { role: "Financial Analyst", fleet: "View", drivers: "—", trips: "—", fuel: "✓", analytics: "✓" }
];

const SettingsPage = () => {
  const [depotName, setDepotName] = useState("Gandhinagar Depot GJ4");
  const [currency, setCurrency] = useState("INR (Rs.)");
  const [distanceUnit, setDistanceUnit] = useState("Kilometers");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success("Settings updated successfully!");
    }, 1000);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black tracking-tight text-[var(--text-primary)]">System Settings</h2>
        <p className="text-sm text-[var(--text-secondary)] mt-0.5">Configure operational parameters and review access controls.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* ── Left Side: General Settings ── */}
        <form onSubmit={handleSave} className="lg:col-span-5 bg-[var(--bg-card)] border border-[var(--border)] p-6 rounded-2xl shadow-sm space-y-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)] border-b border-[var(--border)] pb-3">
            General Configuration
          </h3>

          {/* Depot Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-extrabold uppercase text-[var(--text-secondary)] tracking-wider">
              Depot Name
            </label>
            <input
              type="text"
              value={depotName}
              onChange={(e) => setDepotName(e.target.value)}
              className="h-11 px-4 bg-[var(--bg-input)] border border-[var(--border)] rounded-lg text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] transition-all font-medium"
            />
          </div>

          {/* Currency */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-extrabold uppercase text-[var(--text-secondary)] tracking-wider">
              Currency
            </label>
            <input
              type="text"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="h-11 px-4 bg-[var(--bg-input)] border border-[var(--border)] rounded-lg text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] transition-all font-medium"
            />
          </div>

          {/* Distance Unit */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-extrabold uppercase text-[var(--text-secondary)] tracking-wider">
              Distance Unit
            </label>
            <input
              type="text"
              value={distanceUnit}
              onChange={(e) => setDistanceUnit(e.target.value)}
              className="h-11 px-4 bg-[var(--bg-input)] border border-[var(--border)] rounded-lg text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] transition-all font-medium"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSaving}
            className="h-11 px-6 bg-blue-650 hover:bg-blue-750 text-white rounded-lg font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98] cursor-pointer"
          >
            <Save size={16} />
            {isSaving ? "Saving..." : "Save changes"}
          </button>
        </form>

        {/* ── Right Side: RBAC Control Matrix ── */}
        <div className="lg:col-span-7 bg-[var(--bg-card)] border border-[var(--border)] p-6 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3 mb-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-2">
                <ShieldCheck size={18} className="text-blue-500" />
                Role-Based Access (RBAC) Matrix
              </h3>
              <HelpCircle size={16} className="text-[var(--text-muted)] cursor-pointer hover:text-[var(--text-primary)] transition-colors" />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider bg-[var(--bg-input)]/50">
                    <th className="py-3 px-4 rounded-l-lg">Role</th>
                    <th className="py-3 px-4 text-center">Fleet</th>
                    <th className="py-3 px-4 text-center">Drivers</th>
                    <th className="py-3 px-4 text-center">Trips</th>
                    <th className="py-3 px-4 text-center">Fuel/Exp.</th>
                    <th className="py-3 px-4 text-center rounded-r-lg">Analytics</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {rbacData.map((row) => (
                    <tr key={row.role} className="text-sm hover:bg-[var(--bg-card-hover)] transition-colors">
                      <td className="py-4 px-4 font-bold text-[var(--text-primary)]">
                        {row.role}
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          row.fleet === "✓" 
                            ? "bg-green-500/10 text-green-600 dark:text-green-400" 
                            : row.fleet === "View" 
                            ? "bg-blue-500/10 text-blue-600 dark:text-blue-400" 
                            : "text-[var(--text-muted)]"
                        }`}>
                          {row.fleet}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          row.drivers === "✓" 
                            ? "bg-green-500/10 text-green-600 dark:text-green-400" 
                            : row.drivers === "View" 
                            ? "bg-blue-500/10 text-blue-600 dark:text-blue-400" 
                            : "text-[var(--text-muted)]"
                        }`}>
                          {row.drivers}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          row.trips === "✓" 
                            ? "bg-green-500/10 text-green-600 dark:text-green-400" 
                            : row.trips === "View" 
                            ? "bg-blue-500/10 text-blue-600 dark:text-blue-400" 
                            : "text-[var(--text-muted)]"
                        }`}>
                          {row.trips}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          row.fuel === "✓" 
                            ? "bg-green-500/10 text-green-600 dark:text-green-400" 
                            : row.fuel === "View" 
                            ? "bg-blue-500/10 text-blue-600 dark:text-blue-400" 
                            : "text-[var(--text-muted)]"
                        }`}>
                          {row.fuel}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          row.analytics === "✓" 
                            ? "bg-green-500/10 text-green-600 dark:text-green-400" 
                            : row.analytics === "View" 
                            ? "bg-blue-500/10 text-blue-600 dark:text-blue-400" 
                            : "text-[var(--text-muted)]"
                        }`}>
                          {row.analytics}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-8 p-4 bg-[var(--bg-input)] border border-[var(--border)] rounded-xl flex items-center gap-3">
            <div className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-ping" />
            <p className="text-xs text-[var(--text-secondary)] font-medium">
              RBAC rules map directly to interface access constraints during authentication.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
