import { GUIDES_BATCH2 } from './guides-batch2.js';

export const SITE = 'https://jinkimshcn.github.io/devclean-local';

export const GUIDES = [
  {
    slug: 'json-to-csv-markdown-guide',
    lang: 'en',
    pair: 'json-to-csv-markdown-guide-kr',
    tab: 'json',
    title: 'JSON to CSV and Markdown Table Converter Guide',
    description: 'Convert a JSON array to CSV or a Markdown table in the browser. Validate JSON with line and column errors, keep Korean text intact, and download the result locally',
    h1: 'JSON to CSV and Markdown Table Converter',
    lead: 'API payloads and config dumps usually arrive as JSON arrays. Spreadsheets want CSV, and docs want a Markdown table. Convert both locally so the payload never leaves the machine',
    toolLabel: 'Open JSON ↔ CSV tool',
    causesTitle: 'Where JSON table conversion usually breaks',
    causes: [
      { title: 'The JSON is an object, not an array', body: 'CSV and Markdown tables need rows. A single object or a nested payload has to be wrapped as an array of records before conversion' },
      { title: 'Keys are missing on some rows', body: 'Real exports omit optional fields. A converter should union every key and leave empty cells instead of dropping columns' },
      { title: 'Quotes, commas, and pipes leak into cells', body: 'CSV needs doubled quotes. Markdown tables need escaped pipes. Korean text is fine if the file stays UTF-8' }
    ],
    tableTitle: 'Conversion map',
    tableHeaders: ['Input', 'Output', 'Use'],
    tableRows: [
      ['JSON array of objects', 'CSV with a header row', 'Excel, Sheets, database import'],
      ['JSON array of objects', 'Markdown table', 'README, ticket, or docs paste'],
      ['CSV with quoted commas', 'Pretty JSON array', 'API fixtures and config checks']
    ],
    howtoTitle: 'Convert JSON to CSV or Markdown locally',
    howto: [
      'Paste the JSON array into the JSON ↔ CSV tab and run Validate if the payload looks broken',
      'Choose To CSV or To Markdown table, then check Korean values and quoted fields in the output',
      'Copy or download the result. Use CSV → JSON when you need to round-trip a spreadsheet export'
    ],
    faq: [
      { q: 'Does the converter upload my JSON', a: 'No. Parsing, validation, and conversion run in the browser. Nothing is posted to a server' },
      { q: 'What happens if JSON is invalid', a: 'The tool reports the error with a line and column so you can fix the payload before converting' },
      { q: 'Can I convert CSV back to JSON', a: 'Yes. CSV → JSON treats the first row as headers by default and keeps quoted commas and Korean text' }
    ],
    related: ['regex-tester-patterns-guide', 'local-text-json-diff-guide', 'text-dedupe-sql-in-list-guide']
  },
  {
    slug: 'json-to-csv-markdown-guide-kr',
    lang: 'ko',
    pair: 'json-to-csv-markdown-guide',
    tab: 'json',
    title: 'JSON CSV Markdown 표 변환 가이드',
    description: '브라우저에서 JSON 배열을 CSV 또는 Markdown 표로 바꿉니다. 행과 열 위치로 JSON 오류를 확인하고 한글을 유지한 채 로컬에서 저장합니다',
    h1: 'JSON CSV Markdown 표 변환',
    lead: 'API 응답과 설정 파일은 JSON 배열로 오고, 시트는 CSV를, 문서는 Markdown 표를 원합니다. 변환을 브라우저 안에서 끝내면 데이터가 기기를 떠나지 않습니다',
    toolLabel: 'JSON ↔ CSV 도구 열기',
    causesTitle: 'JSON 표 변환이 깨지는 지점',
    causes: [
      { title: 'JSON이 배열이 아니라 객체인 경우', body: 'CSV와 Markdown 표는 행이 필요합니다. 단일 객체나 중첩 페이로드는 레코드 배열로 감싼 뒤 변환해야 합니다' },
      { title: '일부 행에 키가 빠진 경우', body: '실제보내기 파일은 선택 필드를 생략합니다. 변환기는 모든 키를 합치고 빈 칸을 남겨야 열이 사라지지 않습니다' },
      { title: '따옴표, 쉼표, 파이프가 칸에 섞인 경우', body: 'CSV는 따옴표를 두 번 써야 하고 Markdown 표는 파이프를 이스케이프해야 합니다. UTF-8이면 한글은 그대로 유지됩니다' }
    ],
    tableTitle: '변환 대응표',
    tableHeaders: ['입력', '출력', '용도'],
    tableRows: [
      ['객체 JSON 배열', '헤더가 있는 CSV', 'Excel, Sheets, DB 가져오기'],
      ['객체 JSON 배열', 'Markdown 표', 'README, 티켓, 문서 붙여넣기'],
      ['따옴표 CSV', '정렬된 JSON 배열', 'API 픽스처와 설정 점검']
    ],
    howtoTitle: 'JSON을 CSV 또는 Markdown으로 로컬 변환하기',
    howto: [
      'JSON ↔ CSV 탭에 JSON 배열을 붙여 넣고, 깨져 보이면 먼저 검증합니다',
      'CSV로 또는 Markdown 표로를 누른 뒤 한글 값과 따옴표 필드가 유지됐는지 확인합니다',
      '결과를 복사하거나 받습니다. 시트보내기를 되돌릴 때는 CSV → JSON을 씁니다'
    ],
    faq: [
      { q: '변환기가 JSON을 업로드하나요', a: '아닙니다. 파싱, 검증, 변환은 브라우저에서만 실행되며 서버로 전송되지 않습니다' },
      { q: 'JSON이 잘못되면 어떻게 되나요', a: '오류 메시지와 함께 행·열 위치를 보여 주므로 변환 전에 페이로드를 고칠 수 있습니다' },
      { q: 'CSV를 다시 JSON으로 바꿀 수 있나요', a: '가능합니다. CSV → JSON은 기본적으로 첫 행을 헤더로 쓰고 따옴표 쉼표와 한글을 유지합니다' }
    ],
    related: ['regex-tester-patterns-guide-kr', 'local-text-json-diff-guide-kr', 'text-dedupe-sql-in-list-guide-kr']
  },
  {
    slug: 'regex-tester-patterns-guide',
    lang: 'en',
    pair: 'regex-tester-patterns-guide-kr',
    tab: 'regex',
    title: 'Regex Cheat Sheet and Practical Patterns',
    description: 'Test email, URL, phone, ISO date, and currency regex patterns live in the browser. Inspect capture groups, toggle flags, and extract a deduped match list',
    h1: 'Regex Cheat Sheet and Practical Patterns',
    lead: 'Office dumps mix emails, URLs, Korean phone numbers, ISO dates, and KRW or USD amounts. Test the pattern on the real text before you paste it into a script',
    toolLabel: 'Open Regex tool',
    causesTitle: 'Why a copied regex fails on real text',
    causes: [
      { title: 'Flags are missing', body: 'Without g you only see the first hit. Without i, Email and URL checks miss uppercase letters. m and s change line anchors and dot matching' },
      { title: 'The sample is cleaner than production text', body: 'Korean phone numbers use 010, 02, and +82 forms. Currency values mix ₩, $, 원, and thousands separators' },
      { title: 'Capture groups are never inspected', body: 'A match can succeed while the group you need is empty. Check the capture table before extracting a list' }
    ],
    tableTitle: 'Field presets',
    tableHeaders: ['Field', 'Pattern focus', 'Typical flags'],
    tableRows: [
      ['Email', 'local@domain with a TLD', 'gi'],
      ['URL', 'http or https links', 'gi'],
      ['Korean phone', '010, area codes, +82', 'g'],
      ['ISO date', 'YYYY-MM-DD with optional time', 'g'],
      ['KRW / USD', '₩, $, 원, thousands separators', 'gi']
    ],
    howtoTitle: 'Test and extract matches locally',
    howto: [
      'Open the Regex tab and load a field preset, or paste your own pattern and flags',
      'Paste the haystack and confirm highlights plus capture groups on real Korean and English text',
      'Extract a raw or deduped match list, then copy or download it'
    ],
    faq: [
      { q: 'Does the regex tester send text to a server', a: 'No. Matching runs in the browser against the pasted text only' },
      { q: 'Can I extract unique matches', a: 'Yes. Extract deduped keeps first-seen order and drops repeats' },
      { q: 'What if the pattern is invalid', a: 'The tool shows the regex error and does not crash the page' }
    ],
    related: ['text-dedupe-sql-in-list-guide', 'json-to-csv-markdown-guide', 'utf8-base64-url-encode-guide']
  },
  {
    slug: 'regex-tester-patterns-guide-kr',
    lang: 'ko',
    pair: 'regex-tester-patterns-guide',
    tab: 'regex',
    title: '정규식 치트시트와 실무 패턴',
    description: '이메일, URL, 전화번호, ISO 날짜, 통화 정규식을 브라우저에서 바로 시험합니다. 캡처 그룹과 플래그를 확인하고 중복 없는 추출 목록을 만듭니다',
    h1: '정규식 치트시트와 실무 패턴',
    lead: '업무 텍스트에는 이메일, URL, 한국 전화번호, ISO 날짜, 원화·달러 금액이 섞입니다. 스크립트에 넣기 전에 실제 문장으로 패턴을 시험하세요',
    toolLabel: '정규식 도구 열기',
    causesTitle: '복사한 정규식이 실무 텍스트에서 실패하는 이유',
    causes: [
      { title: '플래그가 빠진 경우', body: 'g가 없으면 첫 일치만 보입니다. i가 없으면 이메일과 URL의 대문자를 놓칩니다. m과 s는 줄 시작과 점 매칭을 바꿉니다' },
      { title: '예시가 실제 데이터보다 깨끗한 경우', body: '한국 전화번호는 010, 02, +82 형식이 섞입니다. 통화는 ₩, $, 원, 천 단위 쉼표가 함께 나옵니다' },
      { title: '캡처 그룹을 확인하지 않은 경우', body: '전체 일치는 성공해도 필요한 그룹이 비어 있을 수 있습니다. 목록을 추출하기 전에 캡처 표를 확인하세요' }
    ],
    tableTitle: '필드 프리셋',
    tableHeaders: ['필드', '패턴 초점', '자주 쓰는 플래그'],
    tableRows: [
      ['이메일', 'local@domain 과 TLD', 'gi'],
      ['URL', 'http 또는 https 링크', 'gi'],
      ['한국 전화번호', '010, 지역번호, +82', 'g'],
      ['ISO 날짜', 'YYYY-MM-DD 와 선택 시각', 'g'],
      ['KRW / USD', '₩, $, 원, 천 단위 쉼표', 'gi']
    ],
    howtoTitle: '로컬에서 패턴을 시험하고 추출하기',
    howto: [
      '정규식 탭에서 필드 프리셋을 불러오거나 패턴과 플래그를 직접 넣습니다',
      '대상 텍스트를 붙여 넣고 한글·영문 실제 문장에서 하이라이트와 캡처 그룹을 확인합니다',
      '원본 또는 중복 제거 목록을 추출한 뒤 복사하거나 받습니다'
    ],
    faq: [
      { q: '정규식 테스터가 텍스트를 서버로 보내나요', a: '아닙니다. 붙여 넣은 텍스트에 대해서만 브라우저에서 매칭합니다' },
      { q: '중복 없는 일치 목록을 뽑을 수 있나요', a: '가능합니다. 추출 중복 제거는 처음 나온 순서를 유지하고 반복을 버립니다' },
      { q: '패턴이 잘못되면 어떻게 되나요', a: '정규식 오류를 보여 주고 페이지는 중단되지 않습니다' }
    ],
    related: ['text-dedupe-sql-in-list-guide-kr', 'json-to-csv-markdown-guide-kr', 'utf8-base64-url-encode-guide-kr']
  },
  {
    slug: 'text-dedupe-sql-in-list-guide',
    lang: 'en',
    pair: 'text-dedupe-sql-in-list-guide-kr',
    tab: 'text',
    title: 'Text Deduplication and SQL IN List Formatter',
    description: 'Deduplicate lines, sort a list, and wrap values as a SQL IN (...) list in the browser. Trim blanks, escape quotes, and keep Korean text local',
    h1: 'Text Deduplication and SQL IN List Formatter',
    lead: 'Ticket IDs, emails, and store codes arrive as messy line lists. Clean the list locally, then wrap it as a SQL IN clause without uploading the values',
    toolLabel: 'Open Text Cleaner',
    causesTitle: 'Why a pasted list fails in SQL or docs',
    causes: [
      { title: 'Duplicate and blank lines stay in the list', body: 'Exports repeat IDs and leave empty rows. Deduplicate and drop blanks before you count or query' },
      { title: 'Quotes inside values are not escaped', body: "A name such as O'Brien breaks a SQL string unless the quote is doubled" },
      { title: 'The list is wrapped line by line instead of as one IN clause', body: "SQL wants ('a', 'b'), not a trailing comma on every line and no parentheses" }
    ],
    tableTitle: 'Cleanup actions',
    tableHeaders: ['Action', 'Result', 'Use'],
    tableRows: [
      ['Deduplicate lines', 'First-seen unique rows', 'ID lists and email dumps'],
      ['Trim and drop blanks', 'No padded or empty rows', 'Before sort or wrap'],
      ['SQL IN list', "('서울', 'O''Brien')", 'WHERE id IN (...)']
    ],
    howtoTitle: 'Clean a list and build a SQL IN clause',
    howto: [
      'Paste one value per line into the Text Cleaner and check the live line and word counters',
      'Trim, remove blank lines, and deduplicate. Sort if the query or report needs a stable order',
      'Click SQL IN list to wrap trimmed values, escape quotes, and copy the clause'
    ],
    faq: [
      { q: 'Does the cleaner upload the list', a: 'No. Deduping, sorting, and wrapping run in the browser only' },
      { q: 'Does SQL IN list escape quotes', a: "Yes. A single quote inside a value becomes two quotes, and blank lines are dropped" },
      { q: 'Can I wrap Markdown bullets instead', a: 'Yes. Markdown bullets prefixes each remaining line with a dash' }
    ],
    related: ['regex-tester-patterns-guide', 'json-to-csv-markdown-guide', 'local-text-json-diff-guide']
  },
  {
    slug: 'text-dedupe-sql-in-list-guide-kr',
    lang: 'ko',
    pair: 'text-dedupe-sql-in-list-guide',
    tab: 'text',
    title: '텍스트 중복 제거와 SQL IN 목록 가이드',
    description: '브라우저에서 줄 중복을 제거하고 목록을 정렬한 뒤 SQL IN (...) 절로 감쌉니다. 빈 줄을 지우고 따옴표를 이스케이프하며 한글을 로컬에서 유지합니다',
    h1: '텍스트 중복 제거와 SQL IN 목록',
    lead: '티켓 ID, 이메일, 매장 코드는 지저분한 줄 목록으로 옵니다. 값을 업로드하지 않고 목록을 정리한 뒤 SQL IN 절로 감싸세요',
    toolLabel: '텍스트 정리 도구 열기',
    causesTitle: '붙여 넣은 목록이 SQL이나 문서에서 실패하는 이유',
    causes: [
      { title: '중복 줄과 빈 줄이 남는 경우', body: '보내기 파일은 ID를 반복하고 빈 행을 남깁니다. 개수를 세거나 조회하기 전에 중복과 빈 줄을 제거하세요' },
      { title: '값 안의 따옴표를 이스케이프하지 않은 경우', body: "O'Brien 같은 이름은 따옴표를 두 번 쓰지 않으면 SQL 문자열이 깨집니다" },
      { title: '한 줄씩만 감싸고 IN 절로 묶지 않은 경우', body: "SQL은 줄마다 쉼표가 남은 형태가 아니라 ('a', 'b') 형태를 원합니다" }
    ],
    tableTitle: '정리 동작',
    tableHeaders: ['동작', '결과', '용도'],
    tableRows: [
      ['중복 줄 제거', '처음 나온 고유 행', 'ID 목록과 이메일 덤프'],
      ['공백 제거와 빈 줄 삭제', '패딩·빈 행 없음', '정렬 또는 감싸기 전'],
      ['SQL IN 목록', "('서울', 'O''Brien')", 'WHERE id IN (...)']
    ],
    howtoTitle: '목록을 정리하고 SQL IN 절 만들기',
    howto: [
      '텍스트 정리 탭에 한 줄에 하나씩 붙여 넣고 줄·단어 카운터를 확인합니다',
      '앞뒤 공백, 빈 줄, 중복을 제거합니다. 조회나 보고서에 순서가 필요하면 정렬합니다',
      'SQL IN 목록을 눌러 값을 다듬고 따옴표를 이스케이프한 뒤 절을 복사합니다'
    ],
    faq: [
      { q: '클리너가 목록을 업로드하나요', a: '아닙니다. 중복 제거, 정렬, 감싸기는 브라우저에서만 실행됩니다' },
      { q: 'SQL IN 목록이 따옴표를 이스케이프하나요', a: '합니다. 값 안의 작은따옴표는 두 개가 되고 빈 줄은 버려집니다' },
      { q: 'Markdown 글머리로도 감쌀 수 있나요', a: '가능합니다. Markdown 글머리는 남은 각 줄 앞에 대시를 붙입니다' }
    ],
    related: ['regex-tester-patterns-guide-kr', 'json-to-csv-markdown-guide-kr', 'local-text-json-diff-guide-kr']
  },
  {
    slug: 'utf8-base64-url-encode-guide',
    lang: 'en',
    pair: 'utf8-base64-url-encode-guide-kr',
    tab: 'codec',
    title: 'UTF-8 Base64 and URL Encoding Guide',
    description: 'Encode and decode URL components and Base64 with UTF-8 so Korean and other Unicode text survive. Inspect query params locally in the browser',
    h1: 'UTF-8 Base64 and URL Encoding',
    lead: 'btoa fails on Korean text because it expects Latin-1 bytes. Encode UTF-8 first, then Base64 or URL-encode the query value, all on this device',
    toolLabel: 'Open URL · Base64 · Time tool',
    causesTitle: 'Why Korean text breaks in Base64 or URLs',
    causes: [
      { title: 'Base64 was applied to UTF-16 or Latin-1 text', body: 'Browser btoa throws or mojibakes when the string contains Hangul. Convert to UTF-8 bytes first' },
      { title: 'A query value was pasted without encoding', body: 'Spaces, &, and Korean characters must be percent-encoded or the next parser splits the URL wrong' },
      { title: 'URL-safe Base64 still has padding or plus signs', body: 'Tokens in URLs often need - and _ instead of + and /, with padding removed' }
    ],
    tableTitle: 'Encoding choices',
    tableHeaders: ['Task', 'Safe method', 'Unsafe shortcut'],
    tableRows: [
      ['Korean Base64', 'UTF-8 bytes, then Base64', 'btoa on the raw string'],
      ['Query value', 'encodeURIComponent', 'Leaving spaces and Hangul raw'],
      ['URL-safe token', 'Base64url without padding', 'Standard Base64 in a path']
    ],
    howtoTitle: 'Encode Korean text without leaving the browser',
    howto: [
      'Paste the Korean or mixed Unicode string into the URL · Base64 · Time tab',
      'Run Base64 encode or URL encode. For tokens, enable URL-safe Base64',
      'Decode the result and confirm the original Hangul returns. Parse a full URL to edit query rows'
    ],
    faq: [
      { q: 'Why does Base64 fail on Korean text', a: 'Classic btoa only accepts Latin-1. UTF-8 encoding turns Hangul into bytes that Base64 can carry' },
      { q: 'Does decoding happen locally', a: 'Yes. Encode and decode use browser APIs only. The string is not uploaded' },
      { q: 'Can I edit query parameters', a: 'Yes. Parse query builds an editable table, then Rebuild URL writes the encoded query back' }
    ],
    related: ['unix-timestamp-kst-utc-guide', 'regex-tester-patterns-guide', 'json-to-csv-markdown-guide']
  },
  {
    slug: 'utf8-base64-url-encode-guide-kr',
    lang: 'ko',
    pair: 'utf8-base64-url-encode-guide',
    tab: 'codec',
    title: 'UTF-8 Base64 URL 인코딩 가이드',
    description: '한글과 유니코드가 깨지지 않게 URL 구성요소와 Base64를 UTF-8로 인코딩·디코딩합니다. 쿼리 파라미터도 브라우저에서 로컬로 확인합니다',
    h1: 'UTF-8 Base64와 URL 인코딩',
    lead: 'btoa는 Latin-1 바이트를 기대해서 한글에서 실패합니다. 먼저 UTF-8로 바꾼 뒤 Base64 또는 URL 인코딩을 이 기기에서 처리하세요',
    toolLabel: 'URL · Base64 · 시간 도구 열기',
    causesTitle: '한글이 Base64나 URL에서 깨지는 이유',
    causes: [
      { title: 'UTF-16 또는 Latin-1 문자열에 Base64를 적용한 경우', body: '브라우저 btoa는 한글이 있으면 예외를 내거나 글자가 깨집니다. 먼저 UTF-8 바이트로 바꿔야 합니다' },
      { title: '쿼리 값을 인코딩하지 않고 붙인 경우', body: '공백, &, 한글은 퍼센트 인코딩해야 다음 파서가 URL을 잘못 나누지 않습니다' },
      { title: 'URL-safe Base64에 패딩이나 더하기 기호가 남은 경우', body: 'URL 토큰은 + 와 / 대신 - 와 _ 를 쓰고 패딩을 빼는 경우가 많습니다' }
    ],
    tableTitle: '인코딩 선택',
    tableHeaders: ['작업', '안전한 방법', '위험한 지름길'],
    tableRows: [
      ['한글 Base64', 'UTF-8 바이트 후 Base64', '원문 그대로 btoa'],
      ['쿼리 값', 'encodeURIComponent', '공백과 한글을 그대로 둠'],
      ['URL-safe 토큰', '패딩 없는 Base64url', '경로에 표준 Base64 사용']
    ],
    howtoTitle: '브라우저를 벗어나지 않고 한글 인코딩하기',
    howto: [
      'URL · Base64 · 시간 탭에 한글 또는 혼합 유니코드 문자열을 붙여 넣습니다',
      'Base64 인코딩 또는 URL 인코딩을 실행합니다. 토큰이면 URL-safe Base64를 켭니다',
      '결과를 디코딩해 원래 한글이 돌아오는지 확인합니다. 전체 URL은 쿼리 분해로 행을 수정합니다'
    ],
    faq: [
      { q: '한글 Base64가 실패하는 이유는 무엇인가요', a: '기본 btoa는 Latin-1만 받습니다. UTF-8 인코딩이 한글을 Base64가 담을 수 있는 바이트로 바꿉니다' },
      { q: '디코딩도 로컬에서 하나요', a: '합니다. 인코딩과 디코딩은 브라우저 API만 쓰며 문자열을 업로드하지 않습니다' },
      { q: '쿼리 파라미터를 수정할 수 있나요', a: '가능합니다. 쿼리 분해가 편집 가능한 표를 만들고, URL 다시 만들기가 인코딩된 쿼리를 다시 씁니다' }
    ],
    related: ['unix-timestamp-kst-utc-guide-kr', 'regex-tester-patterns-guide-kr', 'json-to-csv-markdown-guide-kr']
  },
  {
    slug: 'unix-timestamp-kst-utc-guide',
    lang: 'en',
    pair: 'unix-timestamp-kst-utc-guide-kr',
    tab: 'codec',
    title: 'Unix Timestamp to ISO-8601 KST UTC Converter',
    description: 'Convert Unix seconds or milliseconds to ISO-8601, UTC, and Asia/Seoul KST in the browser. Detect the unit automatically and keep the conversion local',
    h1: 'Unix Timestamp to ISO-8601, KST, and UTC',
    lead: 'Logs mix 10-digit seconds and 13-digit milliseconds. Convert the value locally and read the same instant as ISO-8601, UTC, and Korea Standard Time',
    toolLabel: 'Open timestamp converter',
    causesTitle: 'Where timestamp conversion goes wrong',
    causes: [
      { title: 'Seconds were treated as milliseconds', body: 'A 10-digit value is usually seconds. Feeding it as milliseconds lands in 1970 and looks like a corrupt log' },
      { title: 'The display zone was assumed to be local only', body: 'A UTC instant is 9 hours earlier than KST. Always print both when the ticket or report is Korean' },
      { title: 'The ISO string had no offset', body: 'A bare datetime can be parsed as local time. Prefer an explicit Z or +09:00 when converting back to Unix' }
    ],
    tableTitle: 'Same instant, three clocks',
    tableHeaders: ['Form', 'Example', 'Notes'],
    tableRows: [
      ['Unix seconds', '0', '1970-01-01 00:00:00 UTC'],
      ['ISO-8601', '1970-01-01T00:00:00.000Z', 'Machine-friendly instant'],
      ['KST', '1970-01-01 09:00:00 Asia/Seoul', 'UTC plus 9 hours']
    ],
    howtoTitle: 'Convert Unix time to ISO, UTC, and KST',
    howto: [
      'Open the URL · Base64 · Time tab and paste a Unix value, or click Now',
      'Leave the unit on Auto, or force seconds or milliseconds if the source is known',
      'Read ISO-8601, UTC, and KST together. Paste an ISO string to convert back to Unix'
    ],
    faq: [
      { q: 'How does Auto detect seconds versus milliseconds', a: 'Values with absolute size 1e12 or greater are treated as milliseconds. Smaller values are treated as seconds' },
      { q: 'Does KST use Asia/Seoul', a: 'Yes. The converter formats the instant in Asia/Seoul and UTC with the same clock time rules' },
      { q: 'Is the conversion uploaded', a: 'No. Date math runs in the browser only' }
    ],
    related: ['utf8-base64-url-encode-guide', 'local-text-json-diff-guide', 'json-to-csv-markdown-guide']
  },
  {
    slug: 'unix-timestamp-kst-utc-guide-kr',
    lang: 'ko',
    pair: 'unix-timestamp-kst-utc-guide',
    tab: 'codec',
    title: 'Unix 타임스탬프 ISO-8601 KST UTC 변환 가이드',
    description: 'Unix 초 또는 밀리초를 브라우저에서 ISO-8601, UTC, Asia/Seoul KST로 바꿉니다. 단위를 자동 감지하고 변환을 로컬에서 끝냅니다',
    h1: 'Unix 타임스탬프를 ISO-8601, KST, UTC로 변환',
    lead: '로그에는 10자리 초와 13자리 밀리초가 섞입니다. 값을 로컬에서 변환하고 같은 시각을 ISO-8601, UTC, 한국 표준시로 함께 읽으세요',
    toolLabel: '타임스탬프 변환기 열기',
    causesTitle: '타임스탬프 변환이 틀어지는 지점',
    causes: [
      { title: '초를 밀리초로 읽은 경우', body: '10자리 값은 보통 초입니다. 밀리초로 넣으면 1970년으로 가서 로그가 깨진 것처럼 보입니다' },
      { title: '표시 시간대를 로컬만으로 가정한 경우', body: 'UTC 시각은 KST보다 9시간 이릅니다. 한국 티켓이나 보고서에는 둘 다 적는 편이 안전합니다' },
      { title: 'ISO 문자열에 오프셋이 없는 경우', body: '시간대 없는 날짜는 로컬 시간으로 해석될 수 있습니다. Unix로 되돌릴 때는 Z 또는 +09:00을 붙이세요' }
    ],
    tableTitle: '같은 순간, 세 시계',
    tableHeaders: ['형식', '예시', '메모'],
    tableRows: [
      ['Unix 초', '0', '1970-01-01 00:00:00 UTC'],
      ['ISO-8601', '1970-01-01T00:00:00.000Z', '기계가 읽기 쉬운 시각'],
      ['KST', '1970-01-01 09:00:00 Asia/Seoul', 'UTC보다 9시간 뒤']
    ],
    howtoTitle: 'Unix 시간을 ISO, UTC, KST로 변환하기',
    howto: [
      'URL · Base64 · 시간 탭에 Unix 값을 붙여 넣거나 지금을 누릅니다',
      '단위를 자동에 두거나, 출처를 알면 초 또는 밀리초로 고정합니다',
      'ISO-8601, UTC, KST를 함께 읽습니다. ISO 문자열을 넣으면 Unix로 되돌릴 수 있습니다'
    ],
    faq: [
      { q: '자동은 초와 밀리초를 어떻게 구분하나요', a: '절댓값이 1e12 이상이면 밀리초, 그보다 작으면 초로 봅니다' },
      { q: 'KST는 Asia/Seoul을 쓰나요', a: '합니다. 변환기는 같은 순간을 Asia/Seoul과 UTC로 표시합니다' },
      { q: '변환 값이 업로드되나요', a: '아닙니다. 날짜 계산은 브라우저에서만 실행됩니다' }
    ],
    related: ['utf8-base64-url-encode-guide-kr', 'local-text-json-diff-guide-kr', 'json-to-csv-markdown-guide-kr']
  },
  {
    slug: 'local-text-json-diff-guide',
    lang: 'en',
    pair: 'local-text-json-diff-guide-kr',
    tab: 'diff',
    title: 'Local Text and JSON Diff Checker Guide',
    description: 'Compare two texts or JSON configs in the browser with a side-by-side or inline diff. Count added and removed lines without uploading the files',
    h1: 'Local Text and JSON Diff Checker',
    lead: 'Config reviews and paste-backs need a diff that does not send the file to a website. Compare locally, pretty-print JSON first, and read added versus removed lines',
    toolLabel: 'Open Diff tool',
    causesTitle: 'Why a casual diff misses the real change',
    causes: [
      { title: 'JSON key order or spacing looks like a rewrite', body: 'Pretty-print both sides before comparing so a one-line minify does not flood the diff' },
      { title: 'Only one view is checked', body: 'Side-by-side shows replacements. Inline view shows the patch order. Use both when a line moved and changed' },
      { title: 'The files were pasted into an online differ', body: 'Internal configs and customer text should stay on the machine. A local diff avoids that upload' }
    ],
    tableTitle: 'Diff readout',
    tableHeaders: ['Signal', 'Meaning', 'Next step'],
    tableRows: [
      ['Added', 'Lines only on the right', 'Confirm the new config or copy'],
      ['Removed', 'Lines only on the left', 'Check whether the deletion was intended'],
      ['Unchanged', 'Shared lines', 'Ignore unless context around a change matters']
    ],
    howtoTitle: 'Compare two texts or JSON files locally',
    howto: [
      'Paste the original on the left and the candidate on the right in the Diff tab',
      'Enable Pretty-print JSON before diff when both sides are JSON',
      'Switch Side by side and Inline, then read added, removed, and unchanged counts'
    ],
    faq: [
      { q: 'Does the diff checker upload either side', a: 'No. Line comparison runs in the browser only' },
      { q: 'Can it compare Korean text', a: 'Yes. Lines are compared as Unicode text, so Hangul changes show as added or removed lines' },
      { q: 'What if both sides are empty', a: 'The tool reports that there is nothing to compare and keeps the counts at zero' }
    ],
    related: ['json-to-csv-markdown-guide', 'text-dedupe-sql-in-list-guide', 'unix-timestamp-kst-utc-guide']
  },
  {
    slug: 'local-text-json-diff-guide-kr',
    lang: 'ko',
    pair: 'local-text-json-diff-guide',
    tab: 'diff',
    title: '로컬 텍스트 JSON Diff 검사 가이드',
    description: '두 텍스트나 JSON 설정을 브라우저에서 나란히 또는 인라인으로 비교합니다. 파일을 업로드하지 않고 추가·삭제 줄 수를 집계합니다',
    h1: '로컬 텍스트와 JSON Diff 검사',
    lead: '설정 검토와 붙여넣기 확인에는 파일을 웹사이트로 보내지 않는 Diff가 필요합니다. 로컬에서 비교하고, JSON이면 먼저 정렬한 뒤 추가와 삭제 줄을 읽으세요',
    toolLabel: 'Diff 도구 열기',
    causesTitle: '대충 본 Diff가 실제 변경을 놓치는 이유',
    causes: [
      { title: 'JSON 키 순서나 공백이 전체 재작성처럼 보이는 경우', body: '비교 전에 양쪽을 정렬하면 한 줄 압축 때문에 Diff가 가득 차지 않습니다' },
      { title: '한 가지 보기만 확인한 경우', body: '나란히 보기는 교체를 보여 주고, 인라인 보기는 패치 순서를 보여 줍니다. 줄이 이동하고 바뀌었으면 둘 다 보세요' },
      { title: '온라인 Diff에 파일을 붙여 넣은 경우', body: '내부 설정과 고객 텍스트는 기기에 남아야 합니다. 로컬 Diff는 그 업로드를 피합니다' }
    ],
    tableTitle: 'Diff 읽기',
    tableHeaders: ['신호', '의미', '다음 단계'],
    tableRows: [
      ['추가', '오른쪽에만 있는 줄', '새 설정이나 문구를 확인'],
      ['삭제', '왼쪽에만 있는 줄', '삭제가 의도인지 확인'],
      ['동일', '양쪽에 있는 줄', '변경 주변 맥락이 아니면 건너뜀']
    ],
    howtoTitle: '두 텍스트나 JSON을 로컬에서 비교하기',
    howto: [
      'Diff 탭 왼쪽에 원본, 오른쪽에 비교 대상을 붙여 넣습니다',
      '양쪽이 JSON이면 JSON이면 정렬 후 비교를 켭니다',
      '나란히와 인라인을 전환하고 추가, 삭제, 동일 줄 수를 읽습니다'
    ],
    faq: [
      { q: 'Diff 검사기가 어느 한쪽을 업로드하나요', a: '아닙니다. 줄 비교는 브라우저에서만 실행됩니다' },
      { q: '한글 텍스트도 비교할 수 있나요', a: '가능합니다. 줄을 유니코드 텍스트로 비교하므로 한글 변경도 추가 또는 삭제 줄로 보입니다' },
      { q: '양쪽이 비어 있으면 어떻게 되나요', a: '비교할 내용이 없다고 표시하고 집계는 0으로 유지합니다' }
    ],
    related: ['json-to-csv-markdown-guide-kr', 'text-dedupe-sql-in-list-guide-kr', 'unix-timestamp-kst-utc-guide-kr']
  },
  ...GUIDES_BATCH2
];

export function getGuide(slug) {
  return GUIDES.find((guide) => guide.slug === slug) || null;
}
