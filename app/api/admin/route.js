import { runQuery } from '@/lib/database';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    // Remove the dangerous 'query' parameter completely
    
    let sqlQuery = 'SELECT * FROM users WHERE 1=1';
    let params = [];
    
    if (userId) {
      // Validate userId is a number
      const userIdNum = parseInt(userId);
      if (isNaN(userIdNum) || userIdNum <= 0) {
        return Response.json({ error: 'Invalid user ID' }, { status: 400 });
      }
      sqlQuery += ` AND id = ?`;
      params.push(userIdNum);
    }
    
    const users = await runQuery(sqlQuery, params);
    
    return Response.json(users);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { action, userId, data } = await request.json();
    
    // Validate userId
    const userIdNum = parseInt(userId);
    if (isNaN(userIdNum) || userIdNum <= 0) {
      return Response.json({ error: 'Invalid user ID' }, { status: 400 });
    }
    
    let query = '';
    let params = [];
    
    switch (action) {
      case 'delete':
        query = `DELETE FROM users WHERE id = ?`;
        params = [userIdNum];
        break;
      case 'update':
        // Validate update data
        if (!data || typeof data !== 'object') {
          return Response.json({ error: 'Invalid update data' }, { status: 400 });
        }
        
        const { username, email, role } = data;
        
        // Validate inputs
        if (!username || !email || !role) {
          return Response.json({ error: 'Missing required fields' }, { status: 400 });
        }
        
        if (typeof username !== 'string' || typeof email !== 'string' || typeof role !== 'string') {
          return Response.json({ error: 'Invalid input types' }, { status: 400 });
        }
        
        // Validate role
        if (!['user', 'admin'].includes(role)) {
          return Response.json({ error: 'Invalid role' }, { status: 400 });
        }
        
        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          return Response.json({ error: 'Invalid email format' }, { status: 400 });
        }
        
        query = `UPDATE users SET username = ?, email = ?, role = ? WHERE id = ?`;
        params = [username, email, role, userIdNum];
        break;
      // Remove the dangerous 'raw' action completely
      default:
        return Response.json({ error: 'Invalid action' }, { status: 400 });
    }
    
    const result = await runQuery(query, params);
    
    return Response.json({ success: true, result });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}