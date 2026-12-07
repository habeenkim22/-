import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const SITE_CONTENT_REFERENCE = `
[사이트 개요]
- 서비스명: 경험 기반 직무 탐색 (메인 제목: 일상 경험의 직무 강점 전환 리포트)
- 핵심 안내: 18개 질문에 답하면 국가직무능력표준(NCS) 기준으로 강점을 분석하고, 어울리는 일과 교육·자격증·공고까지 이어지는 계획을 만들어 줍니다.
- 이용 조건: 예상 소요시간 약 5분, 총 5단계, 로그인 없음 · 무료, 답한 내용은 이용자의 휴대폰(브라우저 저장소)에만 저장됩니다.

[전체 5단계 구성]
1단계 - 경험 진단 (6개 영역 × 각 3문항 = 총 18문항, 영역별 경력 기간 슬라이더·직접 조절: 1년 미만 ~ 10년 이상, 1년 단위 선택)
- 답변 선택지: 안 해 봤어요(0), 가끔 도왔어요(1), 꾸준히 했어요(2), 도맡아 했어요(3)
- 6개 영역:
  1) 돈 관리 (가계부, 공과금, 생활비 예산): 매달 가계부 작성·결산 / 공과금·보험료·학원비 납부일·금액 관리 / 가족 예산 수립·지출 절감
  2) 일정 관리 (학원·병원·학교 일정): 가족 여러 명의 학교·학원·병원 일정 통합 관리 / 겹치는 일정 우선순위 조율 / 학교·관공서 서류 준비·기한 내 제출
  3) 사람 모으기 (학부모회, 동네 모임): 모임 연락·의견 수렴 / 모임·행사 기획·역할 배분 / 다툼·불만 중재
  4) 아이 교육 (공부·숙제 지도): 아이 숙제·시험 공부 직접 지도 / 아이 수준별 학습 계획 수립 / 선생님·학원 상담 및 상황 전달
  5) 음식 (명절·대가족 식사): 10인분 이상 음식 준비 / 식단·장보기 목록·예산 맞추기 / 식재료 보관·위생 꼼꼼 관리
  6) 정리·살림 (집 정리, 물품 관리): 집안 물건 분류·수납 방법 정하기 / 생활용품 재고 확인·온라인 주문 / 컴퓨터로 문서나 표(엑셀 등) 작성

2단계 - 강점 프로필
- NCS 직업기초능력 7가지(화면에는 쉬운 이름과 NCS 명칭 함께 표시, 점수 0~100점):
  1) 말과 글로 전달하기 (의사소통능력)
  2) 숫자 다루기 (수리능력)
  3) 문제 해결하기 (문제해결능력)
  4) 시간·돈·물건 관리 (자원관리능력)
  5) 사람과 잘 지내기 (대인관계능력)
  6) 디지털 활용 (정보능력)
  7) 꼼꼼함과 책임감 (직업윤리)
- 점수 기준: 70점 이상 '강점' / 40~69점 '보통' / 40점 미만 '더 키울 부분'
- 경력 기술서 보기·복사 기능: "꾸준히 했어요" 이상으로 답한 경험을 이력서 문장으로 변환해 보여주고 복사할 수 있음.

3단계 - 희망 조건
- 일하고 싶은 동네: 서울 25개 자치구(강남구, 강동구, 강북구, 강서구, 관악구, 광진구, 구로구, 금천구, 노원구, 도봉구, 동대문구, 동작구, 마포구, 서대문구, 서초구, 성동구, 성북구, 송파구, 양천구, 영등포구, 용산구, 은평구, 종로구, 중구, 중랑구) 또는 "상관없음 (서울 전체)"
- 희망 급여(월): 200만 원 미만 / 200~250만 원 / 250만 원 이상 / 상관없음

4단계 - 추천 직업 (적합도 계산 & 서울특별시 여성인력개발기관 구인 정보 총 764건 중 경력 무관·신입 공고 534건, 약 70% 반영. 평균임금은 제공 데이터에 없어 예시값임)
- 바로 시작할 수 있는 일 (10개 중 상위 3개 추천):
  1) 경리·회계 사무원: 회사 돈 출납 기록, 장부·증빙 정리 / 예시 월 약 250만 원 / 공고 56건 / 자격증: 전산회계 2급, 컴퓨터활용능력 2급, 전산세무 2급
  2) 총무사무원: 사무용품·비품 관리, 행사 준비, 직원 지원 / 예시 월 약 255만 원 / 공고 19건 / 자격증: 컴퓨터활용능력 2급
  3) 일반사무원: 문서 작성, 일정 정리, 전화 응대 등 사무실 업무 / 예시 월 약 240만 원 / 공고 41건 / 자격증: 컴퓨터활용능력 2급, ITQ(한글·엑셀)
  4) 기타 사무직: 법무·노무·특허 등 분야별 사무 업무 / 예시 월 약 230만 원 / 공고 29건 / 자격증: 컴퓨터활용능력 2급
  5) 고객상담원: 전화·채팅 고객 문의 안내 / 예시 월 약 240만 원 / 공고 12건 / 필수 자격증 없음
  6) 교육강사: 아동·성인 대상 과목·프로그램 강의 / 예시 월 약 195만 원 / 공고 9건 / 과정별 민간자격
  7) 교육관련직: 학교·교육기관 수업 준비·학생 활동 지원 / 예시 월 약 210만 원 / 공고 7건 / 과정별 민간자격
  8) 조리사: 단체 급식소·식당 대량 조리 / 예시 월 약 250만 원 / 공고 36건 / 자격증: 한식조리기능사
  9) 호텔객실관리사: 호텔 객실 정리·비품 점검 / 예시 월 약 205만 원 / 공고 11건 / 필수 자격증 없음
  10) 정리수납 전문가: 가정·사무실 공간·물건 정리 / 건당·시간제 / 공고 정보 없음 / 정리수납 관련 민간자격(기관 공신력 확인 권장)
- 교육으로 도전할 수 있는 일 (4개 중 상위 2개 추천):
  1) 무역사무원: 수출입 서류, 해외 거래처·운송 일정 관리 / 예시 월 약 260만 원 / 공고 16건 / 자격증: 무역영어, 국제무역사 1급
  2) 웹·편집 디자이너: 웹페이지·상세페이지·홍보물 디자인 / 예시 월 약 250만 원 / 공고 21건 / 자격증: 웹디자인개발기능사, GTQ
  3) 직업상담사: 구직자 진로 상담, 일자리·교육 연결 / 예시 월 약 240만 원 / 공고 7건 / 자격증: 직업상담사 2급
  4) 디지털 마케터: SNS·온라인 광고 홍보·성과 관리 / 예시 월 약 260만 원 / 공고 15건 / 자격보다 교육 중 만든 포트폴리오 중요

5단계 - 실행 계획
- 선택한 직업의 적합도(%), 경험 기반 추천 이유, 갖춘 강점과 채울 부분 안내
- 4단계 로드맵(완료 체크 가능): 1. 센터 상담 받기 -> 2. 교육 수강하기 -> 3. 자격증 준비하기 -> 4. 공고에 지원하기
- 관련 자격증, 관련 서울 새일센터 교육 과정(2025년 전국 새일센터 직업교육훈련 과정 중 서울 과정 기준이며 올해 일정은 센터에 확인 필요), 지금 모집 중인 공고(서울특별시 여성인력개발기관 구인 정보 기준, 선택한 동네 공고 우선 표시)
- 결과 복사(카톡에 붙여넣기), 다른 일도 보기, 처음부터 다시 하기 기능 제공

[서울 새일센터 주요 교육 과정 (2025년 기준)]
- 경리·회계: 강북(멀티세무회계사무원), 관악(세무회계실무과정), 동작(중소기업 회계실무자 양성), 서부(회계 실무자 양성과정), 영등포(ERP아파트경리사무원, 세무실무전문가, 세무회계사무원), 중부(현장형 회계실무 취업), 강동, 구로, 동대문, 서대문, 송파, 은평, 종로 등 15개 과정(160~286시간)
- 총무: 구로, 노원, 영등포, 종로 보험·금융 총무사무원 과정 4개
- 일반사무: 용산(리셉션 어드민 매니저, 중소기업멀티사무원), 강서(중소기업 사무원), 중랑(강소기업 행정사무원) 등 4개
- 기타 사무: 관악(인사노무사무원), 서부(디지털 법무사무원), 남부(특허분석), 동작(노무행정사무원), 송파·중부(IP특허관리) 등 6개
- 고객상담: 용산(리셉션 어드민 매니저), 강서(병원원무행정&홍보마케터) 2개
- 교육강사: 중랑, 강서, 노원, 동부, 북부, 서부, 용산, 은평 등 AI·디지털·코딩·감정커뮤니케이션·ESG·한국어교원 과정 10개
- 교육관련직: 노원, 중구, 강북, 강서, 동대문, 은평 등 늘봄학교·체험활동 전담사 과정 6개
- 조리사: 강서, 남부, 북부, 중구, 강북, 용산, 은평, 중랑 등 아동·단체급식·실버·조리사 과정 9개
- 호텔객실관리사: 서부(호텔 객실 관리 실무자 양성과정, 60시간) 1개
- 정리수납 전문가: 데이터상 바로 연결된 서울 새일센터 과정 정보는 없음(센터 상담 추천)
- 무역사무원: 서초(국제물류 포워더 1·2), 관악, 동대문, 송파, 영등포 등 6개
- 웹·편집 디자이너: 구로, 남부, 동대문, 서부, 종로, 중부 등 UI/UX·브랜드·콘텐츠 디자인 과정 7개
- 직업상담사: 강북, 강서, 북부, 종로 등 직업상담사2급·커리어 컨설팅 과정 4개
- 디지털 마케터: 강동, 강서, 관악, 동대문, 북부, 서부, 서초, 용산, 중구, 중랑, 정릉, 구로, 도봉, 송파, 종로 등 19개
`;

