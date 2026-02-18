import type { ClassSession, Day } from "@/types";
import { Clock, MapPin, CalendarDays } from "lucide-react";

export function ListView({ data }: { data: ClassSession[] }) {
  // 1. Define the chronological order of days
  const dayOrder: Day[] = [
    "Saturday",
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
  ];

  // 2. Group data by day
  const groupedData = data.reduce(
    (acc, cls) => {
      const day = cls.day;
      if (!acc[day]) acc[day] = [];
      acc[day].push(cls);
      return acc;
    },
    {} as Record<string, ClassSession[]>,
  );

  // 3. Sort days according to dayOrder and sort classes within those days by time
  const sortedDays = Object.keys(groupedData).sort(
    (a, b) => dayOrder.indexOf(a as Day) - dayOrder.indexOf(b as Day),
  );

  return (
    <div className="space-y-8">
      {sortedDays.map((day) => (
        <div key={day} className="space-y-4">
          {/* Day Heading Header */}
          <div className="flex items-center gap-2 px-1">
            <CalendarDays className="w-5 h-5 text-green-600" />
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 sticky top-0 bg-transparent py-1">
              {day}
            </h2>
            <div className="h-[1px] flex-grow bg-zinc-200 dark:bg-zinc-800 ml-2" />
          </div>

          <div className="space-y-3">
            {groupedData[day]
              .sort((a, b) => a.startTime.localeCompare(b.startTime))
              .map((cls) => (
                <div
                  key={cls.id}
                  className="group relative bg-white dark:bg-zinc-900 rounded-xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h3 className="font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-tight">
                        {cls.courseTitle}
                      </h3>
                      <div className="flex flex-wrap gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded-md">
                          <Clock className="w-3 h-3 text-green-600" />
                          {cls.startTime} — {cls.endTime}
                        </span>
                        <span className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded-md">
                          <MapPin className="w-3 h-3 text-green-600" />
                          Room: {cls.room}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-zinc-100 dark:border-zinc-800 pt-3 md:pt-0 md:pl-4">
                      <div className="text-right">
                        <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                          Instructor
                        </div>
                        <div className="font-mono font-bold text-green-700 dark:text-green-400">
                          {cls.teacher}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      ))}

      {data.length === 0 && (
        <div className="text-center py-12 text-zinc-500">
          No classes found for this selection.
        </div>
      )}
    </div>
  );
}
