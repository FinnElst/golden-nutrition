import { runQuery, runInsert } from '@/lib/database';
import { cookies } from 'next/headers';

export async function GET(request) {
  try {
    const cookieStore = await cookies();
    const userCookie = cookieStore.get('user');
    
    if (!userCookie) {
      return Response.json({ error: 'Not authenticated' }, { status: 401 });
    }
    
    const user = JSON.parse(userCookie.value);
    
    const query = `SELECT c.*, p.name, p.price, p.image FROM cart c 
                   JOIN products p ON c.product_id = p.id 
                   WHERE c.user_id = ${user.id}`;
    
    const cartItems = await runQuery(query);
    
    return Response.json(cartItems);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { productId, quantity } = await request.json();
    const cookieStore = await cookies();
    const userCookie = cookieStore.get('user');
    
    if (!userCookie) {
      return Response.json({ error: 'Not authenticated' }, { status: 401 });
    }
    
    const user = JSON.parse(userCookie.value);
    
    const query = `INSERT INTO cart (user_id, product_id, quantity) VALUES (${user.id}, ${productId}, ${quantity})`;
    
    const result = await runInsert(query);
    
    return Response.json({ success: true, result });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const cartId = searchParams.get('id');
    
    const query = `DELETE FROM cart WHERE id = ${cartId}`;
    
    await runQuery(query);
    
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}