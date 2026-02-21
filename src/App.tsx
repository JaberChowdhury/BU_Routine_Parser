import React, { useState, useMemo, Suspense, lazy } from "react";
import { ThemeProvider } from "@/components/theme-provider";
import { Loader2 } from "lucide-react";

// --- Synchronous Components (Render Immediately) ---
import { Header } from "@/components/layout/Header";

// --- Lazy Loaded Components (Render on Demand) ---
const UploadHero = lazy(() =>
  import("@/components/layout/UploadHero").then((module) => ({
    default: module.UploadHero,
  })),
);
const FilterBar = lazy(() =>
  import("@/components/dashboard/FilterBar").then((module) => ({
    default: module.FilterBar,
  })),
);
const RoutineTabs = lazy(() =>
  import("@/components/dashboard/RoutineTabs").then((module) => ({
    default: module.RoutineTabs,
  })),
);

// --- Logic & Types ---
import { parseRoutineFile } from "@/lib/excel-parser";
import type { ClassSession, TweakSettings } from "@/types";

// --- Fallback Loader ---
const LoadingFallback = () => (
  <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
    <Loader2 className="w-10 h-10 animate-spin text-green-600" />
    <p className="text-zinc-500 font-medium animate-pulse">
      Loading components...
    </p>
  </div>
);

function App() {
  // --- State ---
  const [rawData, setRawData] = useState<ClassSession[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [activeTab, setActiveTab] = useState("list");

  // Filters
  const [department, setDepartment] = useState("CSE");
  const [batch, setBatch] = useState("");
  const [shift, setShift] = useState("Day");
  const [teacherFilter, setTeacherFilter] = useState("");

  // Settings
  const [tweaks, setTweaks] = useState<TweakSettings>({
    compactMode: false,
    showRoom: true,
    showTeacher: true,
    use12Hour: true,
    colorCoded: true,
  });

  // --- Derived Data ---
  const availableBatches = useMemo(() => {
    const batches = new Set(rawData.map((d) => d.batch));
    return Array.from(batches)
      .filter((b) => b && b !== "N/A")
      .sort();
  }, [rawData]);

  const availableTeachers = useMemo(() => {
    const teachers = new Set(rawData.map((d) => d.teacher));
    return Array.from(teachers)
      .filter((t) => t && t !== "TBA")
      .sort();
  }, [rawData]);

  const filteredData = useMemo(() => {
    return rawData.filter((item) => {
      if (item.department !== department) return false;
      if (item.shift !== shift) return false;
      if (batch && item.batch !== batch) return false;
      if (teacherFilter && item.teacher !== teacherFilter) return false;
      return true;
    });
  }, [rawData, department, batch, shift, teacherFilter]);

  // --- Handlers ---
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsing(true);
    try {
      const data = await parseRoutineFile(file);
      setRawData(data);
      if (data.length > 0) {
        const firstBatch = data.find((d) => d.batch)?.batch;
        if (firstBatch) setBatch(firstBatch);
      }
    } catch (error) {
      console.error("Parse error:", error);
      alert(
        "Failed to parse the schedule. Please ensure it's a valid Excel file.",
      );
    } finally {
      setIsParsing(false);
    }
  };

  const handleReset = () => {
    setRawData([]);
    setBatch("");
    setTeacherFilter("");
    setActiveTab("list");
  };

  return (
    <ThemeProvider defaultTheme="system" storageKey="bu-routine-theme">
      {/* Background Gradient */}
      <div className="fixed inset-0 z-[-1] bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-green-500/10 dark:bg-green-500/5 blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-red-500/10 dark:bg-red-500/5 blur-[120px]" />
      </div>

      {/* Main Scrollable Content */}
      <div className="relative min-h-screen font-sans text-zinc-900 dark:text-zinc-50">
        <Header
          hasData={rawData.length > 0}
          tweaks={tweaks}
          setTweaks={setTweaks}
        />

        <main className="relative container mx-auto px-4 py-8 max-w-7xl">
          <Suspense fallback={<LoadingFallback />}>
            {rawData.length === 0 ? (
              <UploadHero
                onFileUpload={handleFileUpload}
                isParsing={isParsing}
              />
            ) : (
              <div className="space-y-8 animate-in slide-in-from-bottom-8 duration-700">
                {activeTab !== "master" && (
                  <FilterBar
                    department={department}
                    setDepartment={setDepartment}
                    batch={batch}
                    setBatch={setBatch}
                    shift={shift}
                    setShift={setShift}
                    teacherFilter={teacherFilter}
                    setTeacherFilter={setTeacherFilter}
                    availableBatches={availableBatches}
                    availableTeachers={availableTeachers}
                    onReset={handleReset}
                  />
                )}

                <RoutineTabs
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  filteredData={filteredData}
                  rawData={rawData}
                  tweaks={tweaks}
                />
              </div>
            )}
          </Suspense>
        </main>
      </div>
    </ThemeProvider>
  );
}

export default App;
