import { NextRequest, NextResponse } from 'next/server';

interface HireflixPosition {
  id: string;
  name: string;
  description?: string;
  archived: boolean;
  tags: string[];
}

// GET - Fetch active positions from Hireflix
export async function GET(request: NextRequest) {
  try {
    console.log('📋 Hireflix API: Fetching positions from Hireflix...');
    
    const HIREFLIX_API_KEY = process.env.HIREFLIX_API_KEY;
    if (!HIREFLIX_API_KEY) {
      return NextResponse.json(
        { success: false, error: 'Hireflix API key not configured' },
        { status: 500 }
      );
    }
    
    const query = `
      query {
        positions {
          id
          name
          description
          archived
          tags
        }
      }
    `;
    
    console.log('🌐 Hireflix API: Making request to fetch positions...');
    
    const response = await fetch('https://api.hireflix.com/me', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': HIREFLIX_API_KEY,
      },
      body: JSON.stringify({ query }),
    });
    
    const data = await response.json();
    console.log('📥 Hireflix API: Response received:', JSON.stringify(data, null, 2));
    
    if (data.errors) {
      console.error('❌ Hireflix API: GraphQL errors:', data.errors);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch positions from Hireflix' },
        { status: 500 }
      );
    }
    
    const positions = data.data?.positions || [];
    
    // Filter active positions only
    const activePositions = positions.filter((pos: HireflixPosition) => !pos.archived);
    
    console.log(`✅ Hireflix API: Found ${positions.length} total positions, ${activePositions.length} active`);
    
    // Transform positions for frontend
    const transformedPositions = activePositions.map((pos: HireflixPosition) => ({
      id: pos.id,
      name: pos.name,
      description: pos.description || 'No description available',
      tags: pos.tags || [],
      source: 'hireflix'
    }));
    
    return NextResponse.json({
      success: true,
      positions: transformedPositions,
      total: activePositions.length
    });
    
  } catch (error) {
    console.error('❌ Hireflix API: Error fetching positions:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch positions from Hireflix' },
      { status: 500 }
    );
  }
}
