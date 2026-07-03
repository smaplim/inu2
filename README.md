# inu2

개인 아이디어/글을 올리는 블로그 + 투표 페이지. HTML/CSS/JS로만 만든 정적 사이트이며 GitHub Pages로 배포합니다.

## 새 글 작성하기

1. `posts/` 폴더에 `YYYY-MM-DD-slug.md` 형식으로 마크다운 파일을 작성합니다.
2. `posts/posts.json`에 아래 형식으로 항목을 추가합니다 (배열 맨 위 또는 아무 위치나 가능, 날짜 기준 최신순 정렬됨).

```json
{ "slug": "2026-07-04-my-post", "title": "글 제목", "date": "2026-07-04" }
```

3. 커밋 후 push하면 GitHub Pages에 반영됩니다.

지원하는 마크다운 문법: 제목(`#`~`######`), 굵게(`**`), 기울임(`*`), 링크(`[text](url)`), 인라인/펜스 코드(`` ` `` / ` ``` `), 순서/비순서 리스트, 문단.

## 투표(Poll) 설정하기

투표 결과를 실제로 누적 저장하려면 Firebase(Firestore, 무료 Spark 플랜)가 필요합니다.

1. [Firebase 콘솔](https://console.firebase.google.com)에서 새 프로젝트를 만듭니다.
2. Build > Firestore Database에서 데이터베이스를 생성합니다 (테스트 모드로 시작 가능).
3. 프로젝트 설정 > 일반 > "내 앱"에서 웹 앱을 추가하고, 표시되는 `firebaseConfig` 값을 `js/firebase-config.js`에 그대로 붙여넣습니다.
4. Firestore > 규칙에서 아래와 같이 `polls` 컬렉션만 카운트 증가를 허용하도록 제한합니다:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /polls/{pollId} {
      allow read: if true;
      allow write: if request.resource.data.diff(resource.data).affectedKeys()
                      .hasOnly(request.resource.data.keys())
                   && request.resource.data.keys().hasAny(['option_0','option_1','option_2','option_3','option_4']);
    }
  }
}
```

5. `js/poll.js`의 `POLLS` 배열에 문항과 선택지를 추가/수정합니다.

## GitHub Pages 배포

1. GitHub 저장소 Settings > Pages에서 배포 브랜치를 `main` (root)로 설정합니다.
2. `https://<username>.github.io/<repo>/` 로 접속해 확인합니다.

## 로컬에서 확인하기

```
python3 -m http.server 8000
```

브라우저에서 `http://localhost:8000` 접속.
