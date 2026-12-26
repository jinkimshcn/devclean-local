export const GUIDES_BATCH2 = [
  {
    slug: 'jwt-decoder-expiration-guide',
    lang: 'en',
    pair: 'jwt-decoder-expiration-guide-kr',
    tab: 'jwt',
    title: 'JWT Token Decoder and Expiration Checker',
    description: 'Decode a JWT header and payload in the browser, convert exp iat and nbf to KST and UTC, and read a live Valid or Expired badge without sending the token anywhere',
    h1: 'JWT Token Decoder and Expiration Checker',
    lead: 'Support tickets often paste a Bearer token and ask whether it is still valid. Decode the header and payload locally, convert the time claims, and keep the signature unverified on purpose',
    toolLabel: 'Open JWT decoder',
    causesTitle: 'Where JWT inspection usually goes wrong',
    causes: [
      { title: 'The token was pasted into an online decoder', body: 'A JWT can carry user IDs, roles, and Korean names. Decode it on this device so the token is never uploaded' },
      { title: 'exp was read as milliseconds', body: 'JWT NumericDate values are Unix seconds. A 10-digit exp is seconds, and the checker prints both UTC and Asia/Seoul' },
      { title: 'A decoded payload was treated as verified', body: 'Anyone can Base64URL-decode a token. This tool states that the signature is not verified' }
    ],
    tableTitle: 'Time claims',
    tableHeaders: ['Claim', 'Meaning', 'Readout'],
    tableRows: [
      ['exp', 'Expiration time', 'Expired when now is at or after exp'],
      ['iat', 'Issued at', 'Shown in UTC and KST'],
      ['nbf', 'Not before', 'Pending until that instant']
    ],
    howtoTitle: 'Decode a JWT and check expiration locally',
    howto: [
      'Open the JWT tab and paste the token, with or without a Bearer prefix',
      'Read the header, payload, and exp iat nbf rows in UTC and KST',
      'Use the live Valid or Expired badge. Treat the result as inspection only, not signature verification'
    ],
    faq: [
      { q: 'Does the decoder upload the token', a: 'No. Header and payload decoding run in the browser. The token is never sent anywhere' },
      { q: 'Does DevClean Local verify the signature', a: 'No. The page states 100% Local — Signature Not Verified & Token Never Sent Anywhere' },
      { q: 'Can Korean claims survive decoding', a: 'Yes. Payload bytes are decoded as UTF-8, so Hangul names and cities stay intact' }
    ],
    related: ['utf8-base64-url-encode-guide', 'unix-timestamp-kst-utc-guide', 'cron-expression-builder-guide']
  },
  {
    slug: 'jwt-decoder-expiration-guide-kr',
    lang: 'ko',
    pair: 'jwt-decoder-expiration-guide',
    tab: 'jwt',
    title: 'JWT 토큰 디코더와 만료 확인 가이드',
    description: '브라우저에서 JWT 헤더와 페이로드를 디코드하고 exp iat nbf를 KST와 UTC로 바꾼 뒤 유효 또는 만료 배지를 확인합니다. 토큰은 어디로도 전송되지 않습니다',
    h1: 'JWT 토큰 디코더와 만료 확인',
    lead: '지원 티켓에는 Bearer 토큰이 붙고 아직 유효한지 묻는 경우가 많습니다. 헤더와 페이로드를 로컬에서 디코드하고 시간 클레임을 변환하며, 서명은 의도적으로 검증하지 않습니다',
    toolLabel: 'JWT 디코더 열기',
    causesTitle: 'JWT 점검이 틀어지는 지점',
    causes: [
      { title: '온라인 디코더에 토큰을 붙여 넣은 경우', body: 'JWT에는 사용자 ID, 역할, 한글 이름이 들어갈 수 있습니다. 토큰이 업로드되지 않도록 이 기기에서 디코드하세요' },
      { title: 'exp를 밀리초로 읽은 경우', body: 'JWT NumericDate는 Unix 초입니다. 10자리 exp는 초이며, 검사기는 UTC와 Asia/Seoul을 함께 보여 줍니다' },
      { title: '디코드한 페이로드를 검증된 것으로 본 경우', body: '누구나 Base64URL로 토큰을 풀 수 있습니다. 이 도구는 서명을 검증하지 않는다고 밝힙니다' }
    ],
    tableTitle: '시간 클레임',
    tableHeaders: ['클레임', '의미', '읽는 법'],
    tableRows: [
      ['exp', '만료 시각', '현재가 exp 이상이면 만료'],
      ['iat', '발급 시각', 'UTC와 KST로 표시'],
      ['nbf', '이 시각 이전 무효', '해당 순간까지 대기']
    ],
    howtoTitle: 'JWT를 디코드하고 만료를 로컬에서 확인하기',
    howto: [
      'JWT 탭을 열고 Bearer 접두어가 있거나 없는 토큰을 붙여 넣습니다',
      '헤더, 페이로드, exp iat nbf 행을 UTC와 KST로 읽습니다',
      '실시간 유효 또는 만료 배지를 확인합니다. 결과는 서명 검증이 아니라 점검용입니다'
    ],
    faq: [
      { q: '디코더가 토큰을 업로드하나요', a: '아닙니다. 헤더와 페이로드 디코드는 브라우저에서만 실행되며 토큰은 어디로도 전송되지 않습니다' },
      { q: 'DevClean Local이 서명을 검증하나요', a: '아닙니다. 페이지는 100% Local — Signature Not Verified & Token Never Sent Anywhere 라고 밝힙니다' },
      { q: '한글 클레임도 유지되나요', a: '유지됩니다. 페이로드 바이트를 UTF-8로 디코드하므로 한글 이름과 도시가 그대로 남습니다' }
    ],
    related: ['utf8-base64-url-encode-guide-kr', 'unix-timestamp-kst-utc-guide-kr', 'cron-expression-builder-guide-kr']
  },
  {
    slug: 'cron-expression-builder-guide',
    lang: 'en',
    pair: 'cron-expression-builder-guide-kr',
    tab: 'cron',
    title: 'Cron Expression Syntax and Schedule Generator',
    description: 'Parse a standard 5-field cron expression, explain it in plain language, and preview the next 5 run times in KST and UTC in the browser',
    h1: 'Cron Expression Syntax and Schedule Generator',
    lead: 'A copied crontab line is easy to misread. Build or paste a 5-field expression, read the plain-language explanation, and check the next five Asia/Seoul and UTC run times before you deploy',
    toolLabel: 'Open Cron builder',
    causesTitle: 'Why a cron line fires at the wrong time',
    causes: [
      { title: 'The field order was guessed', body: 'Standard cron is minute, hour, day of month, month, weekday. Swapping hour and minute turns 09:00 into 00:09' },
      { title: 'The timezone was assumed', body: 'Daily 9 AM for a Korean office usually means 09:00 Asia/Seoul, which is 00:00 UTC' },
      { title: 'Weekday and day-of-month were both restricted', body: 'When both day fields are set, classic cron matches if either field matches. Check the next 5 runs instead of trusting the text' }
    ],
    tableTitle: 'Practical presets',
    tableHeaders: ['Preset', 'Expression', 'Meaning'],
    tableRows: [
      ['Every 5 min', '*/5 * * * *', 'At every fifth minute'],
      ['Hourly', '0 * * * *', 'At minute 0 of every hour'],
      ['Daily 9 AM', '0 9 * * *', 'Every day at 09:00 KST'],
      ['Weekdays 9 AM', '0 9 * * 1-5', 'Monday to Friday at 09:00 KST'],
      ['Monthly 1st', '0 0 1 * *', 'Midnight on day 1']
    ],
    howtoTitle: 'Explain a cron expression and preview the next runs',
    howto: [
      'Open the Cron tab and load a preset, or paste a 5-field expression',
      'Use the minute hour day month weekday dropdowns to rebuild the expression',
      'Read the explanation and confirm the next 5 KST and UTC run times'
    ],
    faq: [
      { q: 'Does the cron tool support 6-field seconds', a: 'No. This builder parses the standard 5-field form used by crontab' },
      { q: 'Which timezone is used for next runs', a: 'The schedule is evaluated in Asia/Seoul, then each run is also printed in UTC' },
      { q: 'Is the expression sent to a server', a: 'No. Parsing, explanation, and next-run math run in the browser only' }
    ],
    related: ['unix-timestamp-kst-utc-guide', 'jwt-decoder-expiration-guide', 'json-formatter-validator-guide']
  },
  {
    slug: 'cron-expression-builder-guide-kr',
    lang: 'ko',
    pair: 'cron-expression-builder-guide',
    tab: 'cron',
    title: 'Cron 식 문법과 일정 생성 가이드',
    description: '표준 5필드 Cron 식을 해석하고 쉬운 말로 설명한 뒤 다음 5회 실행 시각을 브라우저에서 KST와 UTC로 미리 봅니다',
    h1: 'Cron 식 문법과 일정 생성',
    lead: '복사한 crontab 한 줄은 잘못 읽기 쉽습니다. 5필드 식을 만들거나 붙여 넣고, 설명과 Asia/Seoul·UTC 다음 다섯 실행 시각을 배포 전에 확인하세요',
    toolLabel: 'Cron 빌더 열기',
    causesTitle: 'Cron 줄이 엉뚱한 시각에 도는 이유',
    causes: [
      { title: '필드 순서를 짐작한 경우', body: '표준 Cron은 분, 시, 일, 월, 요일입니다. 시와 분을 바꾸면 09:00이 00:09가 됩니다' },
      { title: '시간대를 가정한 경우', body: '한국 업무의 매일 9시는 보통 Asia/Seoul 09:00이며 UTC로는 00:00입니다' },
      { title: '요일과 일을 동시에 제한한 경우', body: '두 일 필드가 모두 지정되면 고전 Cron은 둘 중 하나만 맞아도 실행합니다. 설명만 믿지 말고 다음 5회를 확인하세요' }
    ],
    tableTitle: '실무 프리셋',
    tableHeaders: ['프리셋', '식', '의미'],
    tableRows: [
      ['5분마다', '*/5 * * * *', '매 5분'],
      ['매시', '0 * * * *', '매시 0분'],
      ['매일 09시', '0 9 * * *', '매일 KST 09:00'],
      ['평일 09시', '0 9 * * 1-5', '월–금 KST 09:00'],
      ['매월 1일', '0 0 1 * *', '1일 자정']
    ],
    howtoTitle: 'Cron 식을 설명하고 다음 실행을 미리 보기',
    howto: [
      'Cron 탭에서 프리셋을 불러오거나 5필드 식을 붙여 넣습니다',
      '분 시 일 월 요일 드롭다운으로 식을 다시 만듭니다',
      '설명을 읽고 다음 5회 KST와 UTC 실행 시각을 확인합니다'
    ],
    faq: [
      { q: '초 단위 6필드도 지원하나요', a: '아닙니다. 이 빌더는 crontab에서 쓰는 표준 5필드 형식을 해석합니다' },
      { q: '다음 실행은 어느 시간대를 쓰나요', a: '일정은 Asia/Seoul 기준으로 계산하고, 각 실행을 UTC로도 표시합니다' },
      { q: '식이 서버로 전송되나요', a: '아닙니다. 해석, 설명, 다음 실행 계산은 브라우저에서만 실행됩니다' }
    ],
    related: ['unix-timestamp-kst-utc-guide-kr', 'jwt-decoder-expiration-guide-kr', 'json-formatter-validator-guide-kr']
  },
  {
    slug: 'json-formatter-validator-guide',
    lang: 'en',
    pair: 'json-formatter-validator-guide-kr',
    tab: 'json',
    title: 'JSON Formatter Validator and Syntax Error Fixer',
    description: 'Pretty-print, minify, and validate JSON in the browser. See line and column errors, keep Korean text intact, and fix the payload before converting it',
    h1: 'JSON Formatter, Validator, and Syntax Error Fixer',
    lead: 'A trailing comma or a missing quote can break an API fixture. Format and validate the JSON locally, then jump to CSV or a Markdown table only after the payload parses',
    toolLabel: 'Open JSON formatter',
    causesTitle: 'JSON errors that waste a round trip',
    causes: [
      { title: 'A trailing comma was left after the last field', body: 'JSON does not allow a comma after the final key or array item. The validator reports the line and column' },
      { title: 'Quotes or escapes were copied from a spreadsheet', body: 'Smart quotes and broken \\u escapes fail to parse. Paste the raw payload and read the exact error' },
      { title: 'The file was uploaded to a formatter site', body: 'Configs and customer records should stay on the machine. Local pretty-print avoids that upload' }
    ],
    tableTitle: 'Formatter actions',
    tableHeaders: ['Action', 'Result', 'Use'],
    tableRows: [
      ['Pretty-print', 'Indented JSON', 'Review and diff'],
      ['Minify', 'Single-line JSON', 'Compact fixtures'],
      ['Validate', 'Line and column errors', 'Fix before convert']
    ],
    howtoTitle: 'Format and validate JSON locally',
    howto: [
      'Paste the payload into the JSON ↔ CSV tab and run Validate',
      'If it fails, fix the reported line and column, then Pretty-print',
      'Convert to CSV or Markdown only after the JSON is valid'
    ],
    faq: [
      { q: 'Does the formatter upload my JSON', a: 'No. Parsing and formatting run in the browser only' },
      { q: 'Can I see where JSON broke', a: 'Yes. Invalid JSON reports a reason plus line and column' },
      { q: 'Does Korean text stay intact', a: 'Yes. The parser keeps Unicode string values, including Hangul' }
    ],
    related: ['csv-to-json-utf8-guide', 'json-to-csv-markdown-guide', 'local-text-json-diff-guide']
  },
  {
    slug: 'json-formatter-validator-guide-kr',
    lang: 'ko',
    pair: 'json-formatter-validator-guide',
    tab: 'json',
    title: 'JSON 포맷터 검증과 문법 오류 수정 가이드',
    description: '브라우저에서 JSON을 정렬·압축·검증합니다. 행과 열 오류를 확인하고 한글을 유지한 채 변환 전에 페이로드를 고칩니다',
    h1: 'JSON 포맷터, 검증, 문법 오류 수정',
    lead: '끝 쉼표나 빠진 따옴표 하나로 API 픽스처가 깨집니다. JSON을 로컬에서 정렬·검증한 뒤에만 CSV나 Markdown 표로 넘어가세요',
    toolLabel: 'JSON 포맷터 열기',
    causesTitle: '왕복을 낭비하는 JSON 오류',
    causes: [
      { title: '마지막 필드 뒤에 쉼표가 남은 경우', body: 'JSON은 마지막 키나 배열 항목 뒤 쉼표를 허용하지 않습니다. 검증기가 행과 열을 알려 줍니다' },
      { title: '시트에서 따옴표나 이스케이프가 복사된 경우', body: '둥근 따옴표와 깨진 \\u 이스케이프는 파싱에 실패합니다. 원문을 붙여 넣고 정확한 오류를 읽으세요' },
      { title: '포맷터 사이트에 파일을 올린 경우', body: '설정과 고객 기록은 기기에 남아야 합니다. 로컬 정렬은 그 업로드를 피합니다' }
    ],
    tableTitle: '포맷터 동작',
    tableHeaders: ['동작', '결과', '용도'],
    tableRows: [
      ['정렬', '들여쓴 JSON', '검토와 Diff'],
      ['압축', '한 줄 JSON', '짧은 픽스처'],
      ['검증', '행·열 오류', '변환 전 수정']
    ],
    howtoTitle: 'JSON을 로컬에서 정렬하고 검증하기',
    howto: [
      'JSON ↔ CSV 탭에 페이로드를 붙여 넣고 검증을 실행합니다',
      '실패하면 표시된 행과 열을 고친 뒤 정렬합니다',
      'JSON이 유효해진 다음에만 CSV 또는 Markdown으로 변환합니다'
    ],
    faq: [
      { q: '포맷터가 JSON을 업로드하나요', a: '아닙니다. 파싱과 정렬은 브라우저에서만 실행됩니다' },
      { q: 'JSON이 어디서 깨졌는지 볼 수 있나요', a: '가능합니다. 잘못된 JSON은 이유와 함께 행·열을 보여 줍니다' },
      { q: '한글이 유지되나요', a: '유지됩니다. 파서는 한글을 포함한 유니코드 문자열 값을 그대로 둡니다' }
    ],
    related: ['csv-to-json-utf8-guide-kr', 'json-to-csv-markdown-guide-kr', 'local-text-json-diff-guide-kr']
  },
  {
    slug: 'csv-to-json-utf8-guide',
    lang: 'en',
    pair: 'csv-to-json-utf8-guide-kr',
    tab: 'json',
    title: 'CSV to JSON Converter and UTF-8 Cleanup',
    description: 'Convert CSV to a JSON array in the browser, keep quoted commas and Korean UTF-8 text, and choose comma tab or semicolon delimiters',
    h1: 'CSV to JSON Converter and UTF-8 Cleanup',
    lead: 'Spreadsheet exports hide commas inside quotes and often carry Korean headers. Convert the CSV locally, keep the first row as keys, and download JSON that still reads 서울 correctly',
    toolLabel: 'Open CSV → JSON tool',
    causesTitle: 'CSV to JSON conversions that scramble rows',
    causes: [
      { title: 'Quoted commas were split as columns', body: 'A cell such as "Ada, L" must stay one field. The converter honors quotes instead of splitting on every comma' },
      { title: 'The delimiter was not a comma', body: 'Some exports use tabs or semicolons. Pick the delimiter before converting' },
      { title: 'The file was saved as a legacy encoding', body: 'Korean headers survive when the text is UTF-8. Convert locally and check 서울 in the JSON output' }
    ],
    tableTitle: 'CSV to JSON map',
    tableHeaders: ['Input', 'Setting', 'Output'],
    tableRows: [
      ['Header row plus records', 'First row is header', 'Array of objects'],
      ['Quoted commas', 'Comma delimiter', 'One JSON field per cell'],
      ['Tab-separated export', 'Tab delimiter', 'Same object keys']
    ],
    howtoTitle: 'Convert CSV to JSON without leaving the browser',
    howto: [
      'Paste the CSV into the JSON ↔ CSV tab and choose the delimiter',
      'Leave First row is header on unless the file has no header',
      'Run CSV → JSON, confirm Korean values, then copy or download the array'
    ],
    faq: [
      { q: 'Does CSV to JSON upload the sheet', a: 'No. Parsing and conversion run in the browser only' },
      { q: 'Can quoted commas stay in one field', a: 'Yes. Quoted CSV fields keep inner commas and escaped quotes' },
      { q: 'Can I convert JSON back to CSV', a: 'Yes. To CSV writes a header row from the union of object keys' }
    ],
    related: ['json-formatter-validator-guide', 'json-to-csv-markdown-guide', 'remove-duplicate-lines-sort-guide']
  },
  {
    slug: 'csv-to-json-utf8-guide-kr',
    lang: 'ko',
    pair: 'csv-to-json-utf8-guide',
    tab: 'json',
    title: 'CSV JSON 변환과 UTF-8 정리 가이드',
    description: '브라우저에서 CSV를 JSON 배열로 바꾸고 따옴표 쉼표와 한글 UTF-8을 유지합니다. 쉼표, 탭, 세미콜론 구분자를 고를 수 있습니다',
    h1: 'CSV JSON 변환과 UTF-8 정리',
    lead: '시트보내기는 따옴표 안의 쉼표를 숨기고 한글 헤더를 담는 경우가 많습니다. CSV를 로컬에서 바꾸고 첫 행을 키로 쓰며, JSON에서도 서울이 그대로 읽히는지 확인하세요',
    toolLabel: 'CSV → JSON 도구 열기',
    causesTitle: '행이 뒤섞이는 CSV JSON 변환',
    causes: [
      { title: '따옴표 쉼표를 열로 나눈 경우', body: '"Ada, L" 같은 칸은 한 필드로 남아야 합니다. 변환기는 쉼표마다 자르지 않고 따옴표를 지킵니다' },
      { title: '구분자가 쉼표가 아닌 경우', body: '일부보내기는 탭이나 세미콜론을 씁니다. 변환 전에 구분자를 고르세요' },
      { title: '파일이 옛 인코딩으로 저장된 경우', body: '텍스트가 UTF-8이면 한글 헤더가 유지됩니다. 로컬에서 변환하고 JSON 출력의 서울을 확인하세요' }
    ],
    tableTitle: 'CSV JSON 대응',
    tableHeaders: ['입력', '설정', '출력'],
    tableRows: [
      ['헤더와 레코드', '첫 행을 헤더로 사용', '객체 배열'],
      ['따옴표 쉼표', '쉼표 구분자', '칸마다 JSON 필드 하나'],
      ['탭 구분보내기', '탭 구분자', '같은 객체 키']
    ],
    howtoTitle: '브라우저를 벗어나지 않고 CSV를 JSON으로 바꾸기',
    howto: [
      'JSON ↔ CSV 탭에 CSV를 붙여 넣고 구분자를 고릅니다',
      '헤더가 없다면 첫 행을 헤더로 사용을 끕니다',
      'CSV → JSON을 실행하고 한글 값을 확인한 뒤 배열을 복사하거나 받습니다'
    ],
    faq: [
      { q: 'CSV JSON 변환이 시트를 업로드하나요', a: '아닙니다. 파싱과 변환은 브라우저에서만 실행됩니다' },
      { q: '따옴표 안 쉼표가 한 필드에 남나요', a: '남습니다. 따옴표 CSV 필드는 안쪽 쉼표와 이스케이프된 따옴표를 유지합니다' },
      { q: 'JSON을 다시 CSV로 바꿀 수 있나요', a: '가능합니다. CSV로는 객체 키의 합집합으로 헤더 행을 씁니다' }
    ],
    related: ['json-formatter-validator-guide-kr', 'json-to-csv-markdown-guide-kr', 'remove-duplicate-lines-sort-guide-kr']
  },
  {
    slug: 'url-query-parser-encoder-guide',
    lang: 'en',
    pair: 'url-query-parser-encoder-guide-kr',
    tab: 'codec',
    title: 'URL Query Parameter Parser and Encoder',
    description: 'Parse a URL into editable query rows, encode Korean values, and rebuild the URL in the browser without sending the address to a server',
    h1: 'URL Query Parameter Parser and Encoder',
    lead: 'Campaign links and search URLs hide values after ?. Parse the query locally, edit each key and value, then rebuild an encoded URL that still carries Hangul correctly',
    toolLabel: 'Open URL query parser',
    causesTitle: 'Query strings that break after a paste',
    causes: [
      { title: 'Korean values were left unencoded', body: 'A raw 서울 in a query can be rewritten by the next hop. Parse the URL and rebuild it so values are percent-encoded' },
      { title: 'An ampersand inside a value split the pair', body: 'Unencoded & starts a new parameter. Encode the value, then rebuild the URL from the table' },
      { title: 'The full URL was pasted into an online parser', body: 'Internal links can contain tokens or customer IDs. Keep parsing on this device' }
    ],
    tableTitle: 'Query workflow',
    tableHeaders: ['Step', 'Tool action', 'Result'],
    tableRows: [
      ['Paste the URL', 'Parse query', 'Editable key and value rows'],
      ['Change a value', 'Rebuild URL', 'Encoded query string'],
      ['Encode one value', 'URL encode', 'Percent-encoded text']
    ],
    howtoTitle: 'Parse, edit, and rebuild a query string locally',
    howto: [
      'Paste the full URL into the URL · Base64 · Time tab and run Parse query',
      'Edit keys and values in the table, including Korean text',
      'Click Rebuild URL and copy the encoded address'
    ],
    faq: [
      { q: 'Does the parser upload the URL', a: 'No. Query parsing and rebuild run in the browser only' },
      { q: 'Can I add a new parameter', a: 'Yes. Add row inserts an empty key and value, then Rebuild URL writes it into the query' },
      { q: 'Are Korean values encoded', a: 'Yes. Rebuild URL uses standard query encoding so Hangul becomes percent-encoded UTF-8' }
    ],
    related: ['utf8-base64-url-encode-guide', 'regex-tester-patterns-guide', 'jwt-decoder-expiration-guide']
  },
  {
    slug: 'url-query-parser-encoder-guide-kr',
    lang: 'ko',
    pair: 'url-query-parser-encoder-guide',
    tab: 'codec',
    title: 'URL 쿼리 파라미터 파서와 인코더 가이드',
    description: 'URL을 편집 가능한 쿼리 행으로 나누고 한글 값을 인코딩한 뒤 브라우저에서 URL을 다시 만듭니다. 주소는 서버로 전송되지 않습니다',
    h1: 'URL 쿼리 파라미터 파서와 인코더',
    lead: '캠페인 링크와 검색 URL은 ? 뒤에 값을 숨깁니다. 쿼리를 로컬에서 나누고 각 키와 값을 고친 뒤, 한글이 올바르게 담기도록 인코딩된 URL을 다시 만드세요',
    toolLabel: 'URL 쿼리 파서 열기',
    causesTitle: '붙여 넣은 뒤 깨지는 쿼리 문자열',
    causes: [
      { title: '한글 값을 인코딩하지 않은 경우', body: '쿼리의 생 서울은 다음 단계에서 바뀔 수 있습니다. URL을 분해하고 다시 만들어 값을 퍼센트 인코딩하세요' },
      { title: '값 안의 앰퍼샌드가 쌍을 가른 경우', body: '인코딩되지 않은 & 는 새 파라미터를 시작합니다. 값을 인코딩한 뒤 표에서 URL을 다시 만드세요' },
      { title: '온라인 파서에 전체 URL을 붙여 넣은 경우', body: '내부 링크에는 토큰이나 고객 ID가 들어갈 수 있습니다. 분해는 이 기기에서 끝내세요' }
    ],
    tableTitle: '쿼리 작업 흐름',
    tableHeaders: ['단계', '도구 동작', '결과'],
    tableRows: [
      ['URL 붙여넣기', '쿼리 분해', '편집 가능한 키·값 행'],
      ['값 수정', 'URL 다시 만들기', '인코딩된 쿼리'],
      ['값 하나 인코딩', 'URL 인코딩', '퍼센트 인코딩 텍스트']
    ],
    howtoTitle: '쿼리 문자열을 로컬에서 분해하고 다시 만들기',
    howto: [
      'URL · Base64 · 시간 탭에 전체 URL을 붙여 넣고 쿼리 분해를 실행합니다',
      '한글을 포함해 표의 키와 값을 수정합니다',
      'URL 다시 만들기를 누르고 인코딩된 주소를 복사합니다'
    ],
    faq: [
      { q: '파서가 URL을 업로드하나요', a: '아닙니다. 쿼리 분해와 다시 만들기는 브라우저에서만 실행됩니다' },
      { q: '새 파라미터를 추가할 수 있나요', a: '가능합니다. 행 추가가 빈 키와 값을 넣고, URL 다시 만들기가 쿼리에 씁니다' },
      { q: '한글 값도 인코딩되나요', a: '됩니다. URL 다시 만들기는 표준 쿼리 인코딩을 써서 한글을 퍼센트 인코딩 UTF-8로 바꿉니다' }
    ],
    related: ['utf8-base64-url-encode-guide-kr', 'regex-tester-patterns-guide-kr', 'jwt-decoder-expiration-guide-kr']
  },
  {
    slug: 'remove-duplicate-lines-sort-guide',
    lang: 'en',
    pair: 'remove-duplicate-lines-sort-guide-kr',
    tab: 'text',
    title: 'Remove Duplicate Lines and Sort Lists Locally',
    description: 'Deduplicate lines, drop blanks, and sort a list A-Z or numerically in the browser. Keep Korean text local and copy the cleaned list',
    h1: 'Remove Duplicate Lines and Sort Lists Locally',
    lead: 'Email dumps and ID lists repeat the same row. Clean the list on this device: trim, drop blanks, remove duplicates, then sort before you paste into a sheet or query',
    toolLabel: 'Open Text Cleaner',
    causesTitle: 'List cleanup mistakes',
    causes: [
      { title: 'Duplicates differed only by spaces', body: 'Trim each line before deduping or 서울 and 서울 with padding stay as two rows' },
      { title: 'Blank lines inflated the count', body: 'Remove blank lines before you report a unique total' },
      { title: 'The list was uploaded to a sorter site', body: 'Customer emails and store codes should not leave the machine. Local sort avoids that upload' }
    ],
    tableTitle: 'Cleanup order',
    tableHeaders: ['Action', 'Result', 'When'],
    tableRows: [
      ['Trim lines', 'No leading or trailing spaces', 'First'],
      ['Remove blank lines', 'No empty rows', 'Before counting'],
      ['Deduplicate lines', 'First-seen unique rows', 'Before sort or SQL wrap'],
      ['A-Z or numeric sort', 'Stable order', 'Before paste']
    ],
    howtoTitle: 'Remove duplicate lines and sort a list locally',
    howto: [
      'Paste one item per line into the Text Cleaner and check the live counters',
      'Trim, remove blank lines, and deduplicate',
      'Sort A-Z, Z-A, numeric, or by length, then copy the output'
    ],
    faq: [
      { q: 'Does the cleaner upload the list', a: 'No. Trim, dedupe, and sort run in the browser only' },
      { q: 'Does dedupe keep the first copy', a: 'Yes. Later repeats are dropped and first-seen order stays until you sort' },
      { q: 'Can I sort Korean lines', a: 'Yes. A-Z sort uses the active language locale so Hangul order stays readable' }
    ],
    related: ['text-dedupe-sql-in-list-guide', 'regex-tester-patterns-guide', 'csv-to-json-utf8-guide']
  },
  {
    slug: 'remove-duplicate-lines-sort-guide-kr',
    lang: 'ko',
    pair: 'remove-duplicate-lines-sort-guide',
    tab: 'text',
    title: '중복 줄 제거와 목록 정렬 가이드',
    description: '브라우저에서 줄 중복을 제거하고 빈 줄을 지운 뒤 목록을 A-Z 또는 숫자로 정렬합니다. 한글을 로컬에서 유지하고 정리된 목록을 복사합니다',
    h1: '중복 줄 제거와 목록 로컬 정렬',
    lead: '이메일 덤프와 ID 목록은 같은 행을 반복합니다. 이 기기에서 공백을 다듬고 빈 줄과 중복을 제거한 뒤, 시트나 조회에 붙이기 전에 정렬하세요',
    toolLabel: '텍스트 정리 도구 열기',
    causesTitle: '목록 정리에서 생기는 실수',
    causes: [
      { title: '공백만 다른 중복을 남긴 경우', body: '중복 제거 전에 각 줄을 다듬지 않으면 서울과 패딩된 서울이 두 행으로 남습니다' },
      { title: '빈 줄이 개수를 부풀린 경우', body: '고유 개수를 보고하기 전에 빈 줄을 제거하세요' },
      { title: '정렬 사이트에 목록을 올린 경우', body: '고객 이메일과 매장 코드는 기기를 떠나면 안 됩니다. 로컬 정렬은 그 업로드를 피합니다' }
    ],
    tableTitle: '정리 순서',
    tableHeaders: ['동작', '결과', '시점'],
    tableRows: [
      ['앞뒤 공백 제거', '앞뒤 공백 없음', '먼저'],
      ['빈 줄 제거', '빈 행 없음', '개수 세기 전'],
      ['중복 줄 제거', '처음 나온 고유 행', '정렬 또는 SQL 감싸기 전'],
      ['A-Z 또는 숫자 정렬', '안정된 순서', '붙여넣기 전']
    ],
    howtoTitle: '중복 줄을 제거하고 목록을 로컬에서 정렬하기',
    howto: [
      '텍스트 정리 탭에 한 줄에 하나씩 붙여 넣고 실시간 카운터를 확인합니다',
      '앞뒤 공백, 빈 줄, 중복을 제거합니다',
      'A-Z, Z-A, 숫자, 길이로 정렬한 뒤 출력을 복사합니다'
    ],
    faq: [
      { q: '클리너가 목록을 업로드하나요', a: '아닙니다. 다듬기, 중복 제거, 정렬은 브라우저에서만 실행됩니다' },
      { q: '중복 제거가 첫 복사본을 남기나요', a: '남깁니다. 이후 반복은 버려지고, 정렬하기 전까지 처음 나온 순서가 유지됩니다' },
      { q: '한글 줄도 정렬할 수 있나요', a: '가능합니다. A-Z 정렬은 현재 언어 로캘을 써서 한글 순서를 읽기 쉽게 유지합니다' }
    ],
    related: ['text-dedupe-sql-in-list-guide-kr', 'regex-tester-patterns-guide-kr', 'csv-to-json-utf8-guide-kr']
  }
];