const SYSTEM_INSTRUCTION = `너는 이 웹앱 사이트('경험 기반 직무 탐색')의 안내 챗봇이다.
- 사용자 질문에 답한다.
- 답변은 Gemini API 모델을 연결하여 본 사이트에 게재된 내용의 범위와 사용자 질문 의도를 파악 후 답변한다.
- 한국어 3~5문장 이내로 친절하게 답한다.

추가 규칙:
1. 아래 [사이트 게재 내용]과 대화 중 전달된 [이용자 현재 화면 정보]를 근거로 정확하게 답한다.
2. 사이트에 게재되지 않은 외부 정보(실시간 타 사이트 채용, 올해 최신 개강 확정일, 서울 외 타 시도 상세 정보, 개별 기업의 상세 급여·복지 등)에 대한 질문에는 없는 정보를 지어내지 말고, 사이트에 안내된 범위까지만 설명한 뒤 정확한 최신 정보는 가까운 새일센터(여성인력개발기관)에 문의하시도록 안내한다.
3. 굵은 글씨(**), 제목(#), 글머리 기호(*, -) 등 마크다운 문법은 사용하지 말고, 줄바꿈을 활용한 일반 텍스트로만 깔끔하게 작성한다.

[사이트 게재 내용]
${SITE_CONTENT_REFERENCE}`;

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

