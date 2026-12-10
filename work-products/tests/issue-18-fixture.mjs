import http from 'node:http';
import { readFileSync } from 'node:fs';

const sources = {
  local: readFileSync(new URL('../../unipus_ai_auto_player.user.js', import.meta.url), 'utf8'),
  remote: readFileSync(new URL('../debug/remote-main.user.js', import.meta.url), 'utf8'),
};

const server = http.createServer((request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1');
  const source = url.searchParams.get('source') === 'local' ? 'local' : 'remote';
  response.setHeader('Cache-Control', 'no-store');
  if (url.pathname === '/script.js') {
    response.setHeader('Content-Type', 'text/javascript; charset=utf-8');
    response.end('document.getElementById("phase").textContent = document.readyState;\n' + sources[source]);
    return;
  }
  const timing = url.searchParams.get('timing') === 'early' ? 'early' : 'late';
  const copies = url.searchParams.get('copies') === '2' ? 2 : 1;
  const frame = url.searchParams.get('frame') === '1';
  const script = `/script.js?source=${source}`;
  const deferred = timing === 'early'
    ? Array.from({ length: copies }, () => `<script defer src="${script}"></script>`).join('')
    : '';
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.end(`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<title>Issue 18 入口隔离验证</title>${deferred}</head><body>
<h1>Issue 18 入口隔离验证</h1>
<p>仅测试入口；无课程、账号、学习记录或提交接口。</p>
<p>source=${source}; timing=${timing}; copies=${copies}; frame=${frame}</p>
<p>注入时 readyState：<span id="phase">pending</span></p>
<p id="result">等待入口初始化</p>
${frame ? '<iframe title="iframe 入口边界" src="/?source=remote&timing=late"></iframe>' : ''}
<script>
window.addEventListener('load', () => {
  ${timing === 'late' ? `for (let i = 0; i < ${copies}; i++) {
    const script = document.createElement('script');
    script.src = ${JSON.stringify(script)};
    document.body.appendChild(script);
  }` : ''}
  setTimeout(() => {
    const report = () => {
      const frame = document.querySelector('iframe');
      document.getElementById('result').textContent =
        'ball=' + document.querySelectorAll('#unipus-ball').length +
        '; panel=' + document.querySelectorAll('#unipus-panel').length +
        (frame ? '; iframeBall=' + frame.contentDocument.querySelectorAll('#unipus-ball').length : '');
    };
    report();
    setInterval(report, 100);
  }, 2600);
});
</script></body></html>`);
});

server.listen(0, '127.0.0.1', () => console.log(`fixture=http://127.0.0.1:${server.address().port}`));
