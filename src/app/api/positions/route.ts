import { NextRequest, NextResponse } from 'next/server';

// This would be replaced with actual database operations
// For now, we'll import from the admin positions (in production, use shared database)
let positions: any[] = [];

// GET - Fetch active positions for candidate application
export async function GET(request: NextRequest) {
  try {
    console.log('📋 Public API: Fetching active positions for candidates');
    
    // Filter only active positions that are ready for applications
    const activePositions = positions.filter(position => 
      position.status === 'active' && 
      position.hireflixId && 
      position.questions.length > 0
    );
    
    // Return simplified position data for candidates
    const candidatePositions = activePositions.map(position => ({
      id: position.id,
      name: position.name,
      description: position.description,
      location: position.location,
      department: position.department,
      employmentType: position.employmentType,
      experienceLevel: position.experienceLevel,
      tags: position.tags,
      hireflixId: position.hireflixId
    }));
    
    console.log(`📊 Public API: Returning ${candidatePositions.length} active positions`);
    
    return NextResponse.json({
      success: true,
      positions: candidatePositions
    });
    
  } catch (error) {
    console.error('❌ Public API: Error fetching positions:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch positions' },
      { status: 500 }
    );
  }
}
