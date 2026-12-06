import asyncio
from playwright.async_api import async_playwright
B='/home/claude/howmuchactually/assets/img/'
async def shot(pg, svg, w, h, out, bg='transparent'):
    await pg.set_viewport_size({'width':w,'height':h})
    import base64
    data=base64.b64encode(open(B+'brand/'+svg,'rb').read()).decode()
    await pg.set_content(f'<html><body style="margin:0;background:{bg}"><img src="data:image/svg+xml;base64,{data}" style="width:{w}px;height:{h}px;display:block"></body></html>')
    await pg.wait_for_timeout(100)
    await pg.screenshot(path=B+out, omit_background=(bg=='transparent'))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page()
    for s in (180,192,512): await shot(pg,'hma-app-icon.svg',s,s,f'brand/hma-icon-{s}.png')
    await shot(pg,'hma-stacked-light.svg',1094,410,'brand/hma-stacked-light.png')
    await shot(pg,'hma-horizontal-light.svg',1574,184,'brand/hma-horizontal-light.png')
    await shot(pg,'hma-horizontal-dark.svg',1574,184,'brand/hma-horizontal-dark.png')
    await b.close()
asyncio.run(main())
