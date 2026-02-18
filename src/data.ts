// dummy-data.ts
import type { ClassSession } from "./types";

export const DUMMY_ROUTINE: ClassSession[] = [
  {
    id: "1",
    courseCode: "CSE-101",
    courseTitle: "Intro to Programming",
    teacher: "Mr. John Doe",
    room: "302",
    startTime: "09:00",
    endTime: "10:30",
    day: "Monday",
    department: "CSE",
    batch: "56",
    shift: "Day",
  },
  {
    id: "2",
    courseCode: "CSE-102",
    courseTitle: "Discrete Math",
    teacher: "Ms. Sarah Smith",
    room: "405",
    startTime: "11:00",
    endTime: "12:30",
    day: "Monday",
    department: "CSE",
    batch: "56",
    shift: "Day",
  },
  {
    id: "3",
    courseCode: "ENG-101",
    courseTitle: "Professional English",
    teacher: "Dr. Alim",
    room: "201",
    startTime: "09:00",
    endTime: "10:30",
    day: "Tuesday",
    department: "CSE",
    batch: "56",
    shift: "Day",
  },
];
