import { format, parseISO } from "date-fns";
import { Activity as ActivityIcon } from "lucide-react";
import { useGetDashboard, getGetDashboardQueryKey } from "@workspace/api-client-react";

export default function ActivityPage() {
  const { data: dashboard, isLoading } = useGetDashboard({
    query: { queryKey: getGetDashboardQueryKey() },
  });

  return (
    <div className="flex flex-col h-[calc(100dvh-4rem)] md:h-full overflow-hidden">
      <div className="flex-none px-4 pt-6 pb-4 border-b border-border/50">
        <h1 className="text-2xl font-display font-bold">Activity</h1>
        <p className="text-sm text-muted-foreground mt-1">Recent band events and actions</p>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
        {isLoading && (
          <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
            Loading…
          </div>
        )}
        {dashboard?.recentActivity.map((a) => (
          <div key={a.id} className="flex items-start gap-3 py-3 border-b border-border/30 last:border-0">
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
              <ActivityIcon className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm">
                <span className="font-semibold text-foreground">{a.actorName}</span>{" "}
                <span className="text-muted-foreground">{a.action}</span>{" "}
                {a.entityName && (
                  <span className="font-medium text-foreground">{a.entityName}</span>
                )}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {format(parseISO(a.createdAt), "MMM d, h:mm a")}
              </p>
            </div>
          </div>
        ))}
        {!isLoading && (!dashboard?.recentActivity || dashboard.recentActivity.length === 0) && (
          <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
            No activity yet.
          </div>
        )}
      </div>
    </div>
  );
}
