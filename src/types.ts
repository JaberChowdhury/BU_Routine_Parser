// src/types.ts
export type Shift = "Day" | "Evening";
export type Department =
  | "CSE"
  | "EEE"
  | "English"
  | "BBA"
  | "Sociology"
  | "General";
export type Day =
  | "Saturday"
  | "Sunday"
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday";

export interface ClassSession {
  id: string;
  courseCode: string;
  courseTitle: string; // The raw text (e.g. "CSE-3106 68 (A) MH")
  teacher: string;
  room: string;
  startTime: string;
  endTime: string;
  day: Day;
  department: Department;
  batch: string;
  shift: Shift;
}

export interface TweakSettings {
  compactMode: boolean;
  showRoom: boolean;
  showTeacher: boolean;
  use12Hour: boolean; // New: 13:00 -> 1:00 PM
  colorCoded: boolean; // New: Adds color badges
}
