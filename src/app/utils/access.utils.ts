import { NextRequest, NextResponse } from 'next/server';
import { AuthUtils } from './auth.utils';
import { DatabaseUtils } from './db.utils';
import { UserRole } from '../../generated/prisma';

type ClientOwnership = {
  assignedUserIds: number[];
  assignedUserId: number | null;
  createdById: number;
};

// Must match the filter in DatabaseUtils.getClientsByUser.
export function canAccessClient(
  user: { id: number; role: UserRole },
  client: ClientOwnership
): boolean {
  return (
    AuthUtils.hasPermission(user.role, UserRole.ADMIN) ||
    client.assignedUserIds.includes(user.id) ||
    client.assignedUserId === user.id ||
    client.createdById === user.id
  );
}

const deny = (error: string, status: number) =>
  NextResponse.json({ success: false, error }, { status });

/** Returns an error response when nobody is signed in, otherwise null. */
export async function denyIfSignedOut(request: NextRequest) {
  return (await AuthUtils.getCurrentUser(request))
    ? null
    : deny('Authentication required', 401);
}

/** Returns an error response when the user may not use this client, otherwise null. */
export async function denyClientAccess(request: NextRequest, clientId: number) {
  const user = await AuthUtils.getCurrentUser(request);
  if (!user) return deny('Authentication required', 401);
  const client = await DatabaseUtils.findClientById(clientId);
  if (!client) return deny('Client not found', 404);
  return canAccessClient(user, client) ? null : deny('Access denied', 403);
}

// Ownership fields (createdById, assignedUserId(s), clientLinksId) are left out on
// purpose: assignments go through /api/clients/[id]/assign.
const CLIENT_PROFILE_FIELDS = [
  'name', 'logo', 'address', 'industry', 'slogan', 'links', 'coreProducts',
  'idealCustomers', 'brandEmotion', 'uniqueProposition', 'whyChooseUs',
  'mainGoal', 'shortTermGoal', 'longTermGoal', 'competitors',
  'indirectCompetitors', 'brandAssets', 'fontUsed', 'smmDriveLink',
  'contractDeliverables',
] as const;

export function pickClientProfile(body: Record<string, unknown>) {
  return Object.fromEntries(
    CLIENT_PROFILE_FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]])
  ) as Parameters<typeof DatabaseUtils.updateClient>[1];
}
