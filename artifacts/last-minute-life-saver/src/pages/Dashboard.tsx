import StatCard from "../components/StatCard";
import TodaysSchedule from "../components/TodaysSchedule";
import HighRiskTasks from "../components/HighRiskTasks";
import AIRecommendations from "../components/AIRecommendations";
import UpcomingDeadlines from "../components/UpcomingDeadlines";
import RecentActivity from "../components/RecentActivity";
import { stats } from "../data/dummy";

export default function Dashboard() {
  return (
    <div className="space-y-6">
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
    </div>
  );
}