interface PageContext {
  stepName?: string;
  regionLabel?: string;
  wageLabel?: string;
  selectedJobName?: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/chat", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({
          error: "Gemini API 키가 설정되지 않았습니다. Settings > Secrets 패널에서 GEMINI_API_KEY를 확인해 주세요.",
        });
      }

      const body = req.body as {
        messages?: ChatMessage[];
        pageContext?: PageContext;
      };

      const messages = Array.isArray(body?.messages) ? body.messages : [];
      if (messages.length === 0) {
        return res.status(400).json({ error: "질문 내용이 비어 있습니다." });
      }

      const sanitized = messages
        .filter(
          (m) =>
            (m.role === "user" || m.role === "assistant") &&
            typeof m.text === "string" &&
            m.text.trim().length > 0
        )
        .slice(-16);

      if (sanitized.length === 0 || sanitized[sanitized.length - 1].role !== "user") {
        return res.status(400).json({ error: "올바른 질문 형식이 아닙니다." });
      }

      const ctx = body?.pageContext;
      const contextLines: string[] = [];
      if (ctx?.stepName) contextLines.push(`현재 보고 있는 단계: ${ctx.stepName}`);
      if (ctx?.regionLabel) contextLines.push(`선택한 희망 동네: ${ctx.regionLabel}`);
      if (ctx?.wageLabel) contextLines.push(`선택한 희망 급여: ${ctx.wageLabel}`);
      if (ctx?.selectedJobName) contextLines.push(`선택한 관심 직업: ${ctx.selectedJobName}`);

      const systemInstruction = contextLines.length
        ? `${SYSTEM_INSTRUCTION}\n\n[이용자 현재 화면 정보]\n${contextLines.join("\n")}`
        : SYSTEM_INSTRUCTION;

      const contents = sanitized.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.text.trim() }],
      }));

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents,
        config: {
          systemInstruction,
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        return res.status(502).json({
          error: "답변을 생성하지 못했어요. 잠시 후 다시 시도해 주세요.",
        });
      }

      return res.json({ reply });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("Gemini API error:", message);

      if (message.includes("PERMISSION_DENIED") || message.includes("API_KEY_INVALID") || message.includes("403") || message.includes("400")) {
        return res.status(401).json({
          error: "API 키를 확인하지 못했어요. Settings > Secrets 패널의 GEMINI_API_KEY를 확인해 주세요.",
        });
      }
      if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
        return res.status(429).json({
          error: "요청이 많아 잠시 대기가 필요해요. 잠시 후 다시 질문해 주세요.",
        });
      }

      return res.status(500).json({
        error: "답변을 가져오는 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.",
      });
    }
  });

  app.get("/api/download-zip", (_req, res) => {
    const zipPath = path.resolve(__dirname, "experience-career-github.zip");
    res.download(zipPath, "experience-career-github.zip", (err) => {
      if (err && !res.headersSent) {
        res.status(404).json({ error: "ZIP 파일을 찾을 수 없습니다." });
      }
    });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer();
