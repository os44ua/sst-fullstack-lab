export default $config({
  app(input) {
    return {
      name: 'my-sst-app',
      removal: input?.stage === 'production' ? 'retain' : 'remove',
      home: 'aws',
    };
  },
  async run() {
    const api = new sst.aws.ApiGatewayV2('api', {
      transform: {
        route: {
          handler: {
            memory: '512 MB',
            timeout: '10 seconds',
          },
        },
      },
    });

    api.route('GET /', 'functions/hello.handler');
    api.route('GET /users', 'functions/users.handler');

    return {
      apiUrl: api.url,
    };
  },
});
