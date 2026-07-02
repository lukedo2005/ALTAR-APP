import { BookOpen, MessageCircle, Sparkles } from "lucide-react";
import type { NotificationItem } from "../data/notifications";

const ICONS = {
  verse: { Icon: BookOpen, bg: "rgba(204,0,0,0.1)", color: "#cc0000" },
  reminder: { Icon: Sparkles, bg: "rgba(204,0,0,0.1)", color: "#cc0000" },
  message: { Icon: MessageCircle, bg: "rgba(204,0,0,0.1)", color: "#cc0000" },
} as const;

type NotificationsSheetProps = {
  open: boolean;
  items: NotificationItem[];
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
};

export default function NotificationsSheet({
  open,
  items,
  onClose,
  onMarkRead,
  onMarkAllRead,
}: NotificationsSheetProps) {
  if (!open) return null;
  const unreadCount = items.filter((n) => n.unread).length;

  return (
    <div
      className="absolute inset-0 z-30 flex items-end"
      style={{ background: "rgba(23,23,26,0.42)" }}
      onClick={onClose}
    >
      <div
        className="w-full bg-white px-5 pb-7 pt-2.5"
        style={{ borderTopLeftRadius: 26, borderTopRightRadius: 26, boxShadow: "0 -10px 40px rgba(0,0,0,0.2)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 mt-1 h-1 w-10 rounded bg-altar-line" />
        <div className="mb-3.5 flex items-center justify-between">
          <span className="font-display text-xl text-altar-ink">Notifications</span>
          {unreadCount > 0 && (
            <button
              onClick={onMarkAllRead}
              className="font-body text-[13px] font-semibold text-altar-red"
            >
              Mark all read
            </button>
          )}
        </div>

        <div className="space-y-2">
          {items.map((item) => {
            const { Icon, bg, color } = ICONS[item.icon];
            return (
              <button
                key={item.id}
                onClick={() => onMarkRead(item.id)}
                className={`flex w-full items-start gap-3 rounded-2xl border border-altar-line px-3.5 py-3 text-left ${
                  item.unread ? "bg-white" : "bg-altar-mist/60"
                }`}
              >
                <div className="relative shrink-0">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{ background: bg }}
                  >
                    <Icon size={18} color={color} />
                  </div>
                  {item.unread && (
                    <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-altar-red" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`font-body text-[13.5px] leading-snug ${
                        item.unread ? "font-bold text-altar-ink" : "font-semibold text-altar-grey"
                      }`}
                    >
                      {item.title}
                    </span>
                    <span className="mt-0.5 shrink-0 font-body text-[11px] text-altar-grey">
                      {item.time}
                    </span>
                  </div>
                  <p className="mt-0.5 font-body text-[12.5px] leading-snug text-altar-grey">
                    {item.body}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
