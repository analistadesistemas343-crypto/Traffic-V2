// The file contents for the current environment will overwrite these during build.
// The build system defaults to the dev environment which uses `environment.ts`, but if you do
// `ng build --env=prod` then `environment.prod.ts` will be used instead.
// The list of which env maps to which file can be found in `.angular-cli.json`.

export const environment = {
  production: false,
  urlApi: 'http://localhost:3000/api',
  urlApiUpload: 'http://localhost:3001/api',
  urlApiComparendos: 'http://localhost:3002/api',
  urlApiAuth: 'http://localhost:3003/api',
  urlApiCore: 'http://localhost:3005/api',
  urlApiSocket: 'http://localhost:3010',
  urlApiPdf: 'http://localhost:3007/api',
  urlApiReports: 'http://localhost:3008/api',
  urlQueueSubpoena: 'http://localhost:3009/api',
  pathSocket: "/socket.io",
  cripKey: '2oK0mPyLeTr4F!cS0Ft2E.'
};
