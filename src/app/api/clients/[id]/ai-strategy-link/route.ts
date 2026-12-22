import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { denyClientAccess } from "@/app/utils/access.utils";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const clientId = parseInt(id, 10);
    if (!clientId || isNaN(clientId)) {
      return NextResponse.json({ error: "Invalid client ID" }, { status: 400 });
    }
    const denied = await denyClientAccess(req, clientId);
    if (denied) return denied;

    // Find or create ClientLinks for this client
    let clientLinks = await prisma.clientLinks.findFirst({ where: { clientId } });
    if (!clientLinks) {
      clientLinks = await prisma.clientLinks.create({
        data: {
          clientId,
          strategyAiLink: "",
          businessSummaryLink: "",
          basecampLink: "",
        },
      });
    }

    return NextResponse.json({
      strategyAiLink: clientLinks.strategyAiLink || "",
    });
  } catch (error) {
    console.error("Error in GET /ai-strategy-link:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const clientId = parseInt(id, 10);
    if (!clientId || isNaN(clientId)) {
      return NextResponse.json({ error: "Invalid client ID" }, { status: 400 });
    }
    const denied = await denyClientAccess(req, clientId);
    if (denied) return denied;

    const { strategyAiLink } = await req.json();

    let clientLinks = await prisma.clientLinks.findFirst({ where: { clientId } });
    if (!clientLinks) {
      clientLinks = await prisma.clientLinks.create({
        data: {
          clientId,
          strategyAiLink,
          businessSummaryLink: "",
          basecampLink: "",
        },
      });
    } else {
      clientLinks = await prisma.clientLinks.update({
        where: { id: clientLinks.id },
        data: { strategyAiLink },
      });
    }

    return NextResponse.json({ success: true, strategyAiLink });
  } catch (error) {
    console.error("Error in PUT /ai-strategy-link:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}