export type ServeTeam = {
  id: string;
  name: string;
  description: string;
};

export const serveTeams: ServeTeam[] = [
  {
    id: "greeting",
    name: "Greeting Team",
    description: "Welcome people at the door and help them feel at home from the moment they walk in.",
  },
  {
    id: "prayer",
    name: "Prayer Team",
    description: "Pray with people during and after Chapel Sessions.",
  },
  {
    id: "cleanup",
    name: "Clean Up Team",
    description: "Help set up and break down before and after sessions.",
  },
];

export function getServeTeam(id: string): ServeTeam | undefined {
  return serveTeams.find((t) => t.id === id);
}
