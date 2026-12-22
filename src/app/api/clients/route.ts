// api/clients/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { AuthUtils } from '../../utils/auth.utils';
import { DatabaseUtils } from '../../utils/db.utils';
import { pickClientProfile } from '../../utils/access.utils';

// GET /api/clients - Get all clients for the authenticated user
export async function GET(request: NextRequest) {
  try {
    const user = await AuthUtils.getCurrentUser(request);
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const clients = await DatabaseUtils.getClientsByUser(user);
    
    return NextResponse.json({
      success: true,
      clients
    });
    
  } catch (_error) { // Add underscore prefix
    return NextResponse.json(
      { success: false, error: 'Failed to fetch clients' },
      { status: 500 }
    );
  }
}

// POST /api/clients - Create a new client
export async function POST(request: NextRequest) {
  try {
    const user = await AuthUtils.getCurrentUser(request);
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    
    // Validate required fields
    if (!body.name?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Business name is required' },
        { status: 400 }
      );
    }

    if (!body.address?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Business address is required' },
        { status: 400 }
      );
    }

    if (!body.industry?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Industry is required' },
        { status: 400 }
      );
    }

    // Create client with user association
    const canAssign = AuthUtils.hasPermission(user.role, 'ADMIN');
    const clientData = {
      ...pickClientProfile(body),
      name: body.name,
      createdById: user.id,
      assignedUserIds: canAssign ? body.assignedUserIds : []
    };

    const client = await DatabaseUtils.createClient(clientData);
    
    return NextResponse.json({
      success: true,
      client,
      message: 'Client created successfully'
    });
    
  } catch (_error) { // Add underscore prefix
    return NextResponse.json(
      { success: false, error: 'Failed to create client' },
      { status: 500 }
    );
  }
}