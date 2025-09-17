import { NextRequest, NextResponse } from 'next/server';

// This would be replaced with actual database operations
let positions: any[] = [];

// DELETE - Delete a position
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const positionId = params.id;
    console.log('🗑️ Admin API: Deleting position:', positionId);
    
    const positionIndex = positions.findIndex(p => p.id === positionId);
    if (positionIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'Position not found' },
        { status: 404 }
      );
    }
    
    const deletedPosition = positions[positionIndex];
    positions.splice(positionIndex, 1);
    
    console.log('✅ Admin API: Position deleted successfully');
    
    return NextResponse.json({
      success: true,
      message: 'Position deleted successfully',
      deletedPosition
    });
    
  } catch (error) {
    console.error('❌ Admin API: Error deleting position:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete position' },
      { status: 500 }
    );
  }
}

// GET - Get a specific position
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const positionId = params.id;
    console.log('📋 Admin API: Fetching position:', positionId);
    
    const position = positions.find(p => p.id === positionId);
    if (!position) {
      return NextResponse.json(
        { success: false, error: 'Position not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      position
    });
    
  } catch (error) {
    console.error('❌ Admin API: Error fetching position:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch position' },
      { status: 500 }
    );
  }
}
