# DisplayAPI — Vercel Base64 PNG

`GET /display?text=...` 요청을 받아 흰 배경에 텍스트를 렌더링한 PNG를 생성하고,
JSON 응답에 Base64 문자열로 반환합니다.

## 응답 형식

```json
{
  "ok": true,
  "mimeType": "image/png",
  "encoding": "base64",
  "base64": "iVBORw0KGgo...",
  "dataUri": "data:image/png;base64,iVBORw0KGgo..."
}
```

- `base64`: PNG 파일의 Base64 본문
- `dataUri`: 브라우저의 `<img src>` 등에 바로 넣을 수 있는 Data URL

## 배포

1. 이 폴더의 파일을 GitHub 저장소에 업로드합니다.
2. Vercel에서 해당 저장소를 Import 합니다.
3. Framework Preset은 `Other`로 설정합니다.
4. 별도 Build Command / Output Directory 없이 Deploy 합니다.

Vercel이 `package.json`의 `@resvg/resvg-js` 의존성을 설치합니다.

## 호출 예시

```text
https://YOUR_PROJECT.vercel.app/display?text=TeamCloud
```

## JavaScript 사용 예시

```js
const response = await fetch(
  "https://YOUR_PROJECT.vercel.app/display?text=" +
  encodeURIComponent("안녕하세요")
);

const result = await response.json();

if (result.ok) {
  document.querySelector("#preview").src = result.dataUri;
  // 또는: result.base64 를 별도로 저장/전달
}
```

```html
<img id="preview" alt="생성된 텍스트 이미지">
```

## 주의

이 API는 HTML 페이지가 아니라 `image/png` Base64 데이터를 JSON으로 반환합니다.
텍스트는 SVG XML escape 처리 후 PNG로 렌더링됩니다.
