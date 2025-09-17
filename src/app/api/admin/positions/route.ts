import { NextRequest, NextResponse } from 'next/server';

// In-memory storage for demo - replace with database in production
let positions: Position[] = [];

interface Position {
  id: string;
  name: string;
  description?: string;
  location: string;
  department: string;
  employmentType: string;
  experienceLevel: string;
  tags: string[];
  questions: Question[];
  hireflixId?: string;
  manatalJobId?: string;
  status: 'draft' | 'active' | 'archived';
  createdAt: string;
  updatedAt: string;
}

interface Question {
  id: string;
  question: string;
  type: 'text' | 'video' | 'multiple_choice';
  required: boolean;
  timeLimit?: number;
  options?: string[];
}

// GET - Fetch all positions
export async function GET(request: NextRequest) {
  try {
    console.log('📋 Admin API: Fetching all positions');
    
    // Also fetch positions from Hireflix to sync status
    await syncHireflixPositions();
    
    console.log(`📊 Admin API: Returning ${positions.length} positions`);
    
    return NextResponse.json({
      success: true,
      positions: positions.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    });
  } catch (error) {
    console.error('❌ Admin API: Error fetching positions:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch positions' },
      { status: 500 }
    );
  }
}

// POST - Create new position
export async function POST(request: NextRequest) {
  try {
    console.log('➕ Admin API: Creating new position');
    
    const data = await request.json();
    console.log('📝 Admin API: Position data:', JSON.stringify(data, null, 2));
    
    // Validate required fields
    const requiredFields = ['name', 'location', 'department', 'employmentType', 'experienceLevel'];
    for (const field of requiredFields) {
      if (!data[field]) {
        return NextResponse.json(
          { success: false, error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }
    
    // Validate questions
    if (!data.questions || data.questions.length === 0) {
      return NextResponse.json(
        { success: false, error: 'At least one interview question is required' },
        { status: 400 }
      );
    }
    
    // Create new position
    const newPosition: Position = {
      id: generateId(),
      name: data.name,
      description: data.description || '',
      location: data.location,
      department: data.department,
      employmentType: data.employmentType,
      experienceLevel: data.experienceLevel,
      tags: Array.isArray(data.tags) ? data.tags : [],
      questions: data.questions.map((q: any) => ({
        id: q.id || generateId(),
        question: q.question,
        type: q.type || 'video',
        required: q.required !== false,
        timeLimit: q.timeLimit || 120,
        options: q.options || []
      })),
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    positions.push(newPosition);
    
    console.log('✅ Admin API: Position created successfully');
    console.log('🆔 Admin API: Position ID:', newPosition.id);
    
    return NextResponse.json({
      success: true,
      position: newPosition,
      message: 'Position created successfully'
    });
    
  } catch (error) {
    console.error('❌ Admin API: Error creating position:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create position' },
      { status: 500 }
    );
  }
}

// PUT - Update existing position
export async function PUT(request: NextRequest) {
  try {
    console.log('✏️ Admin API: Updating position');
    
    const data = await request.json();
    
    if (!data.id) {
      return NextResponse.json(
        { success: false, error: 'Position ID is required for update' },
        { status: 400 }
      );
    }
    
    const positionIndex = positions.findIndex(p => p.id === data.id);
    if (positionIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'Position not found' },
        { status: 404 }
      );
    }
    
    // Update position
    const updatedPosition: Position = {
      ...positions[positionIndex],
      name: data.name,
      description: data.description || '',
      location: data.location,
      department: data.department,
      employmentType: data.employmentType,
      experienceLevel: data.experienceLevel,
      tags: Array.isArray(data.tags) ? data.tags : [],
      questions: data.questions.map((q: any) => ({
        id: q.id || generateId(),
        question: q.question,
        type: q.type || 'video',
        required: q.required !== false,
        timeLimit: q.timeLimit || 120,
        options: q.options || []
      })),
      updatedAt: new Date().toISOString()
    };
    
    positions[positionIndex] = updatedPosition;
    
    console.log('✅ Admin API: Position updated successfully');
    
    return NextResponse.json({
      success: true,
      position: updatedPosition,
      message: 'Position updated successfully'
    });
    
  } catch (error) {
    console.error('❌ Admin API: Error updating position:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update position' },
      { status: 500 }
    );
  }
}

// Helper function to sync with Hireflix positions
async function syncHireflixPositions() {
  const HIREFLIX_API_KEY = process.env.HIREFLIX_API_KEY;
  if (!HIREFLIX_API_KEY) {
    console.log('⚠️  Admin API: No Hireflix API key, skipping sync');
    return;
  }
  
  try {
    console.log('🔄 Admin API: Syncing with Hireflix positions...');
    
    const response = await fetch('https://api.hireflix.com/me', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': HIREFLIX_API_KEY,
      },
      body: JSON.stringify({
        query: `
          query {
            positions {
              id
              name
              description
              archived
            }
          }
        `
      }),
    });
    
    const data = await response.json();
    
    if (data.errors) {
      console.error('❌ Admin API: Hireflix sync error:', data.errors);
      return;
    }
    
    const hireflixPositions = data.data?.positions || [];
    console.log(`📊 Admin API: Found ${hireflixPositions.length} Hireflix positions`);
    
    // Update local positions with Hireflix IDs if they match by name
    positions.forEach(position => {
      const hireflixMatch = hireflixPositions.find((hp: any) => 
        hp.name.toLowerCase().trim() === position.name.toLowerCase().trim()
      );
      
      if (hireflixMatch && !position.hireflixId) {
        position.hireflixId = hireflixMatch.id;
        position.updatedAt = new Date().toISOString();
        console.log(`🔗 Admin API: Linked position "${position.name}" to Hireflix ID: ${hireflixMatch.id}`);
      }
    });
    
  } catch (error) {
    console.error('❌ Admin API: Error syncing with Hireflix:', error);
  }
}

// Helper function to generate unique IDs
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
