# Duration (Timer/Time) persistence + no-first-paint-flash test. Run via browser_automation: exec(open(this).read(), ns); await ns['run'](page)
import re
exec(open('/app/tests/outside_click_desktop.py').read(), globals())

REC = """
(() => {
  window.__durRec = [];
  const sels = ['[data-testid=trade-duration-value]', '[data-testid=mobile-expiration-value]'];
  const last = {};
  const snap = () => {
    for (const s of sels) {
      const el = document.querySelector(s);
      if (!el) continue;
      const t = el.textContent.trim();
      if (last[s] !== t) { last[s] = t; window.__durRec.push(s.includes('mobile') ? 'M:' + t : 'D:' + t); }
    }
  };
  const start = () => {
    new MutationObserver(snap).observe(document.documentElement, {subtree: true, childList: true, characterData: true});
    const loop = () => { snap(); requestAnimationFrame(loop); }; loop();
  };
  if (document.documentElement) start(); else document.addEventListener('DOMContentLoaded', start);
})();
"""

async def rec(page):
    return await page.evaluate("() => window.__durRec")

async def run(page, w, h, mobile):
    out = {}
    val = '[data-testid=mobile-expiration-value]' if mobile else '[data-testid=trade-duration-value]'
    await page.add_init_script(REC)
    await setup(page, w, h)
    # fresh state: clear duration keys then reload
    await page.evaluate("() => { localStorage.removeItem('bfg_dur_mode'); localStorage.removeItem('bfg_last_duration'); localStorage.removeItem('bfg_time_offset'); }")
    await page.reload(); await page.wait_for_timeout(3000)
    r = await rec(page); out['fresh'] = r
    print("FRESH:", await page.text_content(val), r)

    async def open_picker():
        if mobile:
            await page.click('[data-testid=mobile-expiration-box]')
        else:
            await page.click('[data-testid=duration-picker-button]')
        await page.wait_for_timeout(400)
    p = 'sheet-' if mobile else ''
    tmode = '[data-testid=duration-sheet-blitz]' if mobile else '[data-testid=duration-mode-timer]'
    cmode = '[data-testid=duration-sheet-fixed]' if mobile else '[data-testid=duration-mode-time]'

    await open_picker()
    await page.click(f'[data-testid={p}timer-chip-300]'); await page.wait_for_timeout(500)
    print("AFTER PICK 05:00:", await page.text_content(val), await page.evaluate("() => [localStorage.bfg_dur_mode, localStorage.bfg_last_duration]"))
    await page.reload(); await page.wait_for_timeout(3000)
    r = await rec(page); out['reload_timer'] = r
    print("RELOAD TIMER:", await page.text_content(val), r)

    await open_picker()
    await page.click(cmode); await page.wait_for_timeout(400)
    await page.click(f'[data-testid={p}time-chip-2m]'); await page.wait_for_timeout(600)
    tv = await page.text_content(val)
    print("TIME MODE:", tv, await page.evaluate("() => [localStorage.bfg_dur_mode, localStorage.bfg_last_duration, localStorage.bfg_time_offset]"))
    await page.wait_for_timeout(1500)
    print("TIME MODE after 1.5s (last_duration must stay 300):", await page.evaluate("() => localStorage.bfg_last_duration"))
    await page.reload(); await page.wait_for_timeout(3000)
    r = await rec(page); out['reload_time'] = r
    print("RELOAD TIME:", await page.text_content(val), r)

    await open_picker()
    await page.click(tmode); await page.wait_for_timeout(600)
    print("BACK TO TIMER:", await page.text_content(val))
    if mobile:
        print("SHEET VALUE:", await page.text_content('[data-testid=duration-sheet-value]'))
        await page.click('[data-testid=duration-sheet-backdrop]'); await page.wait_for_timeout(300)
    else:
        await page.keyboard.press('Escape'); await page.wait_for_timeout(300)
    await page.reload(); await page.wait_for_timeout(3000)
    r = await rec(page); out['reload_back_timer'] = r
    print("RELOAD BACK TIMER:", await page.text_content(val), r)
    return out
