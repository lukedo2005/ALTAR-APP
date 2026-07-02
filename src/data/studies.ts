export type StudyGroup = {
  name: string;
  leaders: string[];
  category: "guys" | "girls" | "community";
};

export const studyGroups: StudyGroup[] = [
  // Guys
  {
    name: "All High School Guys",
    leaders: ["Micah", "Lucas"],
    category: "guys",
  },
  {
    name: "High School Guys — 9th/10th",
    leaders: ["Zach", "Jacob"],
    category: "guys",
  },
  {
    name: "Guys — 11th/12th & College",
    leaders: ["Nolan"],
    category: "guys",
  },
  // Girls
  {
    name: "All High School & College Girls",
    leaders: ["Norah", "Greta"],
    category: "girls",
  },
  {
    name: "High School Girls — 9th/10th",
    leaders: ["Sarai", "Sara"],
    category: "girls",
  },
  {
    name: "High School Girls — 10th/11th",
    leaders: ["Gwen", "Zoe", "Mira", "Melania"],
    category: "girls",
  },
  {
    name: "High School Girls — 11th/12th",
    leaders: ["Elise", "Alethea"],
    category: "girls",
  },
  {
    name: "Girls — 11th/12th & College",
    leaders: ["Addie", "Mikayla"],
    category: "girls",
  },
  // Community
  {
    name: "RUN CLUB",
    leaders: [],
    category: "community",
  },
];
