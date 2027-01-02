# DisplayAPI — Vercel Blob 이미지 URL

`GET /display?text=...` 요청을 받아 검정 배경에 흰 본문과 TeamCloud 워터마크를
렌더링한 PNG를 생성합니다. 이미지를 Vercel Blob에 저장하고 JSON으로 URL을 반환합니다.

## 응답 형식

```json
{
  "ok": true,
  "mimeType": "image/png",
  "url": "https://YOUR_STORE.public.blob.vercel-storage.com/display/image-RANDOM.png"
}
```

- `url`: 저장된 PNG의 공개 URL. 브라우저에서 열거나 `<img src>`에 사용할 수 있습니다.
- 기존 `base64`, `dataUri`, `encoding` 필드는 반환하지 않습니다.

## 배포 및 Blob 연결 (Vercel CLI 불필요)

1. 이 폴더의 파일을 GitHub 저장소에 업로드합니다.
2. Vercel에서 해당 저장소를 Import 합니다.
3. Framework Preset은 `Other`로 설정합니다.
4. 프로젝트의 **Storage → Create Storage → Blob**에서 **Public** 저장소를 만들고
   Production/Preview 환경에 연결합니다. 기존 저장소는 **Projects → Connect to Project**로 연결합니다.
5. 별도 Build Command / Output Directory 없이 Deploy 합니다. 기존 배포에 저장소를
   새로 연결했다면 연결된 환경 설정을 반영하도록 재배포합니다.

Vercel이 [package.json](./package.json)의 의존성을 자동으로 설치합니다.
Blob SDK는 연결된 프로젝트의 OIDC 인증 정보를 사용합니다. 읽기/쓰기 토큰을 사용할 경우
저장소 연결 설정에서 **Add a read-write token env var to this connection**을 선택해
`BLOB_READ_WRITE_TOKEN`을 추가합니다. 인증 정보는 코드나 Git에 저장하지 않습니다.

설정 참고: [Vercel 서버 업로드 안내](https://vercel.com/docs/vercel-blob/server-upload).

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
  document.querySelector("#preview").src = result.url;
}
```

```html
<img id="preview" alt="생성된 텍스트 이미지">
```

## 주의

이 API 주소는 이미지 자체가 아닌 JSON을 반환합니다. 이미지를 표시할 때는 응답의 `url`을 사용합니다.
텍스트는 SVG XML escape 처리 후 PNG로 렌더링됩니다. 각 성공 요청은 고유한 파일명으로
새 이미지를 저장하므로 같은 문구를 다시 요청해도 별도 파일이 생성됩니다.
공개 URL은 링크를 가진 누구나 열 수 있으며 저장·다운로드 사용량이 발생합니다.

`GET /health`는 `{ "ok": true, "service": "DisplayAPI", "output": "url" }`을 반환하며
이미지를 생성하거나 업로드하지 않습니다. 저장소 인증 상태까지 검사하는 경로는 아닙니다.
빈 텍스트는 400, 지원하지 않는 메서드는 405, 이미지 생성 또는 업로드 실패는 500을 반환합니다.
