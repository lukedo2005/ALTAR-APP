export type StudyGroup = {
  id: string;
  name: string;
  leaders: string[];
  category: "guys" | "girls" | "community";
};

export const studyGroups: StudyGroup[] = [
  // Guys
  {
    id: "all-hs-guys",
    name: "All High School Guys",
    leaders: ["Micah", "Lucas"],
    category: "guys",
  },
  {
    id: "hs-guys-9-10",
    name: "High School Guys — 9th/10th",
    leaders: ["Zach", "Jacob"],
    category: "guys",
  },
  {
    id: "guys-11-12-college",
    name: "Guys — 11th/12th & College",
    leaders: ["Nolan"],
    category: "guys",
  },
  // Girls
  {
    id: "all-hs-college-girls",
    name: "All High School & College Girls",
    leaders: ["Norah", "Greta"],
    category: "girls",
  },
  {
    id: "hs-girls-9-10",
    name: "High School Girls — 9th/10th",
    leaders: ["Sarai", "Sara"],
    category: "girls",
  },
  {
    id: "hs-girls-10-11",
    name: "High School Girls — 10th/11th",
    leaders: ["Gwen", "Zoe", "Mira", "Melania"],
    category: "girls",
  },
  {
    id: "hs-girls-11-12",
    name: "High School Girls — 11th/12th",
    leaders: ["Elise", "Alethea"],
    category: "girls",
  },
  {
    id: "girls-11-12-college",
    name: "Girls — 11th/12th & College",
    leaders: ["Addie", "Mikayla"],
    category: "girls",
  },
  // Community
  {
    id: "run-club",
    name: "RUN CLUB",
    leaders: [],
    category: "community",
  },
];

export function getStudyGroup(id: string): StudyGroup | undefined {
  return studyGroups.find((g) => g.id === id);
}
