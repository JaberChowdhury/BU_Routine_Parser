import { Settings2, Clock, Layout, MapPin, User, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { TweakSettings } from "@/types";

interface TweakModalProps {
  settings: TweakSettings;
  onSettingsChange: (newSettings: TweakSettings) => void;
}

export function TweakModal({ settings, onSettingsChange }: TweakModalProps) {
  const toggle = (key: keyof TweakSettings) => {
    onSettingsChange({ ...settings, [key]: !settings[key] });
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
        >
          <Settings2 className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-white/90 dark:bg-zinc-950/90 backdrop-blur-xl border-zinc-200 dark:border-zinc-800">
        <DialogHeader>
          <DialogTitle>View Preferences</DialogTitle>
          <DialogDescription>
            Customize your schedule layout and details.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          {/* Group 1: Layout */}
          <div className="space-y-4">
            <h4 className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
              Layout
            </h4>

            <div className="flex items-center justify-between space-x-2">
              <Label
                htmlFor="compact"
                className="flex items-center gap-2 cursor-pointer"
              >
                <Layout className="w-4 h-4 text-zinc-500" />
                <div className="flex flex-col">
                  <span>Compact Mode</span>
                  <span className="font-normal text-xs text-zinc-500">
                    Reduce padding and spacing
                  </span>
                </div>
              </Label>
              <Switch
                id="compact"
                checked={settings.compactMode}
                onCheckedChange={() => toggle("compactMode")}
              />
            </div>

            <div className="flex items-center justify-between space-x-2">
              <Label
                htmlFor="colors"
                className="flex items-center gap-2 cursor-pointer"
              >
                <Palette className="w-4 h-4 text-zinc-500" />
                <div className="flex flex-col">
                  <span>Color Coding</span>
                  <span className="font-normal text-xs text-zinc-500">
                    Style cards based on department
                  </span>
                </div>
              </Label>
              <Switch
                id="colors"
                checked={settings.colorCoded}
                onCheckedChange={() => toggle("colorCoded")}
              />
            </div>
          </div>

          {/* Group 2: Details */}
          <div className="space-y-4">
            <h4 className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
              Details
            </h4>

            <div className="flex items-center justify-between space-x-2">
              <Label
                htmlFor="12h"
                className="flex items-center gap-2 cursor-pointer"
              >
                <Clock className="w-4 h-4 text-zinc-500" />
                <div className="flex flex-col">
                  <span>12-Hour Time</span>
                  <span className="font-normal text-xs text-zinc-500">
                    Format as 1:30 PM
                  </span>
                </div>
              </Label>
              <Switch
                id="12h"
                checked={settings.use12Hour}
                onCheckedChange={() => toggle("use12Hour")}
              />
            </div>

            <div className="flex items-center justify-between space-x-2">
              <Label
                htmlFor="rooms"
                className="flex items-center gap-2 cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-zinc-500" />
                <span>Show Room Numbers</span>
              </Label>
              <Switch
                id="rooms"
                checked={settings.showRoom}
                onCheckedChange={() => toggle("showRoom")}
              />
            </div>

            <div className="flex items-center justify-between space-x-2">
              <Label
                htmlFor="teacher"
                className="flex items-center gap-2 cursor-pointer"
              >
                <User className="w-4 h-4 text-zinc-500" />
                <span>Show Teacher Name</span>
              </Label>
              <Switch
                id="teacher"
                checked={settings.showTeacher}
                onCheckedChange={() => toggle("showTeacher")}
              />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
