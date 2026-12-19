/* 대전영락교회 창립 40주년 · 전용 스크립트 (2026-12-18 3차 재설계) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 17 dots (cover, epilogue) */
  $$('.dots').forEach((d, n) => {
    for (let i = 0; i < 17; i++) { const el = document.createElement('i'); el.style.animationDelay = (n ? 0 : 0.9 + i * 0.08) + 's'; d.appendChild(el); }
  });

  /* nav state, progress, active chapter */
  const nav = $('#nav'), bar = $('.bar i');
  const darkSecs = $$('.c3, .media, .epi, footer, .band');
  const links = $$('.nav ol a');
  const secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  let ticking = false;
  function onScroll() {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    const probe = 34;
    const overDark = darkSecs.some(s => { const r = s.getBoundingClientRect(); return r.top <= probe && r.bottom > probe; });
    nav.classList.toggle('solid', !overDark && y > 20);
    nav.classList.toggle('dark', overDark);
    let cur = null;
    secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = s; });
    links.forEach(a => a.classList.toggle('on', !!cur && a.getAttribute('href') === '#' + cur.id));
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* mobile menu */
  const btn = $('.menu-btn'), sheet = $('#sheet');
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    sheet.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('a', sheet).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* reveal */
  const rvs = $$('.rv');
  if (reduce || !('IntersectionObserver' in window)) rvs.forEach(el => el.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    rvs.forEach(el => io.observe(el));
  }
  const showCover = () => $$('.cover .rv').forEach(el => el.classList.add('in'));
  requestAnimationFrame(showCover); setTimeout(showCover, 60);

  /* youtube click-to-play */
  $$('.yt').forEach(b => {
    const go = () => {
      if (b.classList.contains('on')) return;
      b.classList.add('on');
      const f = document.createElement('iframe');
      f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen'; f.allowFullscreen = true;
      f.title = b.getAttribute('aria-label') || '영상';
      f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0&playsinline=1`;
      b.innerHTML = ''; b.appendChild(f);
    };
    b.addEventListener('click', go);
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });

  /* countdown: 한국 시간 자정 기준 날짜 차이 */
  const dd = $('#dday');
  if (dd) {
    const kst = new Date(Date.now() + 9 * 3600e3);
    const today0 = Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate());
    const days = Math.round((Date.UTC(2027, 4, 2) - today0) / 864e5);
    const lbl = $('#ddayLbl');
    if (days > 0) dd.textContent = days;
    else if (days === 0) { dd.textContent = '오늘'; dd.nextElementSibling.textContent = ''; if (lbl) lbl.textContent = '첫 예배 만 40년이 되는 날'; }
    else dd.parentElement.textContent = '2027년 5월 2일, 첫 예배 만 40년을 맞았습니다.';
  }

  /* 다섯 날 짝 맞추기 */
  const EV = [
    ['신대동 조립식 성전에서 열일곱 사람이 첫 예배', '1987'],
    ['첫 선교사를 필리핀으로 파송', '1989'],
    ['법동에 첫 성전을 짓고 입당', '1990'],
    ['새 성전 기공예배', '1995'],
    ['새 성전 입당, 김등모 목사 위임', '1997']
  ];
  const mEv = $('#mEv'), mYr = $('#mYr'), mFb = $('#mFb'), mN = $('#mN');
  if (mEv) {
    let sel = null, got = 0;
    const order = [3, 0, 4, 1, 2];
    EV.forEach((e, i) => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.textContent = e[0]; b.dataset.i = i;
      b.addEventListener('click', () => { if (b.classList.contains('done')) return; sel = i; $$('button', mEv).forEach(x => x.classList.toggle('sel', x === b)); mFb.textContent = '이제 오른쪽에서 그 일이 있었던 해를 고르세요.'; });
      li.appendChild(b); mEv.appendChild(li);
    });
    order.forEach(i => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.textContent = EV[i][1]; b.dataset.i = i;
      b.addEventListener('click', () => {
        if (b.classList.contains('done')) return;
        if (sel === null) { mFb.textContent = '먼저 왼쪽에서 일을 하나 고르세요.'; return; }
        if (sel === i) {
          b.classList.add('done'); b.disabled = true;
          const eb = $(`button[data-i="${i}"]`, mEv); eb.classList.remove('sel'); eb.classList.add('done'); eb.disabled = true; eb.textContent = `${EV[i][1]} · ${EV[i][0]}`;
          got++; mN.textContent = got; sel = null;
          mFb.textContent = got === EV.length ? '다섯 쌍을 모두 맞혔어요. 조립식 성전에서 새 성전까지 열 해, 그 사이 교회는 바다 건너로 선교사도 보냈습니다.' : '맞았어요. 다음 일을 골라 보세요.';
        } else {
          b.classList.remove('no'); void b.offsetWidth; b.classList.add('no');
          mFb.textContent = '그해가 아니에요. 위의 장들을 다시 살펴보세요.';
        }
      });
      li.appendChild(b); mYr.appendChild(li);
    });
  }
})();
