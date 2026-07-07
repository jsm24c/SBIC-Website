import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildIcs } from "@/lib/dates";

// GET /api/events/:id/ics — downloads a calendar file for one event.
// Only published events are served; drafts stay invisible even by URL.
//
// In Next 15+, `params` is a Promise — route segments resolve asynchronously,
// hence the `await` and the Promise<> in the type.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const event = await prisma.event.findFirst({
    where: { id, isPublished: true },
  });
  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  return new NextResponse(buildIcs(event), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="sbic-event.ics"`,
    },
  });
}
