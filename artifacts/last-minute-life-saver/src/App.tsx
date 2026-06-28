import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import StatCard from "./components/StatCard";
import TodaysSchedule from "./components/TodaysSchedule";
import HighRiskTasks from "./components/HighRiskTasks";
import AIRecommendations from "./components/AIRecommendations";
import UpcomingDeadlines from "./components/UpcomingDeadlines";
import RecentActivity from "./components/RecentActivity";
import { stats } from "./data/dummy";

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar />

      <div className="flex-1 flex flex-col ml-64 min-h-screen">
        <Navbar />

        <main className="flex-1 p-6 space-y-6 overflow-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat) => (
              <StatCard key={stat.id} {...stat} />
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <TodaysSchedule />
            </div>
            <div>
              <HighRiskTasks />
            </div>
          </div>

          <AIRecommendations />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <UpcomingDeadlines />
            <RecentActivity />
          </div>
        </main>
      </div>
    </div>
  );
}
