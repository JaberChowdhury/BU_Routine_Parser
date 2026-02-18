import { ClassSession } from "@/types";
import { Clock, MapPin, User, Users } from "lucide-react";

export function ListView({ data }: { data: ClassSession[] }) {
  const sortedData = [...data].sort((a, b) =>
    a.startTime.localeCompare(b.startTime),
  );

  return (
    <div className="space-y-3">
      {sortedData.map((cls) => (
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
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-green-600" />
                  {cls.startTime} — {cls.endTime}
                </span>
                <span className="flex items-center gap-1">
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
  );
}
