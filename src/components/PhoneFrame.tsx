import { type ReactNode, useEffect, useState } from "react";
import { Bell } from "lucide-react";
import altarMark from "../assets/altar-mark.png";
import BottomNav from "./BottomNav";
import NotificationsSheet from "./NotificationsSheet";
import Splash from "./Splash";
import { getNotifications, type NotificationItem } from "../data/notifications";

function StatusBar() {
  return (
    <div className="relative flex h-11 items-center justify-between bg-white px-5 text-altar-ink">
      <span className="font-display text-[13px]">9:41</span>
      <div className="absolute left-1/2 top-2 h-5 w-24 -translate-x-1/2 rounded-full bg-altar-bezel" />
      <span className="text-[11px] font-medium">5G &nbsp;100%</span>
    </div>
  );
}

function Header({ unreadCount, onBell }: { unreadCount: number; onBell: () => void }) {
  return (
    <div className="flex h-[52px] items-center justify-between border-b border-altar-line bg-white px-[18px]">
      <div className="flex items-center gap-2">
        <img src={altarMark} alt="" className="h-7 w-7" />
        <span className="font-display text-sm tracking-wide text-altar-ink">The Altar</span>
      </div>
      <button onClick={onBell} className="relative" aria-label="Notifications">
        <Bell size={20} className="text-altar-grey" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border-2 border-white bg-altar-red" />
        )}
      </button>
    </div>
  );
}

export default function PhoneFrame({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<NotificationItem[]>(getNotifications());
  const [sheetOpen, setSheetOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [splashFading, setSplashFading] = useState(false);
  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const fadeTimer = setTimeout(() => setSplashFading(true), 1300);
    const removeTimer = setTimeout(() => setShowSplash(false), 1800);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  function markRead(id: string) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  }

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-altar-mist p-3 sm:p-6">
      <div
        className="relative overflow-hidden bg-altar-mist"
        style={{
          width: "min(412px, 100%)",
          height: "min(860px, 94vh)",
          borderRadius: 38,
          border: "10px solid var(--color-altar-bezel)",
          boxShadow: "0 40px 80px -30px rgba(0,0,0,0.45)",
        }}
      >
        <StatusBar />
        <Header unreadCount={unreadCount} onBell={() => setSheetOpen(true)} />
        <div
          className="no-scrollbar absolute inset-x-0 bottom-[74px] overflow-y-auto"
          style={{ top: 96 }}
        >
          {children}
        </div>
        <BottomNav />
        <NotificationsSheet
          open={sheetOpen}
          items={notifications}
          onClose={() => setSheetOpen(false)}
          onMarkRead={markRead}
          onMarkAllRead={markAllRead}
        />
        {showSplash && <Splash fading={splashFading} />}
      </div>
    </div>
  );
}
