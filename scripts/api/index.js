const fs = require('fs');
const { codegen } = require('./bundle');

if (fs.existsSync('src/api/generated')) {
  fs.rmSync('src/api/generated', { recursive: true });
}

codegen({
  methodNameMode: 'operationId',
  remoteUrl: 'https://music.tinasoft.io/api/v1/v3/api-docs',
  outputDir: 'src/api/generated',
  multipleFileMode: true,
  fetcherImportPath: '../../Fetcher',
  showErrorRequests: [{ path: '/cms/song', method: 'get' }],
  modelMode: 'interface',
});
