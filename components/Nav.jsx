import { NAV_LINKS } from '@/lib/site';
import AuthButton from './AuthButton';
import NavCta from './NavCta';

// 링크는 일반 <a>로 둔다: 편집기는 페이지를 새로 열어야 깨끗하게 시작한다
export default function Nav({ current }) {
  return (
    <nav className="nav" id="nav">
      <div className="wrap">
        <a className="logo" href="/">
          <i></i>카드뉴스 메이커
        </a>
        {NAV_LINKS.map(l => (
          <a key={l.key} className="link" href={l.href} aria-current={current === l.key ? 'page' : undefined}>
            {l.label}
          </a>
        ))}
        <AuthButton />
        <NavCta />
      </div>
    </nav>
  );
}
