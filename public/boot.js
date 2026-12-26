(function () {
  var tabs = ['json', 'regex', 'text', 'codec', 'diff', 'jwt', 'cron'];
  var params = new URLSearchParams(window.location.search);
  var tab = params.get('tab');
  if (tabs.indexOf(tab) === -1) tab = 'json';
  document.documentElement.setAttribute('data-boot-tab', tab);

  var lang = params.get('lang');
  if (lang !== 'en' && lang !== 'ko') {
    try {
      lang = window.localStorage.getItem('devclean-lang');
    } catch (err) {
      lang = null;
    }
  }
  if (lang !== 'en' && lang !== 'ko') {
    lang = (navigator.language || '').toLowerCase().indexOf('ko') === 0 ? 'ko' : 'en';
  }
  document.documentElement.lang = lang;
  document.documentElement.setAttribute('data-boot-lang', lang);
})();
