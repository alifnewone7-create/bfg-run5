# Timer chip switch flicker test (30s -> 1:00 must be instant, no fade). Run: ns={}; exec(open(this).read(), ns); await ns['run'](page, w, h, mobile)
exec(open('/app/tests/outside_click_desktop.py').read(), globals())

REC = """
(() => {
  window.__fr = []; window.__clickAt = null;
  const S = ['trade-duration-value','mobile-expiration-value','duration-sheet-value',
    'timer-chip-30','timer-chip-60','sheet-timer-chip-30','sheet-timer-chip-60',
    'duration-mode-timer','duration-mode-time','duration-sheet-blitz','duration-sheet-fixed'];
  const snap = (src) => {
    const o = {t: Math.round(performance.now()), src};
    for (const id of S) {
      const el = document.querySelector('[data-testid="' + id + '"]');
      if (!el) continue;
      const cs = getComputedStyle(el);
      o[id] = id.includes('value') ? el.textContent.trim() : (cs.backgroundColor + '|' + cs.transitionDuration + '|' + cs.transitionProperty + '|' + cs.opacity);
    }
    const last = window.__fr[window.__fr.length - 1];
    const k = JSON.stringify(Object.assign({}, o, {t: 0, src: 0}));
    if (!last || last.__k !== k) { o.__k = k; window.__fr.push(o); }
  };
  window.__snap = snap;
  document.addEventListener('pointerdown', () => { window.__clickAt = Math.round(performance.now()); snap('pointerdown'); }, true);
  document.addEventListener('click', () => { snap('click-capture'); }, true);
  const start = () => {
    new MutationObserver(() => snap('mo')).observe(document.documentElement, {subtree: true, childList: true, characterData: true, attributes: true});
    const loop = () => { snap('raf'); requestAnimationFrame(loop); }; loop();
  };
  if (document.documentElement) start(); else document.addEventListener('DOMContentLoaded', start);
})();
"""

async def frames(page):
    return await page.evaluate("() => { const c = window.__clickAt; return window.__fr.filter(f => f.t >= c).map(f => { const x = Object.assign({}, f); delete x.__k; return x; }); }")

async def run(page, w, h, mobile):
    await page.add_init_script(REC)
    await setup(page, w, h)
    p = 'sheet-' if mobile else ''
    val = 'mobile-expiration-value' if mobile else 'trade-duration-value'
    opener = '[data-testid=mobile-expiration-box]' if mobile else '[data-testid=duration-picker-button]'
    res = {}
    # ensure timer mode, set 30s
    await page.evaluate("() => { localStorage.setItem('bfg_dur_mode','timer'); localStorage.setItem('bfg_last_duration','30'); }")
    await page.reload(); await page.wait_for_timeout(3500)
    print("START value:", await page.text_content(f'[data-testid={val}]'))
    await page.click(opener); await page.wait_for_timeout(500)
    # active chip check
    st = await page.evaluate(f"""() => ['{p}timer-chip-30','{p}timer-chip-60'].map(id => {{ const e=document.querySelector('[data-testid="'+id+'"]'); const c=getComputedStyle(e); return [id,c.backgroundColor,c.transitionDuration,c.transitionProperty]; }})""")
    print("OPEN chips:", st)
    await page.click(f'[data-testid={p}timer-chip-60]')
    await page.wait_for_timeout(800)
    fr = await frames(page)
    res['pick60'] = fr
    print(f"PICK 60 frames ({len(fr)}):")
    for f in fr: print("  ", f)
    print("END value:", await page.text_content(f'[data-testid={val}]'), "ls:", await page.evaluate("() => localStorage.bfg_last_duration"))

    # Mode toggles
    await page.click(opener); await page.wait_for_timeout(500)
    tsel = 'duration-sheet-fixed' if mobile else 'duration-mode-time'
    bsel = 'duration-sheet-blitz' if mobile else 'duration-mode-timer'
    await page.click(f'[data-testid={tsel}]'); await page.wait_for_timeout(700)
    fr = await frames(page); res['toTime'] = fr
    print(f"TO TIME frames ({len(fr)}):")
    for f in fr[:8]: print("  ", {k: v for k, v in f.items() if k in ('t','src',val,'duration-sheet-value',tsel,bsel)})
    await page.click(f'[data-testid={bsel}]'); await page.wait_for_timeout(700)
    fr = await frames(page); res['toTimer'] = fr
    print(f"TO TIMER frames ({len(fr)}):")
    for f in fr[:8]: print("  ", {k: v for k, v in f.items() if k in ('t','src',val,'duration-sheet-value',tsel,bsel)})
    print("AFTER TOGGLE value:", await page.text_content(f'[data-testid={val}]'))
    # reload persistence
    if mobile:
        await page.click('[data-testid=duration-sheet-backdrop]')
    else:
        await page.keyboard.press('Escape')
    await page.wait_for_timeout(300)
    await page.reload(); await page.wait_for_timeout(3500)
    allv = await page.evaluate(f"() => [...new Set(window.__fr.map(f => f['{val}']).filter(Boolean))]")
    print("RELOAD distinct values:", allv, "final:", await page.text_content(f'[data-testid={val}]'))
    return res
