import { useState } from "react";
import { useGetAllCalendarEvents, getGetAllCalendarEventsQueryKey } from "@workspace/api-client-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, parseISO, isToday } from "date-fns";
import { ChevronLeft, ChevronRight, CircleDot } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  // Format for API param: YYYY-MM
  const monthParam = format(currentDate, "yyyy-MM");

  const { data: events, isLoading } = useGetAllCalendarEvents(
    { month: monthParam },
    { query: { queryKey: getGetAllCalendarEventsQueryKey({ month: monthParam }) } }
  );

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  const goToToday = () => setCurrentDate(new Date());

  const getEventsForDay = (date: Date) => {
    if (!events) return [];
    return events.filter(e => isSameDay(parseISO(e.startAt), date));
  };

  const getEventColorClass = (type: string) => {
    switch (type) {
      case 'gig': return 'bg-primary border-primary text-primary-foreground';
      case 'band': return 'bg-secondary border-secondary text-secondary-foreground';
      case 'private': return 'bg-muted-foreground/30 border-muted-foreground/50 text-foreground';
      default: return 'bg-muted border-border text-foreground';
    }
  };

  const getEventDotClass = (type: string) => {
    switch (type) {
      case 'gig': return 'bg-primary';
      case 'band': return 'bg-secondary';
      case 'private': return 'bg-muted-foreground';
      default: return 'bg-muted';
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 animate-in fade-in duration-500 pb-24 h-full flex flex-col">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">Schedule</h1>
          <p className="text-sm text-muted-foreground mt-1">Master calendar for all engagements.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={goToToday} className="h-9">Today</Button>
          <div className="flex items-center bg-card border border-border rounded-md overflow-hidden">
            <Button variant="ghost" size="icon" onClick={prevMonth} className="h-9 w-9 rounded-none hover:bg-muted">
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <div className="px-4 font-medium text-sm w-32 text-center">
              {format(currentDate, "MMMM yyyy")}
            </div>
            <Button variant="ghost" size="icon" onClick={nextMonth} className="h-9 w-9 rounded-none hover:bg-muted">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-primary" /> Gigs</span>
        <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-secondary" /> Band Events</span>
        <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-muted-foreground/50" /> Private</span>
      </div>

      {isLoading ? (
        <Skeleton className="flex-1 w-full rounded-xl min-h-[500px]" />
      ) : (
        <Card className="flex-1 overflow-hidden border-border/50 bg-card/50 flex flex-col">
          <div className="grid grid-cols-7 border-b border-border bg-muted/30">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="p-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {day}
              </div>
            ))}
          </div>
          
          <div className="flex-1 grid grid-cols-7 auto-rows-fr">
            {/* Empty cells for offset */}
            {Array.from({ length: monthStart.getDay() }).map((_, i) => (
              <div key={`empty-${i}`} className="border-r border-b border-border/50 bg-card/20 p-2 min-h-[80px] md:min-h-[120px]" />
            ))}
            
            {/* Days */}
            {daysInMonth.map(date => {
              const dayEvents = getEventsForDay(date);
              const isCurrentDay = isToday(date);
              
              return (
                <div 
                  key={date.toISOString()} 
                  className={cn(
                    "border-r border-b border-border/50 p-1 md:p-2 min-h-[80px] md:min-h-[120px] transition-colors hover:bg-accent/10 relative",
                    isCurrentDay && "bg-primary/5"
                  )}
                >
                  <div className="flex justify-between items-start mb-1 md:mb-2">
                    <span className={cn(
                      "inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium md:text-sm md:w-8 md:h-8",
                      isCurrentDay ? "bg-primary text-primary-foreground font-bold shadow-md shadow-primary/20" : "text-muted-foreground"
                    )}>
                      {format(date, "d")}
                    </span>
                  </div>
                  
                  {/* Mobile dots */}
                  <div className="md:hidden flex flex-wrap gap-1 mt-1 justify-center">
                    {dayEvents.slice(0, 3).map(e => (
                      <div key={e.id} className={cn("w-2 h-2 rounded-full", getEventDotClass(e.calendarType))} />
                    ))}
                    {dayEvents.length > 3 && <div className="w-2 h-2 rounded-full bg-muted flex items-center justify-center text-[8px]">+</div>}
                  </div>

                  {/* Desktop blocks */}
                  <div className="hidden md:flex flex-col gap-1 mt-1">
                    {dayEvents.slice(0, 4).map(e => (
                      <div 
                        key={e.id} 
                        className={cn(
                          "text-[10px] md:text-xs px-1.5 py-1 rounded truncate border",
                          getEventColorClass(e.calendarType)
                        )}
                        title={e.title}
                      >
                        {format(parseISO(e.startAt), "h:mm a")} {e.title}
                      </div>
                    ))}
                    {dayEvents.length > 4 && (
                      <div className="text-[10px] text-muted-foreground font-medium pl-1">
                        +{dayEvents.length - 4} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            
            {/* Empty cells for end offset */}
            {Array.from({ length: 6 - monthEnd.getDay() }).map((_, i) => (
              <div key={`empty-end-${i}`} className="border-r border-b border-border/50 bg-card/20 p-2 min-h-[80px] md:min-h-[120px]" />
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}