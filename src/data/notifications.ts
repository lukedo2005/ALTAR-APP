import {
  CHAPEL_SESSION_LOCATION,
  CHAPEL_SESSION_TIME,
  formatSessionDate,
  getUpcomingSessions,
  isSessionToday,
} from "./sessions";

export type NotificationItem = {
  id: string;
  icon: "verse" | "reminder" | "message";
  title: string;
  body: string;
  time: string;
  unread: boolean;
};

const DAILY_VERSES = [
  { text: "Worship in spirit and in truth.", reference: "John 4:24" },
  {
    text: "Offer your bodies as a living sacrifice, holy and pleasing to God — this is your true and proper worship.",
    reference: "Romans 12:1",
  },
  { text: "One thing I ask of the Lord, this only do I seek: that I may dwell in the house of the Lord all the days of my life.", reference: "Psalm 27:4" },
  { text: "Enter his gates with thanksgiving and his courts with praise.", reference: "Psalm 100:4" },
  { text: "Draw near to God, and he will draw near to you.", reference: "James 4:8" },
  { text: "The Lord is near to all who call on him, to all who call on him in truth.", reference: "Psalm 145:18" },
  { text: "Be still, and know that I am God.", reference: "Psalm 46:10" },
];

function dailyVerse() {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  return DAILY_VERSES[dayOfYear % DAILY_VERSES.length];
}

const LEADER_MESSAGE = {
  leader: "Norah",
  body: "So glad you were with us this week. Praying for you as you seek Him — can't wait to dig into the Word together again soon.",
};

/** Builds today's notification set: verse of the day, a Chapel Session reminder, and a leader message. */
export function getNotifications(): NotificationItem[] {
  const verse = dailyVerse();
  const nextSession = getUpcomingSessions(1)[0];
  const isTonight = nextSession ? isSessionToday(nextSession) : false;

  const reminder: NotificationItem = nextSession
    ? {
        id: "reminder",
        icon: "reminder",
        title: isTonight ? "Chapel Session Tonight" : "Next Chapel Session",
        body: isTonight
          ? `${CHAPEL_SESSION_TIME} at ${CHAPEL_SESSION_LOCATION} — come as you are.`
          : `${formatSessionDate(nextSession)}, ${CHAPEL_SESSION_TIME} at ${CHAPEL_SESSION_LOCATION}.`,
        time: isTonight ? "Today" : "This week",
        unread: true,
      }
    : {
        id: "reminder",
        icon: "reminder",
        title: "New Dates Coming Soon",
        body: "We'll post the next round of Chapel Sessions soon — follow @at.thealtar so you don't miss it.",
        time: "This week",
        unread: true,
      };

  return [
    reminder,
    {
      id: "message",
      icon: "message",
      title: `New message from ${LEADER_MESSAGE.leader}`,
      body: LEADER_MESSAGE.body,
      time: "Yesterday",
      unread: true,
    },
    {
      id: "verse",
      icon: "verse",
      title: "Verse of the Day",
      body: `"${verse.text}" — ${verse.reference}`,
      time: "Today",
      unread: true,
    },
  ];
}
