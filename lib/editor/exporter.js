// 카드를 PNG로 저장한다. 내려받기가 막힌 기기는 그림을 길게 눌러 저장하도록 창에 띄운다 (EDIT-004)
const fileName = i => `cardnews-${String(i + 1).padStart(2, '0')}.png`;

/**
 * @param {{ render: (canvas, i) => void, dialog: (title, body, blobs?) => void }} io
 * @param {number[]} indexes 저장할 카드 번호
 */
export async function savePngs({ render, dialog }, indexes) {
  const blobs = await Promise.all(indexes.map(i => new Promise(r => { const o = document.createElement('canvas'); render(o, i); o.toBlob(r, 'image/png'); })));
  indexes.forEach((i, n) => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blobs[n]); a.download = fileName(i);
    document.body.appendChild(a); a.click(); a.remove();
  });
  dialog('저장했어요', indexes.length > 1
    ? `카드 ${indexes.length}장을 순서대로 내려받았어요. 내려받기가 시작되지 않았다면 아래 그림을 길게 누르거나(휴대폰) 마우스 오른쪽 버튼으로 눌러 저장하세요.`
    : '내려받기가 시작되지 않았다면 아래 그림을 길게 누르거나(휴대폰) 마우스 오른쪽 버튼으로 눌러 저장하세요.', blobs);
}
