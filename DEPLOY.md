# 배포 방법 (Vercel)

## 1. 처음 한 번
1. https://vercel.com 에 GitHub 계정으로 로그인합니다.
2. **Add New → Project** 에서 `English-Escape` 저장소를 고릅니다.
3. **Environment Variables** 에 두 개를 넣습니다. 값은 `.env.local` 과 같습니다.
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
4. **Deploy** 를 누릅니다. 끝나면 `https://○○○.vercel.app` 주소가 생깁니다.

(`vercel.json` 이 있어서 `/learn` 같은 주소에서 새로고침해도 오류가 나지 않습니다.)

## 2. Supabase 로그인 주소 등록
Supabase 대시보드 → **Authentication → URL Configuration**
- **Site URL** 과 **Redirect URLs** 에 배포 주소(`https://○○○.vercel.app`)를 추가합니다.

## 3. 음성(TTS) 함수 배포
`supabase/functions/tts/index.ts` 내용을 Supabase 대시보드 → **Edge Functions → dynamic-api** 에 붙여넣고 **Deploy** 합니다.
Emma·Sarah 목소리는 Secrets 의 `OPENROUTER_TTS_VOICE_EMMA`, `OPENROUTER_TTS_VOICE_SARAH` 에 들어 있습니다.

## 4. 그 뒤 업데이트
코드를 고치고 `git push` 하면 Vercel 이 자동으로 다시 배포합니다.

## 배포 전 확인
- `npm run build` 가 오류 없이 끝나는지
- 로그인, 소리(배경음·효과음·목소리)가 배포 주소에서도 나오는지
