import { useNavigate } from "@tanstack/react-router";
import {
  BadgeCheck,
  Bell,
  MessageCircleQuestion,
  ShoppingBag,
  Target,
  UserPlus,
} from "lucide-react";
import type { ComponentType } from "react";
import { Button } from "#/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import {
  type AppNotification,
  markAllRead,
  markRead,
  NOTIFICATIONS,
  useReadNotifications,
} from "#/features/notifications";
import { formatRelative } from "#/lib/format";
import { cn } from "#/lib/utils";
import { m } from "#/paraglide/messages";

const KIND_ICON: Record<AppNotification["kind"], ComponentType<{ className?: string }>> = {
  answer: MessageCircleQuestion,
  verified: BadgeCheck,
  mission: Target,
  follow: UserPlus,
  sale: ShoppingBag,
};

/** Texto da notificação traduzido; os dados vêm de `features/notifications`. */
function notificationText(item: AppNotification) {
  switch (item.kind) {
    case "answer":
      return m.notif_answer({ who: item.who, what: item.what });
    case "verified":
      return m.notif_verified({ what: item.what });
    case "mission":
      return m.notif_mission({ who: item.who, what: item.what });
    case "follow":
      return m.notif_follow({ who: item.who });
    case "sale":
      return m.notif_sale({ what: item.what });
  }
}

/** Sino do cabeçalho com as notificações da demonstração (estado lido/por ler no browser). */
export function NotificationMenu() {
  const read = useReadNotifications();
  const navigate = useNavigate();
  const unread = NOTIFICATIONS.filter((item) => !read.includes(item.id)).length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative rounded-full"
          aria-label={
            unread > 0
              ? `${m.notifications_label()} · ${m.notifications_unread({ count: String(unread) })}`
              : m.notifications_label()
          }
        >
          <Bell className="size-[18px]" />
          {unread > 0 && (
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-teal px-0.5 font-mono text-[8px] font-bold text-obsidian ring-2 ring-background"
            >
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[22rem] p-0">
        <div className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-3">
          <div>
            <p className="font-heading text-sm font-bold">{m.notifications_label()}</p>
            <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {unread > 0
                ? m.notifications_unread({ count: String(unread) })
                : m.notifications_all_read()}
            </p>
          </div>
          {unread > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="shrink-0 text-[11px] font-medium text-teal-ink hover:underline"
            >
              {m.notifications_mark_all()}
            </button>
          )}
        </div>
        <DropdownMenuSeparator className="my-0" />
        <div className="max-h-[24rem] overflow-y-auto py-1">
          {NOTIFICATIONS.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              {m.notifications_empty()}
            </p>
          ) : (
            NOTIFICATIONS.map((item) => {
              const Icon = KIND_ICON[item.kind];
              const isUnread = !read.includes(item.id);
              return (
                <DropdownMenuItem
                  key={item.id}
                  onSelect={() => {
                    markRead(item.id);
                    void navigate({ href: item.to });
                  }}
                  className="items-start gap-3 rounded-none px-4 py-3 focus:bg-muted/70"
                >
                  <span
                    className={cn(
                      "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
                      isUnread ? "bg-teal/15 text-teal-ink" : "bg-muted text-muted-foreground",
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] leading-snug">{notificationText(item)}</span>
                    <span className="mt-1 block text-[11px] text-muted-foreground">
                      {formatRelative(item.at)}
                    </span>
                  </span>
                  {isUnread && <span className="mt-2 size-1.5 shrink-0 rounded-full bg-teal" />}
                </DropdownMenuItem>
              );
            })
          )}
        </div>
        <DropdownMenuSeparator className="my-0" />
        <div className="flex items-center gap-1.5 px-4 py-2.5 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-teal" /> {m.brand_category()}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
