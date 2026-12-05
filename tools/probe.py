import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1280,'height':720})
        logs=[]
        pg.on('pageerror', lambda e: logs.append(f'PAGEERROR: {e}'))
        pg.on('console', lambda m: logs.append(m.text) if m.type=='error' else None)
        import os; await pg.goto(os.environ.get('URL','http://localhost:8765/test.html')); await pg.wait_for_timeout(3000)
        for js in sys.argv[1:]:
            if js.startswith('WAIT'): await pg.wait_for_timeout(int(js[4:])); continue
            if js.startswith('SHOT'): await pg.screenshot(path='shots/'+js[4:]+'.png'); continue
            r = await pg.evaluate(js); print('>>', r)
        print('\n'.join(logs[:20])); await b.close()
asyncio.run(main())
