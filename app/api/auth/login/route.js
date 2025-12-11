import { runQuerySingle } from '@/lib/database';
import { cookies } from 'next/headers';

export async function POST(request) {
  try {
    const { username, password } = await request.json();
    
    // Input validation
    if (!username || !password) {
      return Response.json({ error: 'Username and password are required' }, { status: 400 });
    }
    
    if (typeof username !== 'string' || typeof password !== 'string') {
      return Response.json({ error: 'Invalid input format' }, { status: 400 });
    }
    
    // Use parameterized query to prevent SQL injection
    const query = `SELECT * FROM users WHERE username = ? AND password = ?`;
    
    const user = await runQuerySingle(query, [username, password]);
    
    if (user) {
      const cookieStore = await cookies();
      cookieStore.set('user', JSON.stringify({
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }), {
        httpOnly: false, 
        secure: false,  
        sameSite: 'lax', // Changed from 'none' to 'lax'
        path: '/'        // Make sure cookie is available site-wide
      });
      
      return Response.json({ 
        success: true, 
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role
        }
      });
    } else {
      return Response.json({ error: 'Invalid credentials' }, { status: 401 });
    }
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}