export default $config({
  app(input) {
    return {
      name: 'my-sst-app',
      removal: input?.stage === 'production' ? 'retain' : 'remove',
      home: 'aws',
    };
  },
  async run() {
    const api = new sst.aws.Function('MyFunction', {
      handler: 'index.handler',
      url: true,
    });

    return {
      url: api.url,
    };
  },
});
