import { Suspense, lazy } from "react";
import { Clock, Grid3X3, LayoutList, Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Modal & Types
import { ExportModal } from "@/components/ExportModal";
import type { ClassSession, TweakSettings } from "@/types";

// --- Lazy Load the Heavy Views ---
// This splits the code so the browser only downloads the view when the tab is clicked!
const ListView = lazy(() =>
  import("@/components/views/ListView").then((m) => ({ default: m.ListView })),
);
const GridView = lazy(() =>
  import("@/components/views/GridView").then((m) => ({ default: m.GridView })),
);
const MasterView = lazy(() =>
  import("@/components/views/MasterView").then((m) => ({
    default: m.MasterView,
  })),
);

interface RoutineTabsProps {
  activeTab: string;
  setActiveTab: (val: string) => void;
  filteredData: ClassSession[];
  rawData: ClassSession[];
  tweaks: TweakSettings;
}

// --- Smooth Fallback UI ---
const ViewLoader = () => (
  <div className="flex flex-col items-center justify-center w-full h-64 space-y-4 rounded-2xl bg-white/40 dark:bg-zinc-900/40 backdrop-blur-sm border border-zinc-200 dark:border-zinc-800">
    <Loader2 className="w-8 h-8 animate-spin text-green-600 dark:text-green-500" />
    <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 animate-pulse">
      Rendering layout...
    </p>
  </div>
);

export function RoutineTabs({
  activeTab,
  setActiveTab,
  filteredData,
  rawData,
  tweaks,
}: RoutineTabsProps) {
  const displayCount =
    activeTab === "master" ? rawData.length : filteredData.length;
  const fileName = `BU-Routine-${activeTab}-${new Date().toISOString().split("T")[0]}`;

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 px-1">
        <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-3">
          {activeTab === "master" ? "Complete Schedule" : "Your Routine"}
          <span className="text-xs font-bold text-zinc-600 dark:text-zinc-300 bg-zinc-200/60 dark:bg-zinc-800/60 px-2.5 py-1 rounded-md border border-zinc-300/50 dark:border-zinc-700/50 shadow-sm">
            {displayCount} Classes
          </span>
        </h2>

        <div className="flex items-center gap-3">
          <ExportModal elementId="printable-routine" fileName={fileName} />

          {/* Premium Segmented Control Tabs */}
          <TabsList className="bg-white/60 dark:bg-zinc-900/60 p-1 h-10 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-xl">
            <TabsTrigger
              value="list"
              className="h-8 text-xs font-semibold px-4 rounded-lg data-[state=active]:bg-zinc-900 data-[state=active]:text-white dark:data-[state=active]:bg-zinc-100 dark:data-[state=active]:text-zinc-900 transition-all shadow-none data-[state=active]:shadow-md"
            >
              <Clock className="w-3.5 h-3.5 mr-2" /> List
            </TabsTrigger>
            <TabsTrigger
              value="grid"
              className="h-8 text-xs font-semibold px-4 rounded-lg data-[state=active]:bg-zinc-900 data-[state=active]:text-white dark:data-[state=active]:bg-zinc-100 dark:data-[state=active]:text-zinc-900 transition-all shadow-none data-[state=active]:shadow-md"
            >
              <Grid3X3 className="w-3.5 h-3.5 mr-2" /> Grid
            </TabsTrigger>
            <TabsTrigger
              value="master"
              className="h-8 text-xs font-semibold px-4 rounded-lg data-[state=active]:bg-zinc-900 data-[state=active]:text-white dark:data-[state=active]:bg-zinc-100 dark:data-[state=active]:text-zinc-900 transition-all shadow-none data-[state=active]:shadow-md"
            >
              <LayoutList className="w-3.5 h-3.5 mr-2" /> Master
            </TabsTrigger>
          </TabsList>
        </div>
      </div>

      {/* CAPTURE AREA */}
      <div
        id="printable-routine"
        className="rounded-2xl transition-all duration-500 ease-in-out min-h-[400px]"
      >
        {/* Wrap the content in Suspense */}
        <Suspense fallback={<ViewLoader />}>
          <TabsContent value="list" className="mt-0 outline-none">
            <ListView data={filteredData} />
          </TabsContent>

          <TabsContent value="grid" className="mt-0 outline-none">
            <GridView data={filteredData} settings={tweaks} />
          </TabsContent>

          <TabsContent value="master" className="mt-0 outline-none">
            <MasterView data={rawData} />
          </TabsContent>
        </Suspense>
      </div>
    </Tabs>
  );
}
