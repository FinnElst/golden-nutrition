import { runQuerySingle, runInsert } from '@/lib/database';

export async function POST(request) {
  try {
    const { username, email, password } = await request.json();
    
    // Input validation
    if (!username || !email || !password) {
      return Response.json({ error: 'All fields are required' }, { status: 400 });
    }
    
    if (typeof username !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return Response.json({ error: 'Invalid input format' }, { status: 400 });
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return Response.json({ error: 'Invalid email format' }, { status: 400 });
    }
    
    // Username validation (alphanumeric only)
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    if (!usernameRegex.test(username)) {
      return Response.json({ error: 'Username must be 3-20 characters, alphanumeric and underscore only' }, { status: 400 });
    }
    
    // Password strength validation
    if (password.length < 6) {
      return Response.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
    }
    
    // Check if user already exists
    const existingUser = await runQuerySingle('SELECT id FROM users WHERE username = ? OR email = ?', [username, email]);
    if (existingUser) {
      return Response.json({ error: 'Username or email already exists' }, { status: 400 });
    }
    
    // Use parameterized query
    const query = `INSERT INTO users (username, email, password) VALUES (?, ?, ?)`;
    
    const result = await runInsert(query, [username, email, password]);
    
    return Response.json({ 
      success: true, 
      user: { id: result.id, username, email },
      message: 'User registered successfully' 
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}