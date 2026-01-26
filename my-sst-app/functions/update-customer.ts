import { db } from './db/index';
import { customer } from './db/schema'; // Заменяем user на customer
import { eq } from 'drizzle-orm';

export const handler = async (event: any) => {
  try {
    // ID клиента теперь строка (UUID)
    const customerId = event.pathParameters.id;
    const body = JSON.parse(event.body || '{}');
    const newName = body.name;

    if (!newName) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: 'Name is required' }),
      };
    }

    // Обновляем данные в таблице 'customer'
    const updatedCustomer = await db
      .update(customer) // Меняем целевую таблицу
      .set({
        name: newName,
        description: body.description, // Добавляем возможность обновить описание
        // Поле updatedAt мы убрали из схемы клиента для упрощения,
        // но если решишь добавить его в schema.ts, раскомментируй строку ниже:
        // updatedAt: new Date(),
      })
      .where(eq(customer.id, customerId)) // Поиск по UUID
      .returning();

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        message: 'Customer updated successfully!',
        customer: updatedCustomer[0],
      }),
    };
  } catch (error) {
    console.error('Update error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        message: 'Failed to update customer',
        error: String(error),
      }),
    };
  }
};
