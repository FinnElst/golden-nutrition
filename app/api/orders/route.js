import { runQuery, runInsert } from '@/lib/database';
import { cookies } from 'next/headers';

export async function POST(request) {
  try {
    const { cartItems, total } = await request.json();
    const cookieStore = await cookies();
    const userCookie = cookieStore.get('user');
    
    if (!userCookie) {
      return Response.json({ error: 'Not authenticated' }, { status: 401 });
    }
    
    const user = JSON.parse(userCookie.value);
    
    const orderQuery = `INSERT INTO orders (user_id, total) VALUES (${user.id}, ${total})`;
    const orderResult = await runInsert(orderQuery);
    
    for (const item of cartItems) {
      const itemQuery = `INSERT INTO order_items (order_id, product_id, quantity, price) 
                         VALUES (${orderResult.id}, ${item.product_id}, ${item.quantity}, ${item.price})`;
      await runInsert(itemQuery);
    }
    
    const clearCartQuery = `DELETE FROM cart WHERE user_id = ${user.id}`;
    await runQuery(clearCartQuery);
    
    return Response.json({ success: true, orderId: orderResult.id });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const cookieStore = await cookies();
    const userCookie = cookieStore.get('user');
    
    if (!userCookie) {
      return Response.json({ error: 'Not authenticated' }, { status: 401 });
    }
    
    const user = JSON.parse(userCookie.value);
    
    // VULNERABLE - Direct injection
    const query = `SELECT o.*, GROUP_CONCAT(p.name || ' x' || oi.quantity) as items
                   FROM orders o 
                   LEFT JOIN order_items oi ON o.id = oi.order_id
                   LEFT JOIN products p ON oi.product_id = p.id
                   WHERE o.user_id = ${user.id}
                   GROUP BY o.id
                   ORDER BY o.created_at DESC`;
    
    const orders = await runQuery(query);
    
    return Response.json(orders);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}