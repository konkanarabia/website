'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TranslatedText } from '@/components/TranslatedText';

export interface NotificationRecord {
  _id: string;
  title: string;
  message: string;
  href?: string;
  isRead: boolean;
  createdAt: string;
}

export default function CustomerNotificationsClient({
  initialItems,
}: {
  initialItems: NotificationRecord[];
}) {
  const [items, setItems] = useState<NotificationRecord[]>(initialItems);

  const markRead = async (id: string) => {
    const res = await fetch('/api/portal/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setItems((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    }
  };

  const markAllRead = async () => {
    const res = await fetch('/api/portal/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAll: true }),
    });
    if (res.ok) {
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    }
  };

  const unreadCount = items.filter((i) => !i.isRead).length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-600">
          {unreadCount} <TranslatedText text={unreadCount === 1 ? 'Unread Notification' : 'Unread Notifications'} />
        </p>
        {unreadCount > 0 && (
          <Button size="sm" variant="outline" onClick={markAllRead} className="rounded-xl">
            <CheckCheck className="h-4 w-4 mr-1.5" />
            <TranslatedText text="Mark All Read" />
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-2 text-slate-500">
          <Bell className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="font-semibold text-slate-700"><TranslatedText text="No notifications right now." /></p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n._id}
              className={`rounded-2xl border p-5 flex items-start justify-between gap-4 ${
                n.isRead ? 'bg-white border-slate-200/80' : 'bg-sky-50/70 border-sky-200'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="h-2 w-2 rounded-full bg-[#D9411A]" />}
                  <h3 className="font-bold text-slate-900">{n.title}</h3>
                </div>
                <p className="text-sm text-slate-600">{n.message}</p>
                {n.href && (
                  <Link href={n.href} className="inline-block text-xs font-bold text-[#0066a1] hover:underline pt-1">
                    <TranslatedText text="Open Details →" />
                  </Link>
                )}
              </div>
              {!n.isRead && (
                <Button size="sm" variant="ghost" onClick={() => markRead(n._id)} className="text-xs shrink-0">
                  <TranslatedText text="Mark Read" />
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
