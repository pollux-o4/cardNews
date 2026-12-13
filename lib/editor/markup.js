// 편집기 화면 뼈대 (원래 아티팩트의 HTML). 편집기 코드가 id로 찾아 그린다
export default String.raw`<!-- 시작 안내 -->
<section data-view="start" hidden>
  <div class="ob">
    <div class="prog" id="prog"><i></i><i></i><i></i></div>
    <div class="ob-step" id="ob1">
      <h1>어떤 카드뉴스를<br>만들어 볼까요?</h1>
      <p class="sub">고른 주제에 맞는 예시 문구를 채워 드려요.</p>
      <div class="purp" id="purp"></div>
    </div>
    <div class="ob-step" id="ob2" hidden>
      <h1>분위기를 골라 주세요</h1>
      <p class="sub">추천 순서로 보여 드려요. 편집하면서 바꿀 수도 있어요.</p>
      <div class="grid" id="obGrid"></div>
    </div>
    <div class="ob-step" id="ob3" hidden>
      <h1>마지막으로,<br>어디에 올리나요?</h1>
      <p class="sub">카드 아래에 계정 이름이 들어가요. 비워 둬도 돼요.</p>
      <label class="field">인스타 계정<input type="text" id="obHandle" placeholder="@my_account" autocomplete="off"></label>
      <div class="lab field">비율
        <span class="seg" id="obRatio"><button data-v="1350" aria-pressed="true">세로 4:5 (추천)</button><button data-v="1080">정사각 1:1</button></span>
      </div>
    </div>
    <div class="ob-foot">
      <button id="obBack">이전</button>
      <button class="pri" id="obNext">다음</button>
    </div>
  </div>
</section>

<!-- 편집기 -->
<section data-view="editor" hidden>
  <div class="ed">
    <div class="ed-bar">
      <button class="ghost ico" id="edHome" aria-label="홈으로"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>
      <span class="count" id="count">1 / 4</span>
      <button class="ghost ico" id="undo" aria-label="되돌리기" title="되돌리기" disabled><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7H4V2"/><path d="M4 7a8 8 0 1 1-1 7"/></svg></button>
      <button class="ghost" id="edNew">새로</button>
      <button class="pri" id="saveAll">전체 저장</button>
    </div>
    <div class="ed-view">
      <div class="cvwrap">
        <canvas id="cv" width="1080" height="1350" aria-label="카드 미리보기. 글자를 누르면 그 자리에서 고칠 수 있어요"></canvas>
        <textarea id="inl" class="inl" hidden rows="1" spellcheck="false"></textarea>
        <div id="itb" class="itb" hidden role="toolbar" aria-label="글 도구">
          <span class="ifields fields" role="tablist" aria-label="고칠 칸"></span>
          <button id="iemph" type="button">강조</button>
          <select id="itype" aria-label="카드 형식"><option value="cover">표지</option><option value="body">본문</option><option value="list">목록</option><option value="quote">인용</option><option value="cta">마무리</option></select>
          <button id="idone" type="button" class="pri">완료</button>
        </div>
      </div>
      <div class="pager">
        <button id="prev" aria-label="이전 카드">‹</button>
        <button id="saveOne">이 카드 저장</button>
        <button id="next" aria-label="다음 카드">›</button>
      </div>
    </div>
    <div class="ed-strip" id="strip"></div>
    <div class="ed-panel">
      <div class="tabs" role="tablist" id="tabs">
        <button role="tab" data-t="text" aria-selected="true">배치</button>
        <button role="tab" data-t="design">디자인</button>
        <button role="tab" data-t="photo">사진</button>
        <button role="tab" data-t="cards">카드</button>
        <i class="tab-ink" aria-hidden="true"></i>
      </div>
      <div class="panes">
      <div class="pane" data-p="text">
        <p class="tip">글은 카드의 글자를 눌러 그 자리에서 고쳐요. 여기서는 카드 형식과 글자 위치를 바꿔요. <button class="ghost" id="tourAgain" style="min-height:32px;padding:0 4px;font-size:14px;color:var(--acc);text-decoration:underline">사용법 다시 보기</button></p>
        <div class="lab">형식<span class="seg" id="type"><button data-v="cover">표지</button><button data-v="body">본문</button><button data-v="list">목록</button><button data-v="quote">인용</button><button data-v="cta">마무리</button></span></div>
        <div class="lab" id="layoutBox">글자 위치<span class="seg" id="layout"><button data-v="top">위</button><button data-v="center">가운데</button><button data-v="bottom">아래</button></span></div>
      </div>
      <div class="pane" data-p="design" hidden>
        <div class="lab">템플릿<span class="tpl" id="edTpl"></span></div>
        <div class="lab">색<span class="sw" id="themes"></span></div>
        <label>글꼴<select id="font">
          <option value="Black Han Sans">검은고딕 · 굵고 강하게</option>
          <option value="Do Hyeon">도현 · 부드럽게</option>
          <option value="Pretendard">프리텐다드 · 깔끔하게</option>
          <option value="Gowun Batang">고운바탕 · 잡지처럼</option>
        </select></label>
        <label>글자 크기<input type="range" id="size" min="70" max="140" value="100"></label>
        <div class="lab">비율<span class="seg" id="ratio"><button data-v="1350">세로 4:5</button><button data-v="1080">정사각 1:1</button></span></div>
        <label>계정 이름<input type="text" id="handle" placeholder="@my_account" autocomplete="off"></label>
      </div>
      <div class="pane" data-p="photo" hidden>
        <p class="hint" style="font-size:15px">지금 카드에 배경 사진을 넣어요. 사진은 기기 밖으로 나가지 않아요.</p>
        <label class="btn pri" style="display:flex">사진 고르기<input type="file" id="img" accept="image/*" hidden></label>
        <button id="noImg">사진 빼기</button>
        <label>사진 어둡게<input type="range" id="dim" min="0" max="85" value="45"></label>
      </div>
      <div class="pane" data-p="cards" hidden>
        <div class="row"><button id="add">카드 추가</button><button id="dup">복제</button></div>
        <div class="row"><button id="left">앞으로 옮기기</button><button id="right">뒤로 옮기기</button></div>
        <button id="del">이 카드 삭제</button>
      </div>
      </div>
      <div class="ed-side"><div class="ad box">광고 영역</div></div>
    </div>
  </div>
</section>

<div class="shade" id="shade" hidden></div>
<div class="spot" id="spot" hidden aria-hidden="true"></div>
<div class="coach" id="coach" hidden role="dialog" aria-live="polite">
  <small id="coachN">1 / 4</small>
  <strong id="coachT"></strong>
  <span id="coachB" style="opacity:.82;font-size:15px;line-height:1.6"></span>
  <div class="row"><button class="ghost" id="coachSkip">건너뛰기</button><button class="ghost" id="coachPrev" hidden>이전</button><button class="pri" id="coachNext">다음</button></div>
</div>

<div class="sheet" id="sheet" hidden role="dialog" aria-label="글 고치기">
  <button class="sh-grab" id="shGrab" type="button" aria-label="키패드 접기"><i></i></button>
  <div class="sh-top">
    <div class="sh-fields fields" role="tablist" aria-label="고칠 칸"></div>
    <button id="shKbd" class="sh-kbd" type="button" aria-pressed="false" aria-label="기기 키보드로 바꾸기">⌨</button>
    <button id="shDone" class="pri" type="button">완료</button>
  </div>
  <div class="chips-row" id="chips" aria-label="낱말을 눌러 강조"></div>
  <div class="sh-tools">
    <button id="shEmph" type="button" aria-label="고른 부분 강조">*강조*</button>
    <select id="shType" aria-label="카드 형식"><option value="cover">표지</option><option value="body">본문</option><option value="list">목록</option><option value="quote">인용</option><option value="cta">마무리</option></select>
  </div>
  <div class="kpad" id="kpad" role="group" aria-label="키패드"></div>
</div>
<dialog id="dlg">
  <h3 id="dlgT">저장했어요</h3>
  <p class="hint" id="dlgB" style="color:var(--sub);margin-top:6px"></p>
  <div class="imgs" id="dlgImgs"></div>
  <div class="ad slim">광고 영역</div>
  <button class="ink" id="dlgClose" style="width:100%">확인</button>
</dialog>`;
