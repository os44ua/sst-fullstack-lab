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
            link: [database],
            copyFiles: [{ from: '/functions/drizzle', to: 'drizzle' }],
          },
        },
      },
    });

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
      vpc: vpc, // ВЕРНИТЕ ЭТУ СТРОКУ (вместо undefined)
      environment: {
        // Явно заставляем использовать внутренний адрес базы
        DB_HOST: database.host,
      },
      copyFiles: [{ from: '/functions/drizzle', to: 'drizzle' }],
    });

    // Создаем компонент для Next.js
    /*const site = new sst.aws.Nextjs('MyWeb', {
      path: 'web', // Путь к папке, которую мы только что создали
      link: [database], // Магия SST: даем фронтенду прямой доступ к базе данных
      openNext: {
        features: {
          imageOptimization: false, // Это у нас уже было
        },
        // Добавляем вот это, чтобы Windows не ломалась на установке зависимостей:
        install: {
          packages: [],
        },
      },
    });
*/
    /*const site = new sst.aws.Nextjs('MyWeb', {
      path: 'web',
      link: [database],
      vpc,
      // Включаем этот флаг, чтобы SST использовал более старый,
      // но стабильный для Windows метод сборки
      transform: {
        server: {
          handler: {
            architecture: 'x86_64', // Иногда ARM на Windows глючит при сборке
          },
        },
      },
      openNext: {
        features: {
          imageOptimization: false,
        },
        // ПОЛНОСТЬЮ вырезаем попытки установки доп. пакетов
        install: {
          packages: [],
        },
      },
    });*/
    /*const site = new sst.aws.Nextjs('MyWeb', {
      path: 'web',
      link: [database],
      vpc,

      // 1. ИНСТРУКЦИЯ ДЛЯ DOCKER:
      // Мы указываем путь к "образу" (шаблону системы),
      // в котором будет происходить сборка.
      image: 'public.ecr.aws/sam/build-nodejs20.x:latest',
      architecture: 'arm64', // или "x86_64", если arm64 не подхватит
      // 2. ЧТО ИМЕННО СОБИРАТЬ:
      build: {
        bundle: 'web', // SST возьмет папку web и отправит её в Docker
      },

      openNext: {
        features: {
          imageOptimization: false,
        },
      },
    });
*/
    return {
      apiUrl: api.url,
      databaseHost: database.host,
      //siteUrl: site.url, // Добавляем ссылку на сайт в итоговый вывод
    };
  },
});
