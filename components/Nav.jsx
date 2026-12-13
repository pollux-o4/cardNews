import AuthButton from './AuthButton';
import NavCta from './NavCta';

// 링크는 일반 <a>로 둔다: 편집기는 페이지를 새로 열어야 깨끗하게 시작한다
export default function Nav({ current }) {
  return (
    <nav className="nav" id="nav">
      <div className="wrap">
        <a className="logo" href="/"><i></i>카드뉴스 메이커</a>
        <a className="link" href="/templates/" aria-current={current === 'templates' ? 'page' : undefined}>템플릿</a>
        <a className="link" href="/guide/" aria-current={current === 'guide' ? 'page' : undefined}>사용법</a>
        <AuthButton />
        <NavCta />
      </div>
    </nav>
  );
}
