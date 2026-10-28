const http = require('http');

http.get('http://127.0.0.1:9222/json', (res) => {
  let data = '';
  res.on('data', c => data += c);
  res.on('end', () => {
    try {
      const list = JSON.parse(data);
      const target = list.find(t => t.url.includes('/biology'));
      if (!target) {
        console.log('No /biology target found in CDP. Targets:', list);
        return;
      }
      const ws = new WebSocket(target.webSocketDebuggerUrl);
      ws.onopen = () => {
        ws.send(JSON.stringify({
          id: 1,
          method: 'Runtime.evaluate',
          params: {
            expression: `(() => {
              const f = document.querySelector('footer');
              const h = document.querySelector('header');
              const nav = document.querySelector('nav');
              const aside = document.querySelector('aside');
              const canvas = document.querySelector('canvas');
              return {
                windowInner: { w: window.innerWidth, h: window.innerHeight },
                footerRect: f ? f.getBoundingClientRect() : null,
                headerRect: h ? h.getBoundingClientRect() : null,
                navRect: nav ? nav.getBoundingClientRect() : null,
                asideRect: aside ? aside.getBoundingClientRect() : null,
                canvasRect: canvas ? canvas.getBoundingClientRect() : null
              };
            })()`,
            returnByValue: true
          }
        }));
      };
      ws.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        console.log('Result:', JSON.stringify(msg.result?.result?.value, null, 2));
        ws.close();
      };
    } catch (err) {
      console.error(err);
    }
  });
}).on('error', (e) => console.error("HTTP error:", e.message));
