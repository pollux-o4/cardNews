// 정적 사이트로 내보내 Cloudflare Pages에 올린다 (out/ 폴더)
export default {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
};
