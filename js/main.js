(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* nav, progress, active link */
  const nav = $('#nav'), bar = $('.progress');
  const darkSecs = $$('.hero, .dark, .scene, .epi, .dawn, footer');
  const links = $$('.nav ul a');
  const secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const rail = $('.rail'), railLinks = rail ? $$('a', rail) : [];
  const story = $('#story-scenes');
  let ticking = false;
  function onScroll() {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    const probe = 70;
    const overDark = darkSecs.some(s => { const r = s.getBoundingClientRect(); return r.top <= probe && r.bottom > probe; });
    const inHero = $('.hero').getBoundingClientRect().bottom > probe;
    nav.classList.toggle('solid', !overDark);
    nav.classList.toggle('dark', overDark && !inHero);
    let cur = null;
    secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.35) cur = s; });
    links.forEach(a => a.classList.toggle('on', cur && a.getAttribute('href') === '#' + cur.id));
    if (rail && story) { const r = story.getBoundingClientRect(); rail.classList.toggle('show', r.top < innerHeight * .5 && r.bottom > innerHeight * .5); }
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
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
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvs.forEach(el => io.observe(el));
  }
  requestAnimationFrame(() => $$('.hero .rv').forEach(el => el.classList.add('in')));
  setTimeout(() => $$('.hero .rv').forEach(el => el.classList.add('in')), 60);

  /* scenes */
  const scenes = $$('.scene');
  if ('IntersectionObserver' in window) {
    const so = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('inview'); railLinks.forEach(a => a.classList.toggle('on', a.dataset.r === e.target.id)); }
    }), { threshold: 0.45 });
    scenes.forEach(s => so.observe(s));
  } else scenes.forEach(s => s.classList.add('inview'));

  /* route map: list <-> pins */
  const stops = $$('.stops li'), pins = $$('.map .pin');
  const setStop = id => {
    stops.forEach(s => s.classList.toggle('on', s.dataset.id === id));
    pins.forEach(p => { const on = p.dataset.id === id; p.querySelector('circle.ring').setAttribute('r', on ? 22 : 0); });
  };
  stops.forEach(s => { s.addEventListener('mouseenter', () => setStop(s.dataset.id)); s.addEventListener('click', () => setStop(s.dataset.id)); });
  pins.forEach(p => p.addEventListener('click', () => setStop(p.dataset.id)));
  if (stops[0]) setStop(stops[0].dataset.id);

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

  /* countdown to 2027-05-02 (KST) */
  const dd = $('#dday');
  if (dd) {
    const target = new Date('2027-05-02T00:00:00+09:00').getTime();
    const days = Math.ceil((target - Date.now()) / 86400000);
    dd.firstChild.nodeValue = days > 0 ? days : (days === 0 ? 'D-Day' : '40');
    const lbl = $('#ddayLbl'); if (days <= 0 && lbl) lbl.textContent = '창립 40주년을 맞았습니다';
  }

  /* hero 17 dots stagger */
  $$('.seventeen .dots i').forEach((el, i) => { el.style.animationDelay = (0.9 + i * 0.07) + 's'; });


  /* quiz (3차) */
  const Q = [
    { q: '1987년 5월 2일, 첫 예배를 드린 곳은 어디일까요?', o: ['법동 첫 성전', '신대동 조립식 성전', '선교교육센터'], a: 1, e: '신대동 382-11번지의 조립식 성전입니다. 그날 교회 이름을 대전영락교회로 정했어요.' },
    { q: '첫 예배에 모인 사람은 모두 몇 명이었을까요?', o: ['다섯 명', '열일곱 명', '마흔 명'], a: 1, e: '교회 연혁은 열일곱 사람이라고 적고 있어요. 첫 화면의 점 열일곱 개가 그 사람들입니다.' },
    { q: '개척 2년 만인 1989년, 교회가 첫 선교사를 보낸 나라는?', o: ['필리핀', '몽골', '인도'], a: 0, e: '필리핀입니다. 그 뒤 인도(1993), 우즈베키스탄(1996), 몽골(2002)로 이어졌어요.' },
    { q: '2017년 창립 30주년에 동판에 이름을 새긴 사람들은?', o: ['건축헌금을 낸 사람들', '새벽기도회를 끝까지 완주한 사람들', '역대 장로들'], a: 1, e: '제49·50차 홍해작전 새벽기도회를 완주한 사람들의 이름을 동판에 새겼어요.' },
    { q: '2026년 교회가 붙든 표어 말씀은 무엇일까요?', o: ['구원받는 자를 더하게 하소서', '일어나 빛을 발하라', '너는 복이 될지라'], a: 0, e: '사도행전 2장 47절, “구원받는 자를 더하게 하소서”입니다.' }
  ];
  const qn = document.getElementById('qn'), qq = document.getElementById('qq'), qo = document.getElementById('qo'), qf = document.getElementById('qf'), qx = document.getElementById('qx');
  if (qq) {
    let i = 0, score = 0, done = false;
    const show = () => {
      const it = Q[i];
      qn.textContent = i + 1; qq.textContent = it.q; qf.textContent = ''; qx.hidden = true; qo.innerHTML = '';
      it.o.forEach((t, k) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = t;
        b.addEventListener('click', () => {
          const ok = k === it.a; if (ok) score++;
          [...qo.querySelectorAll('button')].forEach((x, j) => { x.disabled = true; if (j === it.a) x.classList.add('ok'); else if (j === k) x.classList.add('no'); });
          qf.textContent = (ok ? '맞았어요. ' : '아쉬워요. ') + it.e;
          qx.hidden = false; qx.textContent = i < Q.length - 1 ? '다음 문제' : '결과 보기';
        });
        qo.appendChild(b);
      });
    };
    qx.addEventListener('click', () => {
      if (done) { done = false; i = 0; score = 0; show(); return; }
      if (i < Q.length - 1) { i++; show(); return; }
      qn.textContent = '끝'; qq.textContent = `다섯 문제 중 ${score}문제를 맞혔어요.`;
      qo.innerHTML = ''; qf.textContent = score === 5 ? '마흔 해의 이야기를 잘 알고 있네요. 이제 이 이야기를 다음 사람에게 더해 주세요.' : '페이지를 다시 내려가 보면 답이 모두 있어요.';
      qx.textContent = '처음부터 다시'; done = true;
    });
    show();
  }
})();
