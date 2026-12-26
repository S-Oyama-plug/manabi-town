#!/usr/bin/env python3
"""まなびタウンの動作確認。教室モードの見本の町（ランク3）と、はじめての画面を開いて調べる。

  python3 tools/check.py              全部の画面を開き、エラーと横のはみ出しを調べる
  python3 tools/check.py room bank    名前を書いた画面だけ（名前は SCR。quiz-mine なども書ける）
  python3 tools/check.py --shot room  その画面の写真も tools/out/ に残す
  --pc  パソコンの幅（はじめはスマホの幅）

外へは何も送らない（Google の受け取り口への通信は止める）。児童の町のデータにもさわらない。"""
import sys,re,threading,functools,http.server,pathlib,time
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent;OUT=ROOT/'tools'/'out'
SCR={'town':"closeFull&&closePan()",'go':"openPan('go')",'build':"openPan('build')",'people':"openPan('people')",'set':"openPan('set')",'goal':"openPan('goal')",
 'info':"pan.b=bs('house')[0];pan.k='info';$('sheet').hidden=false;drawPan()",'me':"openMe()",'face':"S.mtk=Math.max(1,S.mtk||0);openFace()",'room':"openRoom()",'house':"openHouse(bs('house')[0])",
 'aqua':"openCol('aqua')",'mus':"openCol('mus')",'hana':"openHana()",'sets':"openSets()",'flor':"openFlor()",'bank':"openBank()",'teach':"openTeach()"}
def main():
    a=sys.argv[1:];shot='--shot' in a;pc='--pc' in a;want=[x for x in a if not x.startswith('--')]
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*_):pass
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(ROOT)));threading.Thread(target=srv.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{srv.server_port}/';bad=[];t0=time.time()
    with sync_playwright() as p:
        try:br=p.chromium.launch()
        except Exception:br=p.chromium.launch(executable_path='/usr/bin/google-chrome')
        c=br.new_context(viewport={'width':1100,'height':800} if pc else {'width':390,'height':780},has_touch=not pc,is_mobile=not pc,timezone_id='Asia/Tokyo',locale='ja-JP')
        c.route(re.compile(r'^https?://(?!127\.0\.0\.1)'),lambda r:r.abort())
        g=c.new_page();err=[];g.on('pageerror',lambda e:err.append(str(e)));g.on('response',lambda r:err.append(f'{r.status} {r.url}') if r.status>=400 and 'favicon' not in r.url else None)
        def look(n):
            g.wait_for_timeout(250);w=g.evaluate('document.documentElement.scrollWidth-innerWidth')
            if w>1:bad.append(f'{n}：横に{w}pxはみ出している')
            while err:bad.append(f'{n}：{err.pop(0)}')
            if shot:OUT.mkdir(exist_ok=True);g.screenshot(path=str(OUT/f'{n}.png'))
        g.goto(url);g.wait_for_function("typeof S!=='undefined'&&S");look('intro')
        g.evaluate('openClass()');g.wait_for_timeout(500);look('class')
        L=list(SCR)+['shop-'+k for k in g.evaluate("Object.keys(STOCK).length&&['tailor','furni','furniture','kagu'].filter(k=>B[k]&&bs(k).length)")]+['quiz-'+k for k in g.evaluate("Object.keys(PLACE).filter(k=>k!=='site')")]
        miss=[w for w in want if w not in L]
        if miss:sys.exit(f'その名前の画面はない：{" ".join(miss)}\n使える名前：{" ".join(L)}')
        for n in want or L:
            try:
                g.evaluate("closePan();closeModal();if(!$('full').hidden)closeFull()")
                if n.startswith('shop-'):g.evaluate(f"openShop('{n[5:]}')")
                elif n.startswith('quiz-'):
                    g.evaluate(f"startQuiz('{n[5:]}')");g.wait_for_timeout(600)
                    if not g.evaluate('!!(Z&&Z.q||Z&&Z.l)'):bad.append(f'{n}：問題が始まらない')
                else:g.evaluate('{'+SCR[n]+'}')
            except Exception as e:bad.append(f'{n}：{str(e).splitlines()[0]}')
            look(n)
            if n.startswith('quiz-'):g.evaluate("Z=null;$('full').hidden=true")
        br.close()
    srv.shutdown();print(f'{len(want or L)}画面を確認（{time.time()-t0:.0f}秒）')
    if bad:print('問題あり');[print(' -',b) for b in dict.fromkeys(bad)];sys.exit(1)
    print('問題なし')
main()
