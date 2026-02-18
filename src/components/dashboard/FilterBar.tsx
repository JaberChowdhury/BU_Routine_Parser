import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { GlassCard } from "@/components/ui/glass-card";
import { TeacherSearch } from "@/components/TeacherSearch";

interface FilterBarProps {
  department: string;
  setDepartment: (val: string) => void;
  batch: string;
  setBatch: (val: string) => void;
  shift: string;
  setShift: (val: string) => void;
  teacherFilter: string;
  setTeacherFilter: (val: string) => void;
  availableBatches: string[];
  availableTeachers: string[];
  onReset: () => void;
}

export function FilterBar({
  department,
  setDepartment,
  batch,
  setBatch,
  shift,
  setShift,
  teacherFilter,
  setTeacherFilter,
  availableBatches,
  availableTeachers,
  onReset,
}: FilterBarProps) {
  return (
    <GlassCard className="p-1 sticky top-20 z-40 shadow-xl shadow-black/5 dark:shadow-black/20 backdrop-blur-2xl bg-white/80 dark:bg-zinc-900/80 border-zinc-200/50 dark:border-zinc-800/50 animate-in fade-in slide-in-from-top-4 duration-500">
      <div className="flex flex-col lg:flex-row gap-2 p-2">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 w-full">
          {/* Department */}
          <Select value={department} onValueChange={setDepartment}>
            <SelectTrigger className="bg-zinc-50/50 dark:bg-zinc-950/50 border-transparent hover:border-zinc-200 dark:hover:border-zinc-800 focus:ring-green-500/20 transition-all h-10">
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="CSE">CSE</SelectItem>
              <SelectItem value="EEE">EEE</SelectItem>
              <SelectItem value="English">English</SelectItem>
              <SelectItem value="BBA">BBA</SelectItem>
            </SelectContent>
          </Select>

          {/* Batch */}
          <Select value={batch} onValueChange={setBatch}>
            <SelectTrigger className="bg-zinc-50/50 dark:bg-zinc-950/50 border-transparent hover:border-zinc-200 dark:hover:border-zinc-800 h-10">
              <SelectValue placeholder="Batch" />
            </SelectTrigger>
            <SelectContent>
              {availableBatches.length > 0 ? (
                availableBatches.map((b) => (
                  <SelectItem key={b} value={b}>
                    Batch {b}
                  </SelectItem>
                ))
              ) : (
                <div className="p-2 text-xs text-center text-zinc-500">
                  No batches found
                </div>
              )}
            </SelectContent>
          </Select>

          {/* Shift */}
          <Select value={shift} onValueChange={setShift}>
            <SelectTrigger className="bg-zinc-50/50 dark:bg-zinc-950/50 border-transparent hover:border-zinc-200 dark:hover:border-zinc-800 h-10">
              <SelectValue placeholder="Shift" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Day">Day Shift</SelectItem>
              <SelectItem value="Evening">Evening Shift</SelectItem>
            </SelectContent>
          </Select>

          {/* Teacher Search */}
          <TeacherSearch
            teachers={availableTeachers}
            value={teacherFilter}
            onChange={setTeacherFilter}
          />
        </div>

        {/* Reset Button */}
        <div className="flex items-center justify-end lg:w-auto border-t lg:border-t-0 lg:border-l border-zinc-100 dark:border-zinc-800 pt-2 lg:pt-0 lg:pl-2">
          <Button
            variant="ghost"
            onClick={onReset}
            className="w-full lg:w-auto text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 h-10"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Reset
          </Button>
        </div>
      </div>
    </GlassCard>
  );
}
