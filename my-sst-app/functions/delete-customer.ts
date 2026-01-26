import { db } from './db/index';
import { customer } from './db/schema'; // Заменяем user на customer
import { eq } from 'drizzle-orm';

export const handler = async (event: any) => {
  // ID клиента приходит как строка (UUID) из параметров пути
  const customerId = event.pathParameters.id;

  try {
    // Выполняем удаление из таблицы клиентов
    await db.delete(customer).where(eq(customer.id, customerId));

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*', // Разрешаем доступ для тестов
      },
      body: JSON.stringify({
        message: `Customer with ID ${customerId} deleted successfully`,
      }),
    };
  } catch (error: any) {
    console.error('Delete error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        message: 'Failed to delete customer',
        error: error.message,
      }),
    };
  }
};
