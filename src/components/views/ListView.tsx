import type { ClassSession, Day } from "@/types";
import { Clock, MapPin, CalendarDays, BookOpen } from "lucide-react";

// Helper to deduce end time since the parser sets it to "00:00"
const getEndTime = (startTime: string) => {
  const map: Record<string, string> = {
    "09:00": "10:00",
    "10:00": "11:00",
    "11:00": "12:00",
    "12:00": "13:00",
    "13:30": "14:30",
    "14:30": "15:30",
    "16:00": "17:00",
  };
  return map[startTime] || "TBA";
};

// Helper to format time to 12-hour AM/PM
const formatTime = (time: string) => {
  if (!time || time === "TBA") return time;
  const [h, m] = time.split(":");
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;
  return `${hour12}:${m} ${ampm}`;
};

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

  // 3. Sort days according to dayOrder
  const sortedDays = Object.keys(groupedData).sort(
    (a, b) => dayOrder.indexOf(a as Day) - dayOrder.indexOf(b as Day),
  );

  return (
    <div className="space-y-10">
      {sortedDays.map((day) => (
        <div key={day} className="space-y-5">
          {/* Day Heading Header */}
          <div className="flex items-center gap-3 px-1">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <CalendarDays className="w-5 h-5 text-green-600 dark:text-green-500" />
            </div>
            <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight sticky top-0 bg-transparent py-1">
              {day}
            </h2>
            <div className="h-[2px] flex-grow bg-gradient-to-r from-zinc-200 to-transparent dark:from-zinc-800 ml-4 rounded-full" />
          </div>

          <div className="space-y-3">
            {groupedData[day]
              // Sort classes chronologically within the day
              .sort((a, b) => {
                const parseMins = (t: string) =>
                  parseInt(t.split(":")[0]) * 60 + parseInt(t.split(":")[1]);
                return parseMins(a.startTime) - parseMins(b.startTime);
              })
              .map((cls) => {
                const actualEndTime = getEndTime(cls.startTime);

                return (
                  <div
                    key={cls.id}
                    className="group relative bg-white/60 dark:bg-zinc-900/60 backdrop-blur-md rounded-2xl p-5 border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-lg hover:border-green-300 dark:hover:border-green-800/50 hover:-translate-y-0.5 transition-all duration-300"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-start gap-2">
                          <BookOpen className="w-4 h-4 text-zinc-400 mt-1 shrink-0 group-hover:text-green-600 transition-colors" />
                          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-tight leading-snug">
                            {cls.courseTitle}
                          </h3>
                        </div>

                        <div className="flex flex-wrap gap-3 text-xs text-zinc-600 dark:text-zinc-300 ml-6">
                          <span className="flex items-center gap-1.5 bg-zinc-100 dark:bg-zinc-800/80 px-2.5 py-1 rounded-md font-medium border border-zinc-200 dark:border-zinc-700/50">
                            <Clock className="w-3.5 h-3.5 text-green-600 dark:text-green-500" />
                            {formatTime(cls.startTime)} —{" "}
                            {formatTime(actualEndTime)}
                          </span>
                          <span className="flex items-center gap-1.5 bg-zinc-100 dark:bg-zinc-800/80 px-2.5 py-1 rounded-md font-medium border border-zinc-200 dark:border-zinc-700/50">
                            <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-blue-500" />
                            Room {cls.room}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-zinc-100 dark:border-zinc-800 pt-4 md:pt-0 md:pl-6 min-w-[120px]">
                        <div className="text-left md:text-right w-full">
                          <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-0.5">
                            Instructor
                          </div>
                          <div className="inline-flex items-center justify-center bg-green-50 dark:bg-green-900/20 px-3 py-1 rounded-md border border-green-100 dark:border-green-800/30">
                            <span className="font-mono font-bold text-green-700 dark:text-green-400 text-sm">
                              {cls.teacher}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      ))}

      {data.length === 0 && (
        <div className="text-center py-16 px-4">
          <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <CalendarDays className="w-8 h-8 text-zinc-400" />
          </div>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            No classes scheduled
          </h3>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">
            Try adjusting your filters or uploading a different routine file.
          </p>
        </div>
      )}
    </div>
  );
}
