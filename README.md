# 경험 기반 직무 탐색 (AI 안내 챗봇 포함)

살림·육아 경험을 국가직무능력표준(NCS) 직업기초능력 7가지로 분석하고, 희망 조건에 맞는 추천 직업과 서울 새일센터 교육·자격증·구인 공고 실행 계획을 안내하는 웹 애플리케이션입니다. 오른쪽 아래 챗봇 버튼을 통해 Gemini API 기반 안내 챗봇을 이용할 수 있습니다.

## Vercel 배포 방법 (GitHub 연동)

1. 이 저장소를 GitHub에 업로드합니다.
2. Vercel에서 **Add New Project** → 해당 GitHub 저장소를 선택합니다.
3. **Environment Variables**에 아래 변수를 추가합니다.
   - `GEMINI_API_KEY`: Google Gemini API 키
4. **Deploy**를 누르면 프론트엔드(`vite build`)와 서버리스 API(`/api/chat.ts`)가 함께 배포됩니다.

## 로컬 실행 방법

1. 의존성 설치
   ```bash
   npm install
   ```

2. 환경 변수 설정
   `.env.example`을 참고하여 `.env` 파일을 만들고 `GEMINI_API_KEY`를 입력합니다.
   ```env
   GEMINI_API_KEY="YOUR_GOOGLE_GEMINI_API_KEY"
   ```

3. 개발 서버 실행
   ```bash
   npm run dev
   ```
