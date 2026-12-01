"use client";

import { Mail, MailOpen } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DeleteButton } from "@/components/admin/controls";
import { deleteMessage, setMessageRead } from "@/server/actions/site";

export function MessageActions({ id, read }: { id: string; read: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const res = await setMessageRead(id, !read);
            if (!res.ok) toast.error(res.error);
            router.refresh();
          })
        }
      >
        {read ? <Mail /> : <MailOpen />} {read ? "Mark unread" : "Mark read"}
      </Button>
      <DeleteButton size="icon-sm" label="Delete message" action={() => deleteMessage(id)} title="Delete this message?" />
    </div>
  );
}
