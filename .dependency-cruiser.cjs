// 의존 방향: app → components → lib. lib/cards는 그림만 그리는 바닥 층이라 화면·저장·계정을 모른다 (ARCH-001)
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    { name: 'no-circular', severity: 'error', from: {}, to: { circular: true } },
    { name: 'no-unresolvable', severity: 'error', from: {}, to: { couldNotResolve: true } },
    {
      name: 'lib-no-ui',
      comment: 'lib는 React 화면(app·components)을 import하지 않는다',
      severity: 'error',
      from: { path: '^lib/' },
      to: { path: '^(app|components)/' },
    },
    {
      name: 'cards-is-leaf',
      comment: 'lib/cards는 다른 lib 모듈·외부 패키지를 쓰지 않는다',
      severity: 'error',
      from: { path: '^lib/cards/' },
      to: { pathNot: '^lib/cards/' },
    },
    {
      name: 'components-no-app',
      severity: 'error',
      from: { path: '^components/' },
      to: { path: '^app/' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '^(node_modules|out|\\.next)' },
    // '@/…' 경로는 jsconfig.json의 paths로 푼다
    tsConfig: { fileName: 'jsconfig.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default'],
    },
  },
};
