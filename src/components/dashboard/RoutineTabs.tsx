import { Clock, Grid3X3, LayoutList } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Views
import { ListView } from "@/components/views/ListView";
import { GridView } from "@/components/views/GridView";
import { MasterView } from "@/components/views/MasterView";
import { ExportModal } from "@/components/ExportModal"; // <--- Import New Modal

// Types
import { ClassSession, TweakSettings } from "@/types";

interface RoutineTabsProps {
  activeTab: string;
  setActiveTab: (val: string) => void;
  filteredData: ClassSession[];
  rawData: ClassSession[];
  tweaks: TweakSettings;
}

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 px-1">
        <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
          {activeTab === "master" ? "Complete Schedule" : "Your Routine"}
          <span className="text-sm font-normal text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full">
            {displayCount}
          </span>
        </h2>

        <div className="flex items-center gap-2">
          {/* NEW EXPORT MODAL BUTTON */}
          {activeTab !== "master" && (
            <ExportModal elementId="printable-routine" fileName={fileName} />
          )}

          <TabsList className="bg-zinc-100 dark:bg-zinc-800/80 p-1 h-9 backdrop-blur-md">
            <TabsTrigger
              value="list"
              className="h-7 text-xs px-3 data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-950 shadow-sm"
            >
              <Clock className="w-3.5 h-3.5 mr-1.5" /> List
            </TabsTrigger>
            <TabsTrigger
              value="grid"
              className="h-7 text-xs px-3 data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-950 shadow-sm"
            >
              <Grid3X3 className="w-3.5 h-3.5 mr-1.5" /> Grid
            </TabsTrigger>
            <TabsTrigger
              value="master"
              className="h-7 text-xs px-3 data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-950 shadow-sm"
            >
              <LayoutList className="w-3.5 h-3.5 mr-1.5" /> Master
            </TabsTrigger>
          </TabsList>
        </div>
      </div>

      {/* CAPTURE AREA */}
      <div
        id="printable-routine"
        className="bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 p-4 rounded-xl transition-colors"
      >
        <TabsContent value="list" className="mt-0 outline-none">
          <ListView data={filteredData} settings={tweaks} />
        </TabsContent>

        <TabsContent value="grid" className="mt-0 outline-none">
          <GridView data={filteredData} settings={tweaks} />
        </TabsContent>

        <TabsContent value="master" className="mt-0 outline-none">
          <MasterView data={rawData} />
        </TabsContent>
      </div>
    </Tabs>
  );
}
