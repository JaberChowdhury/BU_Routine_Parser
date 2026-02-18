import { useMemo } from "react";
import {
  BookOpen,
  Calendar,
  MapPin,
  Users,
  Clock,
  ArrowDownCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClassSession, Department, Day } from "@/types";

interface MasterViewProps {
  data: ClassSession[];
}

export function MasterView({ data }: MasterViewProps) {
  // 1. Group Data Logic
  const groupedData = useMemo(() => {
    const groups: Record<string, Record<string, ClassSession[]>> = {};
    const depts: Department[] = ["CSE", "EEE", "English", "BBA", "General"];
    const days: Day[] = [
      "Saturday",
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
    ];

    data.forEach((session) => {
      const dept = session.department || "General";
      if (!groups[dept]) groups[dept] = {};
      if (!groups[dept][session.day]) groups[dept][session.day] = [];
      groups[dept][session.day].push(session);
    });

    const activeDepts = depts.filter(
      (d) => groups[d] && Object.keys(groups[d]).length > 0,
    );

    return { groups, activeDepts, days };
  }, [data]);

  const scrollToDept = (dept: string) => {
    const element = document.getElementById(`dept-${dept}`);
    if (element) {
      // Offset for the sticky headers (Header 64px + Nav 50px + Padding 20px)
      const y = element.getBoundingClientRect().top + window.scrollY - 140;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  if (data.length === 0)
    return (
      <div className="text-center py-10 text-zinc-400">
        No routine data available.
      </div>
    );

  return (
    <div className="flex flex-col gap-6 pb-20">
      {/* --- STICKY QUICK NAV BAR ---
          top-16 accounts for the Main App Header (h-16)
      */}
      <div className="sticky top-16 z-40 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-xl border-b border-zinc-200 dark:border-zinc-800 py-3 -mx-4 px-4 shadow-sm">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar max-w-7xl mx-auto">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mr-2 flex items-center gap-1 shrink-0">
            <ArrowDownCircle className="w-3.5 h-3.5" /> Jump to:
          </span>
          {groupedData.activeDepts.map((dept) => (
            <Button
              key={dept}
              variant="outline"
              size="sm"
              onClick={() => scrollToDept(dept)}
              className="h-7 text-xs px-3 rounded-full bg-zinc-50 dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 hover:bg-green-500 hover:text-white hover:border-green-600 transition-all whitespace-nowrap"
            >
              {dept}
            </Button>
          ))}
        </div>
      </div>

      {/* --- CONTENT --- */}
      <div className="space-y-12">
        {groupedData.activeDepts.map((dept) => {
          const deptDays = groupedData.groups[dept];

          return (
            <div
              key={dept}
              id={`dept-${dept}`}
              className="space-y-6 animate-in fade-in duration-700"
            >
              {/* Department Title */}
              <div className="flex items-center gap-4 pb-4 border-b-2 border-zinc-200 dark:border-zinc-800">
                <div className="h-12 w-12 rounded-xl bg-zinc-900 dark:bg-white flex items-center justify-center text-white dark:text-black shadow-lg shadow-zinc-900/10">
                  <BookOpen className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                    {dept}
                  </h2>
                  <p className="text-sm text-zinc-500 font-medium">
                    {Object.values(deptDays).flat().length} Classes Total
                  </p>
                </div>
              </div>

              {/* Days Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {groupedData.days.map((day) => {
                  const classes = deptDays[day];
                  if (!classes || classes.length === 0) return null;

                  const sortedClasses = classes.sort((a, b) =>
                    a.startTime.localeCompare(b.startTime),
                  );

                  return (
                    <div
                      key={day}
                      className="flex flex-col rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-sm hover:shadow-md transition-shadow group"
                    >
                      {/* Day Header */}
                      <div className="bg-zinc-50/80 dark:bg-zinc-950/80 px-4 py-3 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center group-hover:bg-green-50/50 dark:group-hover:bg-green-900/10 transition-colors">
                        <span className="font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-green-600" /> {day}
                        </span>
                        <Badge
                          variant="secondary"
                          className="text-[10px] h-5 px-1.5 bg-white dark:bg-zinc-800 shadow-sm border border-zinc-200 dark:border-zinc-700"
                        >
                          {classes.length}
                        </Badge>
                      </div>

                      {/* Class List */}
                      <div className="flex-1 p-3 space-y-2">
                        {sortedClasses.map((cls) => (
                          <div
                            key={cls.id}
                            className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800/50 border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700 transition-all"
                          >
                            {/* Time Pill */}
                            <div className="shrink-0 flex flex-col items-center justify-center w-12 py-1 bg-zinc-100 dark:bg-zinc-800 rounded text-[10px] font-mono font-medium text-zinc-600 dark:text-zinc-400">
                              <span>
                                {cls.startTime.split(":")[0]}:
                                {cls.startTime.split(":")[1]}
                              </span>
                            </div>

                            <div className="space-y-0.5 w-full overflow-hidden">
                              <div
                                className="font-bold text-xs text-zinc-800 dark:text-zinc-200 truncate"
                                title={cls.courseTitle}
                              >
                                {cls.courseTitle}
                              </div>
                              <div className="flex justify-between items-center text-[10px] text-zinc-500">
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3 h-3" /> {cls.room}
                                </span>
                                <span className="font-mono text-green-700 dark:text-green-400 font-bold bg-green-50 dark:bg-green-900/20 px-1.5 rounded">
                                  {cls.teacher}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
