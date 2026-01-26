//import { interpolate } from '@pulumi/pulumi';
export default $config({
  app(input) {
    return {
      name: 'my-sst-app',
      removal: input?.stage === 'production' ? 'retain' : 'remove',
      home: 'aws',
    };
  },
  async run() {
    // VPC без NAT
    //const vpc = new sst.aws.Vpc('MyVpc');
    const vpc = new sst.aws.Vpc('MyVpc', { fast: true });

    // Security Group для PostgreSQL
    /*const dbSecurityGroup = new aws.ec2.SecurityGroup(
      'MyDatabaseSecurityGroup',
      {
        vpcId: vpc.id,
        description: 'Allow PostgreSQL access',
        ingress: [
          {
            protocol: 'tcp',
            fromPort: 5432,
            toPort: 5432,
            cidrBlocks: ['0.0.0.0/0'], // Разрешаем доступ отовсюду
          },
        ],
        egress: [
          {
            protocol: '-1',
            fromPort: 0,
            toPort: 0,
            cidrBlocks: ['0.0.0.0/0'],
          },
        ],
      }
    );
*/
    const dbSecurityGroup = new aws.ec2.SecurityGroup(
      'MyDatabaseSecurityGroup',
      {
        vpcId: vpc.id,
        description: 'Allow PostgreSQL access',
        ingress: [
          {
            // Это правило разрешает доступ отовсюду (для внешнего мира)
            protocol: 'tcp',
            fromPort: 5432,
            toPort: 5432,
            cidrBlocks: ['0.0.0.0/0'],
          },
          {
            // А это правило разрешает доступ ВСЕМУ внутри этой VPC (для наших функций)
            protocol: '-1',
            fromPort: 0,
            toPort: 0,
            self: true,
          },
        ],
        egress: [
          {
            protocol: '-1',
            fromPort: 0,
            toPort: 0,
            cidrBlocks: ['0.0.0.0/0'],
          },
        ],
      }
    );
    // База данных БЕЗ proxy
    const database = new sst.aws.Postgres('MyDatabase', {
      version: '16.3',
      vpc,
      // УБРАЛИ proxy: true
      transform: {
        instance: {
          instanceClass: 'db.t4g.micro', // Free Tier
          publiclyAccessible: true, // РАСКОММЕ/НТИТОВАЛА ДЛЯ АВТОРИХАЦИИ
          backupRetentionPeriod: 0,
          vpcSecurityGroupIds: [dbSecurityGroup.id],
        },
      },
    });

    const GeminiApiKey = new sst.Secret('GeminiApiKey');

    const api = new sst.aws.ApiGatewayV2('api', {
      cors: {
        allowOrigins: [
          'https://sst-fullstack-lab.vercel.app',
          'http://localhost:3000',
        ],
        allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowHeaders: ['Content-Type', 'Authorization', 'Cookie', 'Set-Cookie'],
        allowCredentials: true,
      },
      transform: {
        route: {
          handler: {
            memory: '512 MB',
            timeout: '30 seconds',
            link: [database, GeminiApiKey],
            copyFiles: [{ from: '/functions/drizzle', to: 'drizzle' }],
          },
        },
      },
    });

    api.route('POST /chat', 'functions/src/chat.handler');
    api.route('GET /', 'functions/hello.handler');
    api.route('GET /users', 'functions/users.handler');
    //api.route('GET /migrate', 'functions/migrate.handler');
    api.route('GET /migrate', {
      handler: 'functions/migrate.handler',
      link: [database],
      vpc: undefined, // Бесплатный интернет (как в auth)
      memory: '1025 MB', // Удваиваем память, чтобы Drizzle летал
      timeout: '60 seconds',
      environment: {
        DB_HOST: database.host,
      },
      copyFiles: [{ from: '/functions/drizzle', to: 'drizzle' }],
    });
    api.route('POST /users', 'functions/create-user.handler');
    api.route('DELETE /users/{id}', 'functions/delete-user.handler');
    api.route('PATCH /users/{id}', 'functions/update-user.handler');
    //api.route('ANY /api/auth/{proxy+}', 'functions/auth-handler.handler');
    api.route('ANY /api/auth/{proxy+}', {
      handler: 'functions/auth-handler.handler',
      link: [database],
      vpc: undefined,
      environment: {
        BETTER_AUTH_SECRET: 'LAB_STAGE_SECRET_KEY_FOR_OLGA_2026_PROJECT',
        BETTER_AUTH_URL:
          'https://7bscux9m8a.execute-api.us-east-1.amazonaws.com/api/auth', // BETTER_AUTH_URL: interpolate`${api.url}/api/auth`,
        GITHUB_CLIENT_ID: 'Ov23liSMRCYk5fM4fCnn',
        GITHUB_CLIENT_SECRET: 'd0a77a425d17a11a359b5061b71a672528cc9f37',
        DB_HOST: database.host,
      },
    });
    api.route('GET /manual-migrate', {
      handler: 'functions/manual-migrate.handler',
      link: [database],
      vpc: vpc,
      environment: {
        DB_HOST: database.host,
      },
      copyFiles: [{ from: '/functions/drizzle', to: 'drizzle' }],
    });

    // --- Маршруты для таблицы Customer (CRUD) ---

    // 1. Получение всех клиентов
    api.route('GET /customers', 'functions/get-customers.handler');

    // 2. Создание нового клиента
    api.route('POST /customers', 'functions/create-customer.handler');

    // 3. Удаление клиента по ID
    api.route('DELETE /customers/{id}', 'functions/delete-customer.handler');

    // 4. Обновление данных клиента по ID
    api.route('PATCH /customers/{id}', 'functions/update-customer.handler');

    return {
      apiUrl: api.url,
      databaseHost: database.host,
      //siteUrl: site.url, // Добавляем ссылку на сайт в итоговый вывод
    };
  },
});
