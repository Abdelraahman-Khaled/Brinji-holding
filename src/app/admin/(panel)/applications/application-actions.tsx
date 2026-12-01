"use client";

import { Download, Mail, MailOpen } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DeleteButton } from "@/components/admin/controls";
import { deleteApplication, setApplicationRead } from "@/server/actions/careers";

export function ApplicationActions({ id, read, cvName }: { id: string; read: boolean; cvName: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap items-center gap-1">
      <Button asChild size="sm">
        {/* Authenticated route; the browser downloads the file as an attachment */}
        <a href={`/api/admin/applications/${id}/cv`} download={cvName} onClick={() => setTimeout(() => router.refresh(), 800)}>
          <Download /> Download CV
        </a>
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const res = await setApplicationRead(id, !read);
            if (!res.ok) toast.error(res.error);
            router.refresh();
          })
        }
      >
        {read ? <Mail /> : <MailOpen />} {read ? "Mark unread" : "Mark read"}
      </Button>
      <DeleteButton
        size="icon-sm"
        label="Delete application"
        action={() => deleteApplication(id)}
        title="Delete this application?"
        description="The application and its CV file are permanently removed."
      />
    </div>
  );
}
