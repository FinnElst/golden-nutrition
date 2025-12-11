import { runQuery } from '@/lib/database';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    
    let query = 'SELECT * FROM products WHERE 1=1';
    let params = [];
    
    if (category) {
      // Validate category
      const validCategories = ['whey', 'casein', 'plant', 'mass', 'amino', 'creatine', 'pre-workout'];
      if (!validCategories.includes(category)) {
        return Response.json({ error: 'Invalid category' }, { status: 400 });
      }
      query += ` AND category = ?`;
      params.push(category);
    }
    
    if (search) {
      // Validate search input
      if (typeof search !== 'string' || search.length > 100) {
        return Response.json({ error: 'Invalid search query' }, { status: 400 });
      }
      query += ` AND (name LIKE ? OR description LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }
    
    const products = await runQuery(query, params);
    
    return Response.json(products);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { name, price, description, image, category, stock } = await request.json();
    
    // Input validation
    if (!name || price === undefined || !description || !category || stock === undefined) {
      return Response.json({ error: 'All fields are required' }, { status: 400 });
    }
    
    // Type validation
    if (typeof name !== 'string' || typeof description !== 'string' || typeof category !== 'string') {
      return Response.json({ error: 'Invalid string fields' }, { status: 400 });
    }
    
    if (typeof price !== 'number' || typeof stock !== 'number') {
      return Response.json({ error: 'Price and stock must be numbers' }, { status: 400 });
    }
    
    // Value validation
    if (price < 0 || stock < 0) {
      return Response.json({ error: 'Price and stock must be non-negative' }, { status: 400 });
    }
    
    const validCategories = ['whey', 'casein', 'plant', 'mass', 'amino', 'creatine', 'pre-workout'];
    if (!validCategories.includes(category)) {
      return Response.json({ error: 'Invalid category' }, { status: 400 });
    }
    
    // Use parameterized query
    const query = `INSERT INTO products (name, price, description, image, category, stock) 
                   VALUES (?, ?, ?, ?, ?, ?)`;
    
    const result = await runQuery(query, [name, price, description, image || null, category, stock]);
    
    return Response.json({ success: true, result });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}