import { NextRequest, NextResponse } from 'next/server';

// This would be replaced with actual database operations
let positions: any[] = [];

// POST - Sync position to Hireflix
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const positionId = params.id;
    console.log('🔄 Admin API: Syncing position to Hireflix:', positionId);
    
    const HIREFLIX_API_KEY = process.env.HIREFLIX_API_KEY;
    if (!HIREFLIX_API_KEY) {
      return NextResponse.json(
        { success: false, error: 'Hireflix API key not configured' },
        { status: 500 }
      );
    }
    
    const position = positions.find(p => p.id === positionId);
    if (!position) {
      return NextResponse.json(
        { success: false, error: 'Position not found' },
        { status: 404 }
      );
    }
    
    if (position.hireflixId) {
      return NextResponse.json(
        { success: false, error: 'Position is already synced with Hireflix' },
        { status: 400 }
      );
    }
    
    console.log('📝 Admin API: Creating position in Hireflix...');
    console.log('Position data:', JSON.stringify(position, null, 2));
    
    // Create position in Hireflix
    const hireflixPosition = await createHireflixPosition(position);
    
    // Update local position with Hireflix ID
    position.hireflixId = hireflixPosition.id;
    position.status = 'active';
    position.updatedAt = new Date().toISOString();
    
    console.log('✅ Admin API: Position synced to Hireflix successfully');
    console.log('🆔 Hireflix Position ID:', hireflixPosition.id);
    
    return NextResponse.json({
      success: true,
      message: 'Position synced to Hireflix successfully',
      position,
      hireflixPosition
    });
    
  } catch (error) {
    console.error('❌ Admin API: Error syncing to Hireflix:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to sync to Hireflix' },
      { status: 500 }
    );
  }
}

async function createHireflixPosition(position: any) {
  const HIREFLIX_API_KEY = process.env.HIREFLIX_API_KEY;
  const HIREFLIX_API_URL = 'https://api.hireflix.com/me';
  
  console.log('🌐 Hireflix: Creating new position...');
  
  // First, create the position
  const createPositionMutation = `
    mutation CreatePosition($name: String!, $description: String) {
      Position {
        create(name: $name, description: $description) {
          id
          name
          description
        }
      }
    }
  `;
  
  const variables = {
    name: position.name,
    description: position.description || `${position.employmentType} position in ${position.department} at ${position.location}`
  };
  
  console.log('📤 Hireflix: Sending position creation request...');
  console.log('Variables:', JSON.stringify(variables, null, 2));
  
  const response = await fetch(HIREFLIX_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-KEY': HIREFLIX_API_KEY!,
    },
    body: JSON.stringify({
      query: createPositionMutation,
      variables
    }),
  });
  
  const data = await response.json();
  console.log('📥 Hireflix: Position creation response:', JSON.stringify(data, null, 2));
  
  if (data.errors) {
    console.error('❌ Hireflix: Position creation failed:', data.errors);
    throw new Error(`Hireflix position creation failed: ${data.errors.map((e: any) => e.message).join(', ')}`);
  }
  
  const createdPosition = data.data?.Position?.create;
  if (!createdPosition) {
    throw new Error('No position data returned from Hireflix');
  }
  
  console.log('✅ Hireflix: Position created successfully');
  console.log('🆔 Hireflix: Position ID:', createdPosition.id);
  
  // Now add questions to the position
  if (position.questions && position.questions.length > 0) {
    console.log('📝 Hireflix: Adding questions to position...');
    await addQuestionsToHireflixPosition(createdPosition.id, position.questions);
  }
  
  return createdPosition;
}

async function addQuestionsToHireflixPosition(positionId: string, questions: any[]) {
  const HIREFLIX_API_KEY = process.env.HIREFLIX_API_KEY;
  const HIREFLIX_API_URL = 'https://api.hireflix.com/me';
  
  console.log(`📝 Hireflix: Adding ${questions.length} questions to position ${positionId}`);
  
  for (const question of questions) {
    try {
      const addQuestionMutation = `
        mutation AddQuestion($positionId: String!, $question: String!, $type: String!, $timeLimit: Int) {
          Position(id: $positionId) {
            addQuestion(
              question: $question,
              type: $type,
              timeLimit: $timeLimit
            ) {
              id
              question
            }
          }
        }
      `;
      
      const variables = {
        positionId: positionId,
        question: question.question,
        type: question.type === 'video' ? 'VIDEO' : 'TEXT',
        timeLimit: question.timeLimit || 120
      };
      
      console.log('📤 Hireflix: Adding question:', question.question.substring(0, 50) + '...');
      
      const response = await fetch(HIREFLIX_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': HIREFLIX_API_KEY!,
        },
        body: JSON.stringify({
          query: addQuestionMutation,
          variables
        }),
      });
      
      const data = await response.json();
      
      if (data.errors) {
        console.error('❌ Hireflix: Question addition failed:', data.errors);
        // Continue with other questions even if one fails
      } else {
        console.log('✅ Hireflix: Question added successfully');
      }
      
    } catch (error) {
      console.error('❌ Hireflix: Error adding question:', error);
      // Continue with other questions
    }
  }
  
  console.log('✅ Hireflix: Finished adding questions to position');
}
