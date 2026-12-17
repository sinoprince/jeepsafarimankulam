import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function CrmLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");

  const [newLeads, pendingBookings, humanInbox, pendingFeedback] = await Promise.all([
    prisma.lead.count({ where: { stage: "new" } }),
    prisma.booking.count({ where: { status: "pending" } }),
    prisma.conversation.count({ where: { botPaused: true } }),
    prisma.feedback.count({ where: { status: "pending" } }),
  ]);

  return (
    <div className="min-h-screen bg-[#f4f0e8]">
      <AdminNav counts={{ newLeads, pendingBookings, humanInbox, pendingFeedback }} />
      <div className="lg:pl-64">
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
        <footer className="mx-auto w-full max-w-7xl px-4 pb-8 text-[10px] leading-5 text-moss/70 sm:px-6 lg:px-8">
          Mankulam CRM · Local data on your server · Signed in as owner
        </footer>
      </div>
    </div>
  );
}
