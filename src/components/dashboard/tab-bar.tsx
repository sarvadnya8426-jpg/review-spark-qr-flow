import { DASH_TABS, type DashTab } from "@/lib/dashboard-view";

export function TabBar({ value, onChange }: { value: DashTab; onChange: (tab: DashTab) => void }) {
  return (
    <nav className="dash-tabs" role="tablist" aria-label="Dashboard sections">
      {DASH_TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          id={`tab-${tab.id}`}
          aria-selected={value === tab.id}
          className="dash-tab"
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
