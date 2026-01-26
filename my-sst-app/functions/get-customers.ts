import { db } from './db/index';
import { customer } from './db/schema'; // Теперь импортируем customer

export const handler = async () => {
  try {
    // Получаем всех клиентов из новой таблицы 'customer'
    const allCustomers = await db.select().from(customer);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        // Добавляем CORS, чтобы фронтенд мог спокойно забирать данные
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify(allCustomers),
    };
  } catch (error: any) {
    console.error('Fetch error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        message: 'Failed to fetch customers',
        error: error.message,
      }),
    };
  }
};
