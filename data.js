// ============================================================
// data.js
// 지금은 더미 데이터지만, 실제로는 LLM API(서버) 호출 결과가
// 이 구조 그대로 들어오게 될 부분입니다.
// 나중에 fetchRegionData(regionId) 함수만 실제 API 호출로
// 바꿔주면 나머지 코드는 그대로 동작합니다.
// ============================================================

// 14개 지역 정의: id, 화면 표시명, 반경
// 실제 좌표(x, y)는 map_data.js 의 REGION_GEO_COORDS (실제 위경도 투영값)에서 가져옵니다.
const REGION_META = [
  { id: "seoul",      name: "서울",        r: 11 },
  { id: "incheon_gw",  name: "인천/경기서부", r: 10 },
  { id: "gyeonggi_e",  name: "경기동부",     r: 9 },
  { id: "gyeonggi_s",  name: "경기남부",     r: 9 },
  { id: "gyeonggi_n",  name: "경기북부",     r: 9 },
  { id: "sejong",      name: "세종",        r: 7 },
  { id: "busan",       name: "부산",        r: 10 },
  { id: "daegu_gb",    name: "대구/경북",    r: 11 },
  { id: "gwangju_jn",  name: "광주/전남",    r: 11 },
  { id: "daejeon_cn",  name: "대전/충남",    r: 10 },
  { id: "ulsan",       name: "울산",        r: 7 },
  { id: "gangwon",     name: "강원",        r: 11 },
  { id: "chungbuk",    name: "충북",        r: 9 },
  { id: "jeju",        name: "제주",        r: 8 },
];

// map_data.js (REGION_GEO_COORDS) 의 실제 투영 좌표와 합쳐서 REGIONS 생성
const REGIONS = REGION_META.map((m) => {
  const coord = REGION_GEO_COORDS[m.id];
  return { ...m, x: coord[0], y: coord[1] };
});

// 기사 분류 카테고리 (요구사항 3번)
const CATEGORIES = ["사건/사고", "재판/수사", "행정", "정치", "문화", "기타"];

// 통신사 3사 (요구사항 핵심: 3대 통신사 보도 종합)
const WIRE_SERVICES = ["연합뉴스", "뉴시스", "뉴스1"];

// 통신사별 검색결과 페이지 베이스 URL
// 더미 단계라 실제 기사 링크 대신 "해당 통신사에서 그 제목을 검색한 결과"로 연결합니다.
// 실제 API 연동 시에는 article.url 에 LLM/크롤러가 찾아준 실제 기사 URL을 그대로 넣어주면 됩니다.
const WIRE_SEARCH_BASE = {
  "연합뉴스": "https://www.yna.co.kr/search/index?query=",
  "뉴시스": "https://www.newsis.com/search/?query=",
  "뉴스1": "https://www.news1.kr/search?query=",
};

function buildDummyArticleUrl(source, title) {
  return WIRE_SEARCH_BASE[source] + encodeURIComponent(title);
}

// ------------------------------------------------------------
// 더미 데이터 생성기
// 실제 서비스에서는 이 함수 내부가 아래처럼 바뀝니다:
//
//   async function fetchRegionData(regionId) {
//     const res = await fetch('/api/region-summary', {
//       method: 'POST',
//       body: JSON.stringify({ regionId, sources: WIRE_SERVICES })
//     });
//     return await res.json();
//   }
//
// 지금은 지역 이름을 시드로 그럴듯한 더미를 만들어 반환합니다.
// ------------------------------------------------------------

const DUMMY_OFFICIALS = {
  seoul: "오세훈 서울시장",
  incheon_gw: "유정복 인천시장",
  gyeonggi_e: "김동연 경기도지사",
  gyeonggi_s: "김동연 경기도지사",
  gyeonggi_n: "김동연 경기도지사",
  sejong: "최민호 세종시장",
  busan: "박형준 부산시장",
  daegu_gb: "홍준표 대구시장",
  gwangju_jn: "강기정 광주시장",
  daejeon_cn: "이장우 대전시장",
  ulsan: "김두겸 울산시장",
  gangwon: "김진태 강원도지사",
  chungbuk: "김영환 충북도지사",
  jeju: "오영훈 제주도지사",
};

function seedRandom(seed) {
  let s = 0;
  for (let i = 0; i < seed.length; i++) s += seed.charCodeAt(i);
  return function () {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function fetchRegionData(regionId) {
  const region = REGIONS.find((r) => r.id === regionId);
  const rand = seedRandom(regionId);
  const official = DUMMY_OFFICIALS[regionId];

  // 1) SNS 브리핑 더미
  const briefing = {
    official,
    date: "2026-06-18",
    items: [
      `${official}, 페이스북에 ${region.name} 지역 폭염 대응 현황 공유. "취약계층 보호에 행정력 집중"`,
      `${official}, 인스타그램 통해 하반기 지역 현안 일정 공개. 다음 주 주민 간담회 예정`,
      `${official}, SNS로 최근 ${region.name} 내 교통 인프라 개선 공사 진행 상황 안내`,
    ],
  };

  // 2) 지역별 현안 정리 더미
  const issuesPool = [
    `${region.name} 폭염 대비 무더위쉼터 운영 확대 논의`,
    `${region.name} 일대 노후 상수도관 교체 사업 지연 논란`,
    `${region.name} 지방선거 이후 당선자 인수 일정 점검`,
    `${region.name} 투표용지 부족 사태 관련 선관위 입장 발표`,
    `${region.name} 내 대형 개발사업 환경영향평가 쟁점`,
    `${region.name} 지역 의료 공공성 강화 정책 추진`,
  ];
  const issues = [issuesPool[Math.floor(rand() * issuesPool.length)], issuesPool[Math.floor(rand() * issuesPool.length)]];

  // 3) 기사 분류 더미 (통신사 3사 기준)
  const sampleTitlesByCat = {
    "사건/사고": [`${region.name}서 화재 발생, 인명피해 없어`, `${region.name} 도로서 다중 추돌사고`],
    "재판/수사": [`${region.name} 공무원 뇌물수수 의혹 수사 착수`, `${region.name} 업체 입찰비리 1심 선고`],
    "행정": [`${region.name}, 내년도 예산안 편성 착수`, `${region.name} 청사 이전 계획 발표`],
    "정치": [`${region.name} 당선자, 인수위 구성 마무리`, `${region.name} 의회 임시회 개최`],
    "문화": [`${region.name} 여름 축제 개최 예정`, `${region.name} 박물관 특별전 개막`],
    "기타": [`${region.name} 날씨 변화 주의보`, `${region.name} 지역경제 동향 발표`],
  };

  const classifiedArticles = [];
  CATEGORIES.forEach((cat) => {
    sampleTitlesByCat[cat].forEach((title, idx) => {
      const source = WIRE_SERVICES[Math.floor(rand() * WIRE_SERVICES.length)];
      classifiedArticles.push({
        category: cat,
        title,
        source,
        time: `0${idx + 1}:${10 + idx * 7} 보도`,
        url: buildDummyArticleUrl(source, title), // 더미 URL. API 연동 시 실제 기사 URL로 교체
      });
    });
  });

  return {
    regionId,
    regionName: region.name,
    briefing,
    issues,
    classifiedArticles,
  };
}
