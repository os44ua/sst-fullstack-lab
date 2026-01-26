import { db } from './db/index';
import { customer } from './db/schema'; // Импортируем customer

export const handler = async (event: any) => {
  try {
    const body = JSON.parse(event.body || '{}');
    const nameToInsert = body.name || 'Anonymous Client';
    const emailToInsert =
      body.email ||
      `${nameToInsert
        .toLowerCase()
        .replace(/\s+/g, '')}-${Date.now()}@example.com`;

    const newCustomer = await db
      .insert(customer) // Заменили user на customer
      .values({
        id: crypto.randomUUID(), // Генерируем уникальный ID
        name: nameToInsert,
        email: emailToInsert,
        description: body.description || 'No description provided',
        createdAt: new Date(),
      })
      .returning();

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*', // Чтобы удобно было слать запросы
      },
      body: JSON.stringify({
        message: 'Customer created successfully!',
        customer: newCustomer[0],
      }),
    };
  } catch (error) {
    console.error(error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        message: 'Failed to create customer',
        error: String(error),
      }),
    };
  }
};
