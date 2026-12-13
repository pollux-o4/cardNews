import { FOOTER_LINKS } from '@/lib/site';

export default function Footer() {
  return (
    <footer id="foot">
      <div className="wrap">
        <span>카드뉴스 메이커 · 광고로 운영되는 무료 서비스</span>
        <nav>
          {FOOTER_LINKS.map(l => (
            <a key={l.key} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
