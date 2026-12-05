// 예시 공고 스냅샷: 원티드(wanted.co.kr)에 게시된 실제 채용 공고 8건.
// 수집: 2026-12-05T05:41:39.622Z (원티드 공고 상세 응답). 회사·직무·근무지·마감일·원문은 응답 값 그대로다.
// requiredSkills·preferredSkills는 자격요건·우대사항 원문에 이름이 적힌 기술만 골라 적은 기준 라벨이다(추출 정확도 측정의 기준, 에이전트가 작성했고 사람 재검토 전).
// evidence.quote는 그 스킬이 적힌 원문 문장이다. 응답에 마감일이 없는 공고는 deadline을 비웠다("확인 필요"로 표시).
// 공고를 바꾸려면 sourceUrl의 원문을 다시 확인한다.
import type { Job } from '../data/types';

export const SAMPLE_COLLECTED_AT = 1796449299622;

export const sampleJobs: Job[] = [
  {
    "id": "wanted-401555",
    "company": "클린미션",
    "title": "풀스택 개발자 (신입 ~ 1년차)",
    "location": "서울 중구 퇴계로 15, 에너지플러스 서울로점",
    "employmentType": "정규직",
    "experience": "신입~1년",
    "deadline": "2026-12-13",
    "requiredSkills": [
      "React",
      "Git"
    ],
    "requiredAnyOf": [
      [
        "TypeScript",
        "JavaScript"
      ]
    ],
    "preferredSkills": [
      "Next.js",
      "Supabase",
      "Vercel",
      "React Native"
    ],
    "sourceUrl": "https://www.wanted.co.kr/wd/401555",
    "evidence": [
      {
        "field": "required",
        "quote": "React로 화면을 직접 만들어 본 경험 (수업, 개인 프로젝트도 좋아요)"
      },
      {
        "field": "required",
        "quote": "TypeScript 또는 JavaScript 기본기가 있는 분"
      },
      {
        "field": "required",
        "quote": "Git으로 코드를 관리해 본 분"
      },
      {
        "field": "preferred",
        "quote": "Next.js, Supabase, Vercel로 만든 프로젝트가 있는 분"
      },
      {
        "field": "preferred",
        "quote": "React Native나 PWA로 모바일 앱을 만들어 본 경험"
      },
      {
        "field": "deadline",
        "quote": "원티드 공고의 마감일 항목: 2026-12-13"
      }
    ],
    "rawText": "클린미션 | 풀스택 개발자 (신입 ~ 1년차)\n주요업무\n• 안전관리 플랫폼 '안전인'의 웹과 앱 기능 개발 (위탁 견적 비교, 건강검진, MSDS 관리 등)\n• 현장 안전관리 솔루션의 관리자 웹과 작업자 모바일 앱 개발 (점검, TBM, 위험성평가)\n• 화면부터 API, 데이터베이스까지 기능 하나를 맡아 끝까지 개발\n• 운영팀이 쓰는 백오피스와 업무 자동화 기능 개발\n• AI 위험성평가처럼 AI가 들어가는 기능을 제품에 붙이기\n• Claude Code, Codex 등 AI 코딩 도구를 활용한 개발과 배포\n• 고객과 운영팀의 피드백을 받아 빠르게 고치고 다시 배포\n\n주로 쓰는 기술은 TypeScript, React, Next.js, PostgreSQL(Supabase), Vercel이에요. 다 써 보지 않았어도 괜찮아요. 들어와서 같이 만들면서 익히면 돼요.\n자격요건\n• 신입 또는 개발 경력 1년 안팎\n• React로 화면을 직접 만들어 본 경험 (수업, 개인 프로젝트도 좋아요)\n• API와 데이터베이스를 붙여 기능을 끝까지 만들어 본 경험\n• TypeScript 또는 JavaScript 기본기가 있는 분\n• Git으로 코드를 관리해 본 분\n• AI 도구를 개발에 적극적으로 활용하는 분\n• 산업 현장처럼 낯선 도메인을 직접 파고드는 게 재밌는 분\n• 학력 무관\n\n전부 해당하지 않아도 괜찮아요. 직접 만든 것 하나를 끝까지 보여 주세요.\n우대사항\n• 바이브 코딩 가능자 (Claude Code, Codex로 서비스를 만들어 배포해 본 경험)\n• Next.js, Supabase, Vercel로 만든 프로젝트가 있는 분\n• 실제 사용자가 있는 서비스를 운영해 본 경험 (사이드 프로젝트 포함)\n• React Native나 PWA로 모바일 앱을 만들어 본 경험\n• B2B 서비스나 관리자 화면(어드민) 개발 경험\n• 데이터 입력, 승인, 리포트, 알림, 권한, 파일 업로드 등 운영성 기능 개발 경험",
    "collectedAt": 1796449299622,
    "origin": "sample"
  },
  {
    "id": "wanted-398515",
    "company": "비누랩스",
    "title": "[인턴][에브리타임] Software Engineer (웹 개발/전환형)",
    "location": "서울 마포구 양화로 45",
    "employmentType": "인턴",
    "experience": "신입~1년",
    "deadline": "2026-12-16",
    "requiredSkills": [
      "JavaScript",
      "TypeScript",
      "SQL"
    ],
    "preferredSkills": [
      "CI/CD",
      "AWS"
    ],
    "sourceUrl": "https://www.wanted.co.kr/wd/398515",
    "evidence": [
      {
        "field": "required",
        "quote": "JavaScript / TypeScript로 프론트엔드와 백엔드를 아우르는 웹 서비스를 개발할 수 있으신 분"
      },
      {
        "field": "required",
        "quote": "RDBMS와 SQL에 대한 기본적인 이해가 있으신 분"
      },
      {
        "field": "preferred",
        "quote": "테스트 코드 작성이나 CI/CD 파이프라인 구성 경험이 있으신 분"
      },
      {
        "field": "preferred",
        "quote": "AWS 환경에서 서비스를 배포하고 운영해 본 경험이 있으신 분"
      },
      {
        "field": "deadline",
        "quote": "원티드 공고의 마감일 항목: 2026-12-16"
      }
    ],
    "rawText": "비누랩스 | [인턴][에브리타임] Software Engineer (웹 개발/전환형)\n주요업무\n1. 프로덕트 기능 개발\n• 기획자·디자이너와 협업하여 에브리타임의 새 기능을 개발하고 기존 기능을 개선합니다.\n• 기획 단계부터 기술적 실현 가능성과 대안을 함께 검토합니다.\n• 웹 프론트엔드부터 Node.js / TypeScript 기반의 백엔드 API까지 기능 전반을 개발합니다.\n• AI 도구를 활용해 기능을 작은 단위로 빠르게 만들고 자주 배포합니다.\n\n2. 만든 기능의 품질과 운영\n• 기능과 함께 테스트를 작성하고 팀의 리뷰·배포 자동화를 거쳐 안정적으로 배포합니다.\n• 만든 기능을 직접 운영하며 발견한 문제를 개선합니다.\n• 개발한 기능의 맥락과 규칙을 문서로 남겨 동료와 AI가 함께 쓸 수 있게 합니다.\n\n[이렇게 성장할 수 있습니다]\n• 서비스를 직접 운영하며 시스템을 깊이 이해하고 설계에 참여하는 범위를 넓혀 갑니다.\n• 문서와 자동화된 개발 체계를 바탕으로 담당 서비스를 넘어 여러 플랫폼의 기능을 개발할 수 있습니다.\n• 작성한 코드의 양보다 팀의 개발 체계에 기여한 것, 어려운 기술 문제를 해결한 것, 동료와 함께 문제를 풀어간 과정을 성장의 기준으로 봅니다.\n자격요건\n• 실무·개인·팀 프로젝트로 웹 서비스를 만들어 운영해 본 경험이 있으신 분\n• JavaScript / TypeScript로 프론트엔드와 백엔드를 아우르는 웹 서비스를 개발할 수 있으신 분\n• AI로 만든 코드도 직접 이해하고 검증할 수 있으신 분\n• RDBMS와 SQL에 대한 기본적인 이해가 있으신 분\n• 기술적인 내용을 다른 직군도 이해할 수 있게 글과 말로 설명할 수 있으신 분\n• 컴퓨터공학 또는 관련 전공 학사 이상 학위 소지자\n우대사항\n• Claude, Codex 등 AI 도구를 일상적으로 활용하시는 분\n• 개인의 AI 활용을 넘어 팀이 함께 쓸 규칙·스킬·자동화로 만들어 본 경험이 있으신 분\n• 테스트 코드 작성이나 CI/CD 파이프라인 구성 경험이 있으신 분\n• AWS 환경에서 서비스를 배포하고 운영해 본 경험이 있으신 분\n• 운영 중인 서비스에서 문제를 겪고 원인을 찾아 개선해 본 경험이 있으신 분\n• 배운 것을 문서나 기술 블로그로 정리해 공유해 오신 분",
    "collectedAt": 1796449299622,
    "origin": "sample"
  },
  {
    "id": "wanted-399947",
    "company": "카운터포인트리서치",
    "title": "[인턴] Front-end Engineer (전환형)",
    "location": "서울시 강남구 테헤란로19길 5, 6층",
    "employmentType": "인턴",
    "experience": "신입~1년",
    "deadline": "2026-12-12",
    "requiredSkills": [
      "TypeScript",
      "HTML",
      "CSS",
      "Git",
      "SEO"
    ],
    "preferredSkills": [
      "Node.js",
      "NestJS",
      "AWS",
      "Cloudflare"
    ],
    "sourceUrl": "https://www.wanted.co.kr/wd/399947",
    "evidence": [
      {
        "field": "required",
        "quote": "TypeScript, HTML/CSS 기반으로 반응형 웹을 구현할 수 있는 분"
      },
      {
        "field": "required",
        "quote": "Git 기반 협업과 코드 리뷰 경험이 있는 분"
      },
      {
        "field": "required",
        "quote": "SEO와 웹 분석(GA4 등)에n대한 기본적인 이해가 있는 분"
      },
      {
        "field": "preferred",
        "quote": "Node.js / NestJS 등 백엔드 API 개발 경험"
      },
      {
        "field": "preferred",
        "quote": "AWS(ECS, S3 등), Cloudflare(DNS, 캐시, 리다이렉트) 운영 경험"
      },
      {
        "field": "deadline",
        "quote": "원티드 공고의 마감일 항목: 2026-12-12"
      }
    ],
    "rawText": "카운터포인트리서치 | [인턴] Front-end Engineer (전환형)\n주요업무\n• 회사 웹사이트(Next.js) 기능 개발, 유지보수, 성능 개선\n• 신규 웹사이트·랜딩페이지의 기획 참여부터 구축, 배포까지 담당\n• SEO 개선 (메타데이터, 구조화 데이터, 사이트맵, Core Web Vitals, 색인 관리)\n• GA4/GTM 트래킹 설계·적용 및 HubSpot 등 마케팅 도구 연동\n• 배포·인프라 운영(AWS, Cloudflare 등) 및 장애 대응\n• AI 도구를 활용한 개발·콘텐츠 작업 자동화와 팀 내 활용 방식 정리\n자격요건\n• TypeScript, HTML/CSS 기반으로 반응형 웹을 구현할 수 있는 분\n• ChatGPT, Gemini, Cursor, Claude Code 등 AI 도구로 코드 작성·디버깅·문서화를 수행하고, 생성된 결과물을 직접 검토·수정해 품질까지 책임질 수 있는 분\n• Git 기반 협업과 코드 리뷰 경험이 있는 분\n• SEO와 웹 분석(GA4 등)에n대한 기본적인 이해가 있는 분\n• 요구사항이 모호할 때 스스로 정리해서 진행할 수 있는 분\n우대사항\n• 웹사이트를 처음부터 구축하고 운영까지 해 본 경험\n• Node.js / NestJS 등 백엔드 API 개발 경험\n• AWS(ECS, S3 등), Cloudflare(DNS, 캐시, 리다이렉트) 운영 경험\n• GTM, HubSpot 등 마케팅 도구 연동 경험\n• 웹 성능 최적화와 접근성 개선 경험\n• AI API(OpenAI, Anthropic 등)를 활용한 기능 개발 경험\n• 영어 문서를 읽고 해외 팀과 소통할 수 있는 분",
    "collectedAt": 1796449299622,
    "origin": "sample"
  },
  {
    "id": "wanted-400624",
    "company": "넥스트그라운드",
    "title": "[인턴] 프론트엔드 개발자",
    "location": "서울 강남구 테헤란로7길 22, 스파크플러스",
    "employmentType": "인턴",
    "experience": "신입~1년",
    "deadline": "2026-12-11",
    "requiredSkills": [
      "Next.js",
      "TypeScript"
    ],
    "preferredSkills": [
      "Sentry"
    ],
    "sourceUrl": "https://www.wanted.co.kr/wd/400624",
    "evidence": [
      {
        "field": "required",
        "quote": "Next.js, TypeScript 기반의 웹 개발 경험이 있으신 분"
      },
      {
        "field": "preferred",
        "quote": "Sentry 등 모니터링 도구를 활용해 장애나 안정성을 높인 경험이 있으신 분"
      },
      {
        "field": "deadline",
        "quote": "원티드 공고의 마감일 항목: 2026-12-11"
      }
    ],
    "rawText": "넥스트그라운드 | [인턴] 프론트엔드 개발자\n주요업무\n• 집품 플랫폼의 유저들을 위한 프론트엔드 개발을 담당합니다.\n• 신규 서비스의 설계부터 출시까지 함께 참여합니다.\n• AI를 활용하여 팀의 속도와 품질을 높이기 위한 규칙을 만들기 위해 고민합니다.\n• 집품 서비스 전반의 성능을 최적화하고 안정성을 높이기 위해 고민합니다.\n    웹 성능 지표, 렌더링 등 이슈를 분석하고 개선합니다.\n• 높은 생산성 유지 및 비효율적인 구조 개선을 위한 리팩터링을 진행합니다.\n자격요건\n• Next.js, TypeScript 기반의 웹 개발 경험이 있으신 분\n• 주도적으로 문제를 분석하여 해결할 수 있으신 분\n• AI를 적극적으로 활용하여 생산성을 높인 경험이 있으신 분\n• 유저의 경험을 함께 고민하며, 타 직군과의 적극적인 커뮤니케이션이 가능하신 분\n• 빠르게 개발하고 배포하는 문화를 경험하고 싶으신 분\n• 4년제 대학 졸업자 이상 (2027년 02월 졸업 예정자 포함)\n \n\n기술스택 \n• Typescript, Next.js, React, Flutter\n• React Query, Recoil, SWR\n• TailwindCSS, eslint, prettier, biome\n• GitHub Actions, Sentry\n• Github, Slack, Notion, Figma\n우대사항\n• 서버 사이드 렌더링 (SSR, Next.js) 개발 경험이 있으신 분\n• 요구사항을 파악하여 더 좋은 방향을 제안할 수 있으신 분\n• UI/UX에 관심이 많으신 분\n• Sentry 등 모니터링 도구를 활용해 장애나 안정성을 높인 경험이 있으신 분\n• 모바일 앱 내에서 작동하는 WebView(In-App) 경험 또는 앱 개발 경험이 있으신 분\n• 브라우저, 기기에 따라 나타나는 다양한 이슈 해결 경험이 있으신 분\n• 프론트엔드 아키텍처, 디자인 시스템, 공통 라이브러리 개발에 대한 경험 또는 관심이 있으신 분",
    "collectedAt": 1796449299622,
    "origin": "sample"
  },
  {
    "id": "wanted-399214",
    "company": "문토",
    "title": "[커뮤니티·데이팅] 소프트웨어 엔지니어 (신입~3년 이하)",
    "location": "강남구 논현로87길 19",
    "employmentType": "정규직",
    "experience": "신입~3년",
    "deadline": "2026-12-07",
    "requiredSkills": [
      "Node.js",
      "TypeScript"
    ],
    "preferredSkills": [
      "NestJS",
      "Prisma",
      "AWS",
      "Docker",
      "CI/CD"
    ],
    "sourceUrl": "https://www.wanted.co.kr/wd/399214",
    "evidence": [
      {
        "field": "required",
        "quote": "Node.js·TypeScript를 쓰거나 빠르게 적응할 수 있고, 프론트엔드까지 익혀 API와 화면을 연결할 수 있는 분"
      },
      {
        "field": "preferred",
        "quote": "NestJS·Prisma로 실제 서비스를 개발·운영하고, 데이터 모델링·쿼리 최적화·트랜잭션을 다뤄 본 경험"
      },
      {
        "field": "preferred",
        "quote": "AWS·Docker·CI/CD와 테스트·모니터링으로 배포·운영의 안정성을 높인 경험"
      },
      {
        "field": "deadline",
        "quote": "원티드 공고의 마감일 항목: 2026-12-07"
      }
    ],
    "rawText": "문토 | [커뮤니티·데이팅] 소프트웨어 엔지니어 (신입~3년 이하)\n주요업무\n【 팀과 역할 】\n140만 명이 쓰는 문토에서 백엔드를 중심으로 프론트엔드까지 맡습니다. Node.js와 TypeScript로 API와 비즈니스 로직을 만들고, React와 Next.js로 화면과 내부 운영 도구를 구현합니다. 데이터베이스부터 화면, 테스트와 배포까지 연결해 하나의 기능을 고객이 쓸 수 있는 상태로 완성합니다.\n개발 전 과정에 AI를 씁니다. AI가 만든 코드의 동작과 영향을 직접 확인하고, 필요한 기술을 빠르게 익혀 속도와 품질을 함께 올립니다.\n• 팀 ─ 문토팀 PO, 개발자들과 함께 제품을 개선합니다\n• 권한 ─ 구현 방법을 제안하고 개발부터 배포까지 담당. 서비스 전반에 영향을 주는 기술 결정은 동료 개발자와 논의\n• 데이터 ─ 고객과 운영 현황을 볼 수 있는 데이터 스튜디오로 문제를 파악하고 개선 결과 확인\n• 첫 과제 ─ 기존 코드와 데이터 구조, 배포 방식을 익히고 범위가 분명한 기능의 백엔드부터 시작해 화면 구현과 배포까지\n• 신사업 ─ 사업과 조직의 필요에 따라 신사업 TF에 참여해 프로토타입 개발과 출시에 함께할 수 있습니다\n\n\n【 이런 일을 합니다 】\n1. 시제품과 서비스 기능 개발\n• PO 및 동료 개발자와 고객의 요구를 구체화하고, 개발 범위와 구현 방법을 결정\n• Node.js, TypeScript, NestJS, Prisma로 서버 API와 비즈니스 로직 개발, 필요한 데이터 구조 설계\n• React와 Next.js로 고객용 웹 화면과 관리자 도구를 구현하고, API 연동과 앱–웹뷰 연결까지 담당\n• 기존 코드와 서비스 흐름을 파악해, 화면부터 데이터 처리까지 변경 사항이 정상 동작하는지 확인하며 개선\n\n2. 배포·운영과 안정성 개선\n• 개발한 기능의 테스트와 배포, 배포 이후 오류와 서비스 상태 확인\n• 로그와 데이터로 문제의 원인을 찾고 복구와 재발 방지까지 진행\n• API 응답 속도, 데이터베이스 쿼리, 반복되는 운영 업무 개선\n• 코드 리뷰와 테스트, 문서화로 동료와 함께 유지보수할 수 있는 환경 조성\n\n3. AI 활용과 개발 생산성 개선\n• 요구사항 분석, 설계, 구현, 테스트, 코드 리뷰와 디버깅에 AI 활용\n• AI에 필요한 맥락과 작업 범위를 제공하고, 결과물이 요구사항과 기존 구조에 맞는지 검증\n• AI가 만든 코드의 한계와 오류를 파악해 직접 수정·테스트\n• 효과적인 활용 방법과 자동화 경험을 공유하고 팀의 개발 방식으로 발전\n\n※ 사업 확장에 따른 추가 채용입니다. 채용이 마무리되면 본 공고도 내려갑니다.\n\n\n【 기술 스택 】\n• 백엔드: TypeScript, Node.js, NestJS, Prisma ORM\n• 프론트엔드: TypeScript, React, Next.js\n• 모바일: Flutter, Dart\n• DB: PostgreSQL, Redis, MongoDB\n• 인프라: AWS EC2, ECS, S3, CloudFront, RDS, Lambda\n• 코드 관리: GitHub\n• 배포: GitHub Actions, Docker, Fastlane\n자격요건\n【 연차나 전공보다 직접 해결한 문제와 완성한 제품을 봅니다 】\n기술을 선택한 이유, 본인이 직접 한 일, 출시 후 확인한 결과를 이야기해 주세요.\n\n• 백엔드 개발 3년 이하 또는 이에 준하는 경험이 있으신 분\n• 서버 API와 비즈니스 로직, 데이터베이스를 직접 구현해 실제 서비스에 배포·운영해 보신 분\n• Node.js·TypeScript를 쓰거나 빠르게 적응할 수 있고, 프론트엔드까지 익혀 API와 화면을 연결할 수 있는 분\n• AI에 맥락과 작업 범위를 전달해 기능을 만들고, 생성된 코드의 동작과 실패 상황을 확인·수정할 수 있는 분\n• 로그와 데이터로 문제의 원인을 찾고, 해결과 재발 방지까지 맡는 분\n• 자신의 판단을 근거와 함께 설명하고, 피드백과 결과에 따라 생각을 바꿀 수 있는 분\n우대사항\n• NestJS·Prisma로 실제 서비스를 개발·운영하고, 데이터 모델링·쿼리 최적화·트랜잭션을 다뤄 본 경험\n• 여러 서버가 같은 데이터베이스를 쓰는 환경에서 데이터 정합성을 다뤄 본 경험\n• AWS·Docker·CI/CD와 테스트·모니터링으로 배포·운영의 안정성을 높인 경험\n• AI에 주는 맥락과 작업 규칙, 검증 과정을 개선해 개발 속도와 품질을 높인 경험\n• 자료구조·네트워크·데이터베이스 등 컴퓨터공학 기초를 본인 코드에 적용해 본 경험",
    "collectedAt": 1796449299622,
    "origin": "sample"
  },
  {
    "id": "wanted-400714",
    "company": "프로그라운드",
    "title": "주니어 백엔드 개발자 Node.js (신입~3년)",
    "location": "서울 영등포구 의사당대로 83, 오투타워 위워크 여의도역점",
    "employmentType": "정규직",
    "experience": "신입~3년",
    "requiredSkills": [
      "TypeScript",
      "Node.js",
      "MySQL"
    ],
    "preferredSkills": [
      "NestJS",
      "AWS",
      "LLM",
      "CI/CD"
    ],
    "sourceUrl": "https://www.wanted.co.kr/wd/400714",
    "evidence": [
      {
        "field": "required",
        "quote": "TypeScript(Node.js) 또는 그에 준하는 언어로 API 서버를 만들어보신 분. 개인 프로젝트나 학습용 과제도 괜찮습니다"
      },
      {
        "field": "required",
        "quote": "RDB(MySQL 등) 스키마 설계와 쿼리를 다뤄보신 분"
      },
      {
        "field": "preferred",
        "quote": "슈퍼워크의 백엔드 스택에 대한 경험이 있으신 분 (TypeScript, NestJS, MySQL, AWS)"
      },
      {
        "field": "preferred",
        "quote": "LLM API를 활용해 서비스나 기능을 만들어보신 분"
      },
      {
        "field": "preferred",
        "quote": "AWS, CI/CD 등 인프라를 다뤄보신 분"
      }
    ],
    "rawText": "프로그라운드 | 주니어 백엔드 개발자 Node.js (신입~3년)\n주요업무\n• 슈퍼워크 서비스 및 어드민 백엔드 개발\n  • 베이직·프로 모드 전반의 API, 배치, 어드민 기능을 TypeScript(Node.js) 기반으로 개발하고 개선합니다.\n  • 리워드·포인트·결제처럼 정확성이 중요한 로직을 설계하고 테스트합니다.\n  • 원스토어 기본 탑재, 결제·재화 전환 연동 등 원스토어와의 연동 개발을 맡습니다.\n  • 서비스 운영 중 발생하는 장애·성능 이슈를 빠르게 파악하고 수정합니다.\n  • 데이터 모델링, 쿼리 최적화, 모니터링까지 백엔드 관점에서 서비스 품질을 책임집니다.\n• 신규 사업 참여\n  • 신규 사업의 서버를 함께 만듭니다. LLM 활용, 결제, 비용 관리 같은 문제를 다룹니다.\n  • 빠른 실험과 반복적인 개선을 통해 제품 방향성을 함께 다듬고, 더 나은 사용 경험을 만들어갑니다.\n  • 구체적인 신규 사업에 대한 내용은 면접과정에서 공유드리겠습니다.\n자격요건\n• 신입~3년 내외 주니어 중심으로 채용하지만, 연차보다 역량과 태도를 봅니다.\n  • 경력이 더 있으셔도 지원 가능합니다.\n• 경력/학력 등 업무와 무관한 요소는 보지 않습니다\n• TypeScript(Node.js) 또는 그에 준하는 언어로 API 서버를 만들어보신 분. 개인 프로젝트나 학습용 과제도 괜찮습니다\n• RDB(MySQL 등) 스키마 설계와 쿼리를 다뤄보신 분\n• AI 도구를 써보셨고, 결과물을 그대로 믿기보다 한 번 확인해보는 습관이 있으신 분\n• 동료와 함께 일하며 모르는 것을 질문하고 빠르게 흡수하실 수 있는 분\n• 다음 핵심가치 중 최소 3가지 이상에 부합한다고 판단하시는 분\n  • 도전과 성장 : 현재 상태에 안주하지 않고, 끊임없이 도전하며 성장을 추구합니다\n  • 근거 기반의 소통 : 더 나은 결정을 위한 치열한 고민과 토론을 추구합니다\n  • 자기주도적 태도 : 내가 먼저 앞장서서 능동적으로 일합니다\n  • 본질에 집중 : 가장 중요한 문제를 파악하고, 해결하는 데에 집중합니다\n우대사항\n• 개발자로 일을 해봤거나 실제 서비스된 프로젝트를 운영해보신 분\n• 슈퍼워크의 백엔드 스택에 대한 경험이 있으신 분 (TypeScript, NestJS, MySQL, AWS)\n• LLM API를 활용해 서비스나 기능을 만들어보신 분\n• 프론트엔드가 어떻게 동작하는지 이해하고 계신 분\n• AI 코딩 도구로 실제 결과물을 만들어보신 분. 어떤 작업을 맡기고 어떤 작업은 직접 검증할지에 대한 본인만의 기준이 있으신 분을 선호합니다\n• AWS, CI/CD 등 인프라를 다뤄보신 분\n• 블록체인·스마트컨트랙트에 대한 이해가 있으신 분\n• 유사한 사업/서비스/도메인에서의 경험이 있으신 분\n• B2C 모바일 서비스 혹은 초기 신규 사업을 만드는 일에 관심과 열정이 있으신 분\n• 서비스 이용자들을 사랑하고 'eating your own dog food' 정신을 갖추신 분",
    "collectedAt": 1796449299622,
    "origin": "sample"
  },
  {
    "id": "wanted-322989",
    "company": "티피씨",
    "title": "웹 프론트엔드 개발자 (신입·주니어)",
    "location": "서울특별시 강남구 삼성로85길 26 V&S빌딩 13층",
    "employmentType": "정규직",
    "experience": "1~4년",
    "requiredSkills": [
      "TypeScript"
    ],
    "requiredAnyOf": [
      [
        "Vue",
        "React"
      ]
    ],
    "preferredSkills": [
      "Vue",
      "Nuxt"
    ],
    "sourceUrl": "https://www.wanted.co.kr/wd/322989",
    "evidence": [
      {
        "field": "required",
        "quote": "Vue 또는 React와 TypeScript로 웹 기능을 구현한 경험이 있는 분 (실무·개인·팀 프로젝트 모두 가능)"
      },
      {
        "field": "preferred",
        "quote": "Vue/Nuxt, 모바일 웹, Vue 2에서 Vue 3로의 전환 경험"
      }
    ],
    "rawText": "티피씨 | 웹 프론트엔드 개발자 (신입·주니어)\n주요업무\n• 라이키의 구독, 크리에이터 페이지, 팬 피드 등 웹 화면과 기능 개발\n• 기능 스펙을 바탕으로 개발하고, 누락되거나 모호한 요구사항은 기획자와 확인해 스펙에 반영\n• AI 코딩 도구에 적절한 맥락과 작업 범위를 제공하고, 생성된 코드를 검토·수정\n• 테스트와 브라우저 확인으로 주요 사용자 흐름을 검증하고, 스펙과 테스트 케이스를 보강\n• Nuxt 2 기반 서비스의 Nuxt 4 전환과 모바일 웹 사용성 개선에 참여\n\n* 주요 기술과 개발 환경\n   TypeScript · Vue/Nuxt · Tailwind CSS · TanStack Query · AI 코딩 도구 · 스펙 기반 개발\n자격요건\n• Vue 또는 React와 TypeScript로 웹 기능을 구현한 경험이 있는 분 (실무·개인·팀 프로젝트 모두 가능)\n• API 연동, 비동기 처리, 상태 관리와 사용자 조작이 연결되는 방식을 이해하고, 자신이 작성하거나 변경한 코드가 어떻게 동작하는지 설명할 수 있는 분\n• AI 코딩 도구를 활용해 실제 문제를 해결해 보았고, 어떤 정보를 제공하고 결과를 어떻게 확인했는지 설명할 수 있는 분\n• 요구사항의 모호한 부분을 발견하고, 질문·가정·결정 사항을 구분해 정리할 수 있는 분\n• 정상 동작과 실패 상황을 직접 확인하고, 발견한 문제를 수정할 수 있는 분\n우대사항\n• 요구사항이나 스펙을 기준으로 구현·테스트·문서를 함께 관리해 본 경험\n• AI의 부정확한 제안이나 불필요한 변경을 발견하고 개선한 경험\n• 테스트 자동화, 코드 리뷰, 개발 도구 개선으로 반복 작업을 줄인 경험\n• Vue/Nuxt, 모바일 웹, Vue 2에서 Vue 3로의 전환 경험\n• 기획자·디자이너 등 다른 직군과 요구사항을 조율해 기능을 완성한 경험\n• 다른 직군 동료(디자인/운영/PM)과 적극적으로 협업, 소통하시는 분",
    "collectedAt": 1796449299622,
    "origin": "sample"
  },
  {
    "id": "wanted-401980",
    "company": "포스타입",
    "title": "백엔드 엔지니어(신입~5년 이하)",
    "location": "서울특별시 강남구 테헤란로4길 5, 6층",
    "employmentType": "정규직",
    "experience": "신입~5년",
    "deadline": "2027-01-10",
    "requiredSkills": [],
    "preferredSkills": [
      "Spring",
      "AWS",
      "GCP"
    ],
    "sourceUrl": "https://www.wanted.co.kr/wd/401980",
    "evidence": [
      {
        "field": "preferred",
        "quote": "Spring Boot 등 웹 프레임워크에 대한 이해와 개발 경험이 있으신 분"
      },
      {
        "field": "preferred",
        "quote": "AWS, GCP 클라우드 환경에서의 서비스 운영 경험이 있으신 분"
      },
      {
        "field": "deadline",
        "quote": "원티드 공고의 마감일 항목: 2027-01-10"
      }
    ],
    "rawText": "포스타입 | 백엔드 엔지니어(신입~5년 이하)\n주요업무\n제품 조직은 포스타입 서비스의 성장에 기여하며, 이용자가 만족하는 제품을 만드는 것을 목표로 일합니다.\n백엔드 엔지니어는 문제를 다양한 방식으로 고민하고, 트레이드오프를 고려해 최적의 해결방안을 선택하려 노력합니다. 오버 엔지니어링은 지양하고, 단순하게 시작해 점진적으로 고도화합니다. 또한, 모르는 것이 생기면 주저하지 않고 질문하며 팀원들과 함께 문제를 해결해 나가는 문화가 있습니다.\n\n• 서비스 성장과 이용자 만족에 기여하는 문제 정의 및 해결안 도출\n• 수백만 건의 요청을 안정적으로 처리하는 웹/앱 백엔드 시스템 설계 및 구현\n• 빠르게 확장 가능하며 유지 관리 및 가독성이 우수한 코드로 개선\n• 서비스 전반의 보안을 고려한 AWS 기반 인프라 운영\n• 장애 탐지를 위한 모니터링 시스템 구축 및 신속한 대응, 원인 분석 및 개선\n• 반복 업무의 자동화 및 AI 도구 활용을 통한 효율화\n\n\n[기술 스택]\n• Java, Spring Framework(Boot, WebFlux, Batch, Security), JPA\n• AWS — EC2, ECS, Aurora RDS, S3, ElastiCache, CloudFront, OpenSearch, SNS/SQS, Lambda, SES, CloudWatch, Prometheus, Grafana, Bedrock\n자격요건\n• 자료구조, 데이터베이스, 네트워크 등 CS 기초에 대한 이해를 갖추신 분\n• 스스로 문제를 정의하고 주도적으로 해결하시는 분\n• 새로운 기술을 학습하길 좋아하고 빠르게 적용하실 수 있는 분\n• 기술 자체보다 문제 해결과 사용자 중심의 제품 개발에 관심이 있으신 분\n• 크리에이터와 이용자를 위한 서비스를 만드는 데 공감하시는 분\n• 높은 책임감을 갖추신 분\n우대사항\n• Spring Boot 등 웹 프레임워크에 대한 이해와 개발 경험이 있으신 분\n• RDBMS 및 NoSQL에 대한 이해와 활용 경험이 있으신 분\n• 네트워크 및 HTTP 통신에 대한 이해와 실무 경험이 있으신 분\n• AWS, GCP 클라우드 환경에서의 서비스 운영 경험이 있으신 분\n• 창업 또는 초기 스타트업에서 MVP 제품을 개발해 본 경험이 있으신 분\n• AI 도구를 적극 활용하고 그 결과를 이해하고 검증하시는 분\n\n\n[서류에 함께 제출해 주시면 좋은 내용]\n• 크고 작은 실패를 통해 성장한 경험\n• 익숙하지 않은 문제나 기술을 빠르게 학습해 적용한 경험\n• 스스로 문제를 정의하고 개선한 경험",
    "collectedAt": 1796449299622,
    "origin": "sample"
  }
];
