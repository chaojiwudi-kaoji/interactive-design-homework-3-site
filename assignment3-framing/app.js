/* ============================================================
   新闻框架 · 传播学交互图解
   Vanilla JS, no dependencies. All data and models live here.
   ============================================================ */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const SVGNS = 'http://www.w3.org/2000/svg';

  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  /* ------------------------------------------------------------
     1. DATA — all facts are from a FICTIONAL teaching scenario.
     ------------------------------------------------------------ */
  const FRAMES = {
    free: {
      name: '自由取景', color: '#1F2328', short: '00',
      facts: [], rect: { x: 96, y: 146, w: 452, h: 308 },
      emotion: 42, support: 50, attention: 40,
      attribution: ['管理部门', '运营企业'],
      memory: '——',
      cause: '【归因】原因仍不清楚，取决于编辑把哪一条事实放在解释的起点。',
      moral: '【评判】暂时没有显式评价；一旦补上形容词，立场就会出现。',
      remedy: '【对策】报道尚未给出方向，读者只能自己补全答案。'
    },
    conflict: {
      name: '冲突框架', color: '#C4483B', short: '01',
      facts: ['sign', 'quarrel', 'bikes', 'rider'],
      rect: { x: 48, y: 150, w: 510, h: 320 },
      emotion: 82, support: 31, attention: 91,
      attribution: ['摊贩个人', '一线执法'],
      memory: '“又吵起来了”——问题被理解成一次对立事件。',
      headline: p => `单车堵街、摊贩不服，步行街争执再起`,
      cause: '【归因】报道把矛盾落在摊贩与执法者的现场对峙上，制度背景只作为一句注释。',
      moral: '【评判】“互不相让”“拒不配合”等词把双方放到了道德对立面。',
      remedy: '【对策】结尾援引管理方表态：加大巡查与处罚力度。'
    },
    human: {
      name: '人情味框架', color: '#C98B2E', short: '02',
      facts: ['elder', 'rider', 'merchant', 'bikes'],
      rect: { x: 224, y: 292, w: 500, h: 258 },
      emotion: 64, support: 57, attention: 74,
      attribution: ['具体的人', '生活环境'],
      memory: '“老人绕路的那二十分钟”——问题被理解成某个人的困境。',
      headline: p => `步行街的一个清晨：${p.angles.human}`,
      cause: '【归因】解释从个人遭遇出发：因为有人绕路、有人收摊，所以这件事值得被讲。',
      moral: '【评判】叙述同情具体的人，很少追问结构性原因。',
      remedy: '【对策】结尾停留在“希望有人看见他们的处境”。'
    },
    responsibility: {
      name: '责任归因框架', color: '#3A6EA5', short: '03',
      facts: ['policy', 'camera', 'sign', 'quarrel'],
      rect: { x: 64, y: 62, w: 560, h: 300 },
      emotion: 55, support: 62, attention: 78,
      attribution: ['制度设计', '运营企业'],
      memory: '“这是谁的责任”——问题被理解成一次问责。',
      headline: p => `谁该为步行街的拥堵负责？${p.angles.responsibility}`,
      cause: '【归因】报道追溯到方案制定、企业投放与执法记录，指向可追责的组织。',
      moral: '【评判】语气克制，但用“监管缺位”“投放失序”完成了一次制度性判断。',
      remedy: '【对策】建议明确企业投放配额与部门协同机制。'
    },
    economic: {
      name: '经济后果框架', color: '#4F7A5B', short: '04',
      facts: ['cost', 'data', 'merchant', 'policy'],
      rect: { x: 570, y: 60, w: 320, h: 400 },
      emotion: 35, support: 71, attention: 66,
      attribution: ['运营企业', '商户经营'],
      memory: '“客流涨了 18%，成本多出 8 万”——问题被理解成一笔账。',
      headline: p => `试点满月账本：${p.angles.economic}`,
      cause: '【归因】用预算表与客流数据解释变化，把事件放进成本—收益的框架。',
      moral: '【评判】几乎没有道德词汇，而是用“效率”“回报”代替好坏判断。',
      remedy: '【对策】建议优化投放数量与养护支出的分摊方式。'
    },
    morality: {
      name: '道德框架', color: '#7B5E9E', short: '05',
      facts: ['elder', 'bikes', 'sign', 'merchant'],
      rect: { x: 100, y: 170, w: 700, h: 300 },
      emotion: 69, support: 76, attention: 72,
      attribution: ['公众习惯', '个人选择'],
      memory: '“公共空间该给谁”——问题被理解成一次价值取舍。',
      headline: p => `当公共空间遇上个人便利：${p.angles.morality}`,
      cause: '【归因】报道把原因归结为“公德意识”与“公共空间优先”的价值冲突。',
      moral: '【评判】明确站在“还路于人”的一边，并用细节强化对错。',
      remedy: '【对策】呼吁市民自觉停放，并倡导共享而不是占用。'
    }
  };

  const FACTS = [
    { id: 'policy', n: 1, label: '试点方案已印发，含 12 项配套措施', x: 616, y: 105,
      angles: { conflict: '方案措辞强硬，要求限期整改', human: '方案首页印着“还路于民”四个字', responsibility: '方案由城管与交通部门联合发布', economic: '方案预计配套投入约 300 万元', morality: '方案开宗明义：公共空间优先' } },
    { id: 'camera', n: 2, label: '路口新装执法记录设备', x: 554, y: 178,
      angles: { conflict: '记录设备拍下争执全过程', human: '镜头外，路人只是默默绕开', responsibility: '执法记录成为追责的关键证据', economic: '设备与运维计入月度支出', morality: '被镜头看着的人，会更在意规则' } },
    { id: 'sign', n: 3, label: '新设“禁止占道停放”标识', x: 128, y: 190,
      angles: { conflict: '禁停牌刚立起，就有人不服', human: '牌子旁边，老人找不到落脚处', responsibility: '标识的设置权属属于交通部门', economic: '标识与划线列入改造预算', morality: '一块牌子划出了公与私的边界' } },
    { id: 'data', n: 4, label: '投诉量曲线：试点后先升后降', x: 854, y: 156,
      angles: { conflict: '投诉量一度冲高，显示矛盾集中', human: '每条投诉背后都是一个具体的人', responsibility: '投诉数据被用来检验部门绩效', economic: '投诉处置占用了额外人力成本', morality: '数字提醒我们：抱怨也是公共表达' } },
    { id: 'quarrel', n: 5, label: '城管与摊贩在现场争执', x: 460, y: 302,
      angles: { conflict: '双方互相指责，现场一度混乱', human: '争吵里，谁也没有提自己的难处', responsibility: '争执暴露了执法边界不清', economic: '冲突造成摊位停业半天', morality: '争执让“讲道理”变成“比音量”' } },
    { id: 'bikes', n: 6, label: '约二十辆共享单车停在人行道', x: 256, y: 378,
      angles: { conflict: '单车挤占通道，引发推搡', human: '一位下夜班的护士找不到停放点', responsibility: '企业投放量超出街区承载力', economic: '清运单车每辆平均成本约 12 元', morality: '方便自己的同时，是否占了别人的路' } },
    { id: 'elder', n: 7, label: '老人绕行半条街区', x: 334, y: 412,
      angles: { conflict: '绕行的老人被卷入争论', human: '老人每天多走二十分钟', responsibility: '无障碍通行的责任归属仍在讨论', economic: '绕行成本难以计入统计', morality: '对弱者的照顾，检验公共空间的质量' } },
    { id: 'rider', n: 8, label: '外卖员停下查看手机订单', x: 456, y: 426,
      angles: { conflict: '骑手被要求立即挪车', human: '骑手只想知道哪里能停三分钟', responsibility: '平台派单时间与停车规则相互挤压', economic: '一次绕行压缩了骑手的接单时间', morality: '规则与生计之间，需要一点余地' } },
    { id: 'merchant', n: 9, label: '沿街商户半关卷帘门', x: 736, y: 384,
      angles: { conflict: '商户抱怨客流受影响', human: '店主把卷帘门拉下一半，等着看结果', responsibility: '商户诉求尚未进入决策流程', economic: '试点首月商户客流回升约 18%', morality: '街道的活力来自每一个开门的人' } },
    { id: 'cost', n: 10, label: '清理与维护月均约 8 万元', x: 868, y: 342,
      angles: { conflict: '处罚收入能否覆盖成本引发争论', human: '8 万元背后是环卫工每天多走的路', responsibility: '费用分摊方案尚未公布', economic: '清理与维护月均支出约 8 万元', morality: '公共账单需要被公开讨论' } }
  ];
  const FACT_BY_ID = Object.fromEntries(FACTS.map(f => [f.id, f]));
  const ATTR_OPTIONS = ['摊贩个人', '一线执法', '管理部门', '运营企业', '制度设计', '公众习惯', '具体的人'];

  const state = {
    selected: new Set(FRAMES.conflict.facts),
    frameKey: 'conflict',
    emphasis: 55,
    activeFn: null,
    rect: { ...FRAMES.conflict.rect },
    missions: new Set()
  };

  const MISSION_NAMES = {
    frame: '拖动取景框，改写报道',
    preset: '切换一种新闻框架',
    function: '标注一个恩特曼功能',
    compare: '拖动两版报道中缝',
    quiz: '完成五题小测'
  };

  function completeMission(id) {
    if (state.missions.has(id)) return;
    state.missions.add(id);
    updateMissions();
    toast(`任务完成 ✓ ${MISSION_NAMES[id]}`);
  }

  function updateMissions() {
    const n = state.missions.size;
    $('#missionCount').textContent = `${n} / 5`;
    $('#missionRingText').textContent = `${n}/5`;
    $('#missionRing').style.background =
      `conic-gradient(var(--red) ${n * 72}deg, var(--paper-3) ${n * 72}deg)`;
    $$('#missionList li').forEach(li => li.classList.toggle('is-done', state.missions.has(li.dataset.mission)));
    $('#missionHud').classList.toggle('is-complete', n === 5);
    if (n === 5) toast('五项任务全部完成 · 你已经会拆解新闻框架了');
  }

  /* ------------------------------------------------------------
     2. MACHINE — an isometric "framing rig" built from small parts.
        Follows the Anatomy craft rules: real object, four tones,
        precise details, one lit accent, calm eased motion.
     ------------------------------------------------------------ */
  const K = 0.866;
  let machineAngle = 0;
  let machineTilt = 0.5;
  let machineZoom = 1;
  const proj = (x, y, z) => {
    const c = Math.cos(machineAngle), s = Math.sin(machineAngle);
    const xr = x * c - y * s;
    const yr = x * s + y * c;
    return [(xr - yr) * K, (xr + yr) * machineTilt - z];
  };
  const fp = p => p.map(v => v.toFixed(1)).join(',');
  const pathOf = pts => 'M' + pts.map(fp).join('L') + 'Z';

  function cuboid(x, y, z, w, d, h, tone = 'mid', extra = '') {
    const a = proj(x, y, z + h), b = proj(x + w, y, z + h);
    const c = proj(x + w, y + d, z + h), e = proj(x, y + d, z + h);
    const f = proj(x + w, y, z), g = proj(x + w, y + d, z), i = proj(x, y + d, z);
    return `<path class="iso-face t-${tone}" d="${pathOf([i, g, c, e])}"/>` +
           `<path class="iso-face t-${tone === 'mid' ? 'lo' : tone}" d="${pathOf([f, g, c, b])}"/>` +
           `<path class="iso-top t-${tone}" d="${pathOf([a, b, c, e])}" ${extra}/>`;
  }
  function isoLine(pts, cls = 'iso-line') {
    return `<path class="${cls}" d="M${pts.map(p => fp(proj(p[0], p[1], p[2]))).join('L')}"/>`;
  }
  function isoDot(x, y, z, r, cls = 'iso-dot') {
    const p = proj(x, y, z);
    return `<circle class="${cls}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}"/>`;
  }

  let machineDialCenter = { x: 0, y: 0 };

  const MACHINE_PARTS = {
    frame: ['取景框 / VIEWFINDER', '四个边框围住的部分才会进入报道。拖动实验区里的取景框，就是在做「选择」；框外的世界依然存在，只是这次没有被讲。'],
    lens: ['凸透镜 / PROMINENCE LENS', '把框内的一项放大到标题里，对应恩特曼说的「凸显」。被放大的事实，会抢先占据读者的第一印象。'],
    dial: ['认知偏移表 / READOUT', '指针随当前框架转动。读数只是本页的教学模型：用来观察趋势，不代表任何真实调查或实证结果。'],
    select: ['选择旋钮 / SELECT', '每转一格，就有一条事实进入或离开报道。真实编辑部里，这个动作叫选题与取舍。'],
    emphasis: ['凸显旋钮 / PROMINENCE', '控制被选事实在版面里的分量：是放在导语第一句，还是缩在最后一段的括号里。'],
    ruler: ['刻度尺 / 10 FACTS', '每一小格代表一条可用事实，共 10 条。刻度提醒我们：事实的数量不等于报道的篇幅。'],
    plate: ['铭牌 / NAME PLATE', 'FRAMING RIG 01 · 新闻取景仪。它是一台被设计出来的教学机器，用来让抽象机制变成可操作的动作。'],
    carriage: ['滑动托架 / CARRIAGE', '取景框安装在托架上。托架左右滑动，报道随之改写——同一件事，换一个位置就换一个故事。'],
    cable: ['信号线 / TO PRESS', '选择结果沿着线缆送到排版滚筒，生成右侧的“报道”。每一步都可以回溯到画面里被框住的事实。']
  };

  function buildMachine() {
    const stage = $('#machineStage');
    const old = stage.querySelector('svg');
    if (old) old.remove();
    const parts = [];
    const add = (name, inner) => parts.push(`<g class="iso-part" data-part="${name}" tabindex="0" role="button" aria-label="${MACHINE_PARTS[name][0]}">${inner}</g>`);

    // halo + feet + base
    const hp = proj(0, 0, -20);
    parts.push(`<ellipse class="iso-halo" cx="${hp[0].toFixed(1)}" cy="${hp[1].toFixed(1)}" rx="150" ry="52"/>`);
    for (const [x, y] of [[-108, -58], [94, -58], [-108, 44], [94, 44]]) {
      parts.push(cuboid(x, y, -22, 14, 14, 8, 'lo'));
      parts.push(isoDot(x + 7, y + 7, -14, 1.6, 'iso-screw'));
    }
    parts.push(cuboid(-120, -70, -14, 240, 140, 10, 'mid'));
    parts.push(isoLine([[-112, -62, -4], [112, -62, -4], [112, 62, -4], [-112, 62, -4], [-112, -62, -4]], 'iso-groove'));

    // ruler strip with ticks (ticks hang from the strip's front edge)
    parts.push(cuboid(-104, 48, -4, 208, 9, 3, 'lo'));
    const ticks = [];
    for (let i = 0; i <= 20; i++) {
      const x = -100 + i * 10;
      ticks.push(isoLine([[x, 48.6, -1], [x, 48.6 + (i % 5 === 0 ? 5.4 : 3), -1]], i % 5 === 0 ? 'iso-tick-major' : 'iso-tick'));
    }
    add('ruler', ticks.join(''));

    // name plate with three printed rule lines
    const plate = cuboid(-106, -60, -4, 58, 20, 3, 'lo') +
      isoLine([[-100, -55, -1], [-68, -55, -1]], 'iso-engrave') +
      isoLine([[-100, -49, -1], [-74, -49, -1]], 'iso-engrave') +
      isoLine([[-100, -43, -1], [-80, -43, -1]], 'iso-engrave') +
      isoDot(-103, -57, -0.6, 1.2, 'iso-screw') + isoDot(-52, -57, -0.6, 1.2, 'iso-screw');
    add('plate', plate);

    // rails + end stops
    parts.push(cuboid(-88, -30, -4, 176, 6, 4, 'lo'));
    parts.push(cuboid(-88, 26, -4, 176, 6, 4, 'lo'));
    parts.push(cuboid(-92, -34, -4, 6, 64, 7, 'mid') + isoDot(-89, -31, 3, 1.2, 'iso-screw'));
    parts.push(cuboid(86, -34, -4, 6, 64, 7, 'mid') + isoDot(89, -31, 3, 1.2, 'iso-screw'));

    // carriage with bushings and rivets
    let carriage = cuboid(-38, -28, 1, 76, 56, 7, 'mid');
    for (const [x, y] of [[-32, -22], [30, -22], [-32, 20], [30, 20]]) {
      carriage += cuboid(x, y, 8, 9, 9, 5, 'lo') + isoDot(x + 4.5, y + 4.5, 13, 1.1, 'iso-screw');
    }
    for (let i = 0; i < 8; i++) carriage += isoDot(-30 + i * 8.5, 24, 8, 0.7, 'iso-rivet');
    carriage += cuboid(38, -8, 3, 10, 16, 5, 'lo');
    add('carriage', carriage);

    // upright posts + frame bars (the subject, lit)
    parts.push(cuboid(-30, -22, 13, 7, 7, 40, 'mid'));
    parts.push(cuboid(23, 15, 13, 7, 7, 40, 'mid'));
    const zf = 53;
    let frame = '';
    frame += cuboid(-34, -24, zf, 72, 6, 5, 'hi');
    frame += cuboid(-34, 20, zf, 72, 6, 5, 'hi');
    frame += cuboid(-34, -24, zf, 6, 50, 5, 'hi');
    frame += cuboid(32, -24, zf, 6, 50, 5, 'hi');
    frame += isoLine([[-27, -16, zf + 5.4], [25, -16, zf + 5.4], [25, 15, zf + 5.4], [-27, 15, zf + 5.4], [-27, -16, zf + 5.4]], 'iso-frame-inner');
    add('frame', frame);

    // lens: barrel + rim + glass
    let lens = cuboid(-12, -6, 13, 26, 26, 8, 'lo');
    lens += cuboid(-8, -2, 21, 18, 18, 24, 'mid');
    const lp = proj(1, 7, 45);
    lens += `<ellipse class="iso-lens-rim" cx="${lp[0].toFixed(1)}" cy="${lp[1].toFixed(1)}" rx="17" ry="9"/>`;
    lens += `<ellipse class="iso-lens-glass" cx="${lp[0].toFixed(1)}" cy="${lp[1].toFixed(1)}" rx="12" ry="6"/>`;
    add('lens', lens);

    // dial gauge with radial ticks and needle
    let dial = cuboid(64, -30, -4, 8, 8, 34, 'mid');
    const dp = proj(74, -22, 32);
    machineDialCenter = { x: dp[0], y: dp[1] };
    dial += `<circle class="iso-dial-body" cx="${dp[0].toFixed(1)}" cy="${dp[1].toFixed(1)}" r="30"/>`;
    dial += `<circle class="iso-dial-face" cx="${dp[0].toFixed(1)}" cy="${dp[1].toFixed(1)}" r="24"/>`;
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * (0.78 + i * 0.144);
      const r0 = i % 5 === 0 ? 17 : 19;
      dial += `<line class="${i % 5 === 0 ? 'iso-tick-major' : 'iso-tick'}" x1="${(dp[0] + Math.cos(a) * r0).toFixed(1)}" y1="${(dp[1] + Math.sin(a) * r0).toFixed(1)}" x2="${(dp[0] + Math.cos(a) * 22).toFixed(1)}" y2="${(dp[1] + Math.sin(a) * 22).toFixed(1)}"/>`;
    }
    dial += `<circle class="iso-dial-hub" cx="${dp[0].toFixed(1)}" cy="${dp[1].toFixed(1)}" r="3"/>`;
    dial += `<g id="machineNeedle" transform="rotate(-52 ${dp[0].toFixed(1)} ${dp[1].toFixed(1)})"><line class="iso-needle" x1="${(dp[0] - 5).toFixed(1)}" y1="${dp[1].toFixed(1)}" x2="${(dp[0] + 21).toFixed(1)}" y2="${dp[1].toFixed(1)}"/></g>`;
    add('dial', dial);

    // two knurled knobs
    function knob(cx, cy, name) {
      const p = proj(cx, cy, 4);
      let s = `<circle class="iso-knob" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="13"/>`;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        s += `<line class="iso-knurl" x1="${(p[0] + Math.cos(a) * 11).toFixed(1)}" y1="${(p[1] + Math.sin(a) * 11).toFixed(1)}" x2="${(p[0] + Math.cos(a) * 15).toFixed(1)}" y2="${(p[1] + Math.sin(a) * 15).toFixed(1)}"/>`;
      }
      const a0 = -1.1;
      s += `<line class="iso-pointer" x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${(p[0] + Math.cos(a0) * 10).toFixed(1)}" y2="${(p[1] + Math.sin(a0) * 10).toFixed(1)}"/>`;
      return `<g class="iso-part" data-part="${name}" tabindex="0" role="button" aria-label="${MACHINE_PARTS[name][0]}">${s}</g>`;
    }
    parts.push(knob(-74, -44, 'select'));
    parts.push(knob(-42, -44, 'emphasis'));

    // coil spring around a guide rod
    let spring = isoLine([[54, -14, 0], [54, -14, 32]], 'iso-rod');
    const coil = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28, z = 3 + t * 26;
      coil.push(proj(54 + Math.cos(t * Math.PI * 10) * 5, -14 + Math.sin(t * Math.PI * 10) * 5, z));
    }
    spring += `<path class="iso-coil" d="M${coil.map(fp).join('L')}"/>`;
    parts.push(spring);

    // cable from control box to lens, ending on terminals
    const cable = [[-62, -38, 5], [-62, -2, 5], [-30, -2, 14], [-14, -2, 14], [-2, -2, 30]];
    parts.push(`<g class="iso-part" data-part="cable" tabindex="0" role="button" aria-label="${MACHINE_PARTS.cable[0]}">` +
      `<path class="iso-cable" d="M${cable.map(p => fp(proj(...p))).join('L')}"/>` +
      isoDot(-62, -38, 5, 2, 'iso-terminal') + isoDot(-2, -2, 30, 2, 'iso-terminal') + `</g>`);

    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', '0 0 640 380');
    svg.setAttribute('aria-hidden', 'false');
    svg.innerHTML = `<g transform="translate(318 196) scale(1.26)">${parts.join('')}</g>`;
    svg.style.transformOrigin = '50% 50%';
    svg.style.transform = `scale(${machineZoom})`;
    svg.style.transition = 'transform .18s ease-out';
    stage.appendChild(svg);

    // interactions
    const callout = $('#partCallout');
    const showPart = name => {
      if (!MACHINE_PARTS[name]) return;
      $('#calloutTitle').textContent = MACHINE_PARTS[name][0];
      $('#calloutText').textContent = MACHINE_PARTS[name][1];
      callout.hidden = false;
    };
    $$('.iso-part', svg).forEach(g => {
      g.addEventListener('click', () => showPart(g.dataset.part));
      g.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showPart(g.dataset.part); }
      });
    });
    $('#calloutClose').addEventListener('click', () => { callout.hidden = true; });
  }

  function setMachineReadout() {
    const f = FRAMES[state.frameKey];
    $('#machineReadout').textContent = `FRAME · ${f.short} ${f.name}`;
    const needle = $('#machineNeedle');
    if (!needle) return;
    const idx = Object.keys(FRAMES).indexOf(state.frameKey);
    const angle = -52 + idx * 26;
    needle.setAttribute('transform', `rotate(${angle} ${machineDialCenter.x.toFixed(1)} ${machineDialCenter.y.toFixed(1)})`);
    $('#viewfinder').style.stroke = f.color;
    $$('.vf-corner').forEach(el => el.style.stroke = f.color);
    $('.vf-label').style.fill = f.color;
  }

  function syncMachineViewButtons() {
    $$('#machineControls button[data-angle]').forEach(btn => {
      const a = Number(btn.dataset.angle);
      btn.classList.toggle('is-active', Math.abs(a - machineAngle) < 0.12);
    });
  }

  function initMachineInteraction() {
    const stage = $('#machineStage');
    let dragging = false, sx = 0, sy = 0, a0 = 0, t0 = 0.5;

    stage.addEventListener('pointerdown', e => {
      dragging = true;
      sx = e.clientX; sy = e.clientY;
      a0 = machineAngle; t0 = machineTilt;
      stage.setPointerCapture?.(e.pointerId);
    });
    stage.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) < 2) return;
      machineAngle = clamp(a0 + dx * 0.004, -0.55, 0.55);
      machineTilt = clamp(t0 - dy * 0.0018, 0.36, 0.72);
      buildMachine();
      setMachineReadout();
      syncMachineViewButtons();
    });
    stage.addEventListener('pointerup', () => { dragging = false; });
    stage.addEventListener('pointercancel', () => { dragging = false; });
    stage.addEventListener('wheel', e => {
      const atLimit = (machineZoom >= 1.18 && e.deltaY < 0) || (machineZoom <= 0.82 && e.deltaY > 0);
      if (atLimit) return; // let the page scroll once zoom hits its ends
      e.preventDefault();
      machineZoom = clamp(machineZoom - e.deltaY * 0.0009, 0.82, 1.18);
      buildMachine();
      setMachineReadout();
    }, { passive: false });
    stage.setAttribute('tabindex', '0');
    stage.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') machineAngle = clamp(machineAngle - 0.08, -0.55, 0.55);
      else if (e.key === 'ArrowRight') machineAngle = clamp(machineAngle + 0.08, -0.55, 0.55);
      else if (e.key === 'ArrowUp') machineTilt = clamp(machineTilt + 0.03, 0.36, 0.72);
      else if (e.key === 'ArrowDown') machineTilt = clamp(machineTilt - 0.03, 0.36, 0.72);
      else return;
      e.preventDefault();
      buildMachine();
      setMachineReadout();
      syncMachineViewButtons();
    });

    $$('#machineControls button').forEach(btn => btn.addEventListener('click', () => {
      if (btn.dataset.reset) {
        machineAngle = 0; machineTilt = 0.5; machineZoom = 1;
      } else {
        machineAngle = Number(btn.dataset.angle);
        machineTilt = 0.5;
      }
      buildMachine();
      setMachineReadout();
      syncMachineViewButtons();
    }));
  }

  /* ------------------------------------------------------------
     3. FACT LIST + PRESETS
     ------------------------------------------------------------ */
  function buildFactList() {
    $('#factList').innerHTML = FACTS.map(f =>
      `<button class="fact-item" data-id="${f.id}" aria-pressed="false">` +
      `<span class="fact-num-badge">${f.n}</span><span>${f.label}</span><span class="tick">✓</span></button>`
    ).join('');
    $$('.fact-item').forEach(btn => btn.addEventListener('click', () => toggleFact(btn.dataset.id)));
  }

  function buildPresets() {
    $('#presetList').innerHTML = Object.entries(FRAMES).filter(([k]) => k !== 'free').map(([k, f]) =>
      `<button class="preset-btn" data-key="${k}" style="--pc:${f.color}">` +
      `<span class="preset-dot"></span><span>${f.name}</span><small>${f.facts.length} 条</small></button>`
    ).join('');
    $$('.preset-btn').forEach(btn => btn.addEventListener('click', () => applyPreset(btn.dataset.key)));
  }

  let tourTimer = null;
  function stopTour() {
    if (!tourTimer) return;
    clearInterval(tourTimer);
    tourTimer = null;
    const btn = $('#autoTour');
    btn.textContent = '▶ 自动演示';
    btn.classList.remove('auto-active');
  }
  function toggleTour() {
    if (tourTimer) { stopTour(); return; }
    const keys = ['conflict', 'human', 'responsibility', 'economic', 'morality'];
    let i = Math.max(0, keys.indexOf(state.frameKey));
    const btn = $('#autoTour');
    btn.textContent = '■ 停止演示';
    btn.classList.add('auto-active');
    const step = () => {
      i = (i + 1) % keys.length;
      applyPreset(keys[i], true);
    };
    step();
    tourTimer = setInterval(step, 1900);
  }

  function applyPreset(key, quiet = false) {
    const f = FRAMES[key];
    if (!f) return;
    if (!quiet) stopTour();
    state.frameKey = key;
    state.selected = new Set(f.facts);
    state.rect = { ...f.rect };
    syncRect();
    render();
    setMachineReadout();
    if (!quiet) toast(`已切换到「${f.name}」：${f.facts.length} 条事实进入报道`);
    completeMission('preset');
  }

  function toggleFact(id) {
    stopTour();
    if (state.selected.has(id)) state.selected.delete(id);
    else {
      state.selected.add(id);
      expandRectTo(id);
      if (state.frameKey !== 'free' && !FRAMES[state.frameKey].facts.includes(id)) state.frameKey = 'free';
    }
    render();
    setMachineReadout();
  }

  function expandRectTo(id) {
    const f = FACT_BY_ID[id];
    if (!f) return;
    const r = state.rect;
    if (f.x < r.x || f.x > r.x + r.w || f.y < r.y || f.y > r.y + r.h) {
      const nx = clamp(Math.min(f.x - 40, r.x), 0, 900 - r.w);
      const ny = clamp(Math.min(f.y - 40, r.y), 0, 560 - r.h);
      r.x = nx; r.y = ny;
      syncRect();
    }
  }

  /* ------------------------------------------------------------
     4. VIEWFINDER — drag / resize / hit testing
     ------------------------------------------------------------ */
  const scene = $('#scene');
  const vf = $('#viewfinder');
  const svgPoint = evt => {
    const pt = scene.createSVGPoint();
    pt.x = evt.clientX; pt.y = evt.clientY;
    return pt.matrixTransform(scene.getScreenCTM().inverse());
  };

  function syncRect() {
    const r = state.rect;
    for (const el of [vf, $('#vfHole'), $('.vf-move')]) {
      el.setAttribute('x', r.x); el.setAttribute('y', r.y - 20);
      el.setAttribute('width', r.w); el.setAttribute('height', r.h + (el.classList.contains('vf-move') ? 34 : 20));
    }
    $('#vfHole').setAttribute('x', r.x); $('#vfHole').setAttribute('y', r.y);
    $('#vfHole').setAttribute('width', r.w); $('#vfHole').setAttribute('height', r.h);
    vf.setAttribute('x', r.x); vf.setAttribute('y', r.y);
    vf.setAttribute('width', r.w); vf.setAttribute('height', r.h);
    const resize = $('.vf-resize');
    resize.setAttribute('cx', r.x + r.w); resize.setAttribute('cy', r.y + r.h);
    const corner = $('.vf-corner');
    if (corner) {
      corner.setAttribute('d',
        `M${r.x} ${r.y + 22}V${r.y}H${r.x + 22} ` +
        `M${r.x + r.w - 22} ${r.y}H${r.x + r.w}V${r.y + 22} ` +
        `M${r.x} ${r.y + r.h - 22}V${r.y + r.h}H${r.x + 22} ` +
        `M${r.x + r.w - 22} ${r.y + r.h}H${r.x + r.w}V${r.y + r.h - 22}`);
    }
    const label = $('.vf-label');
    label.setAttribute('x', r.x + 4); label.setAttribute('y', Math.max(14, r.y - 8));
  }

  function initViewfinder() {
    let drag = null, start = null, moved = false;
    const begin = (e, type) => {
      drag = type; moved = false;
      start = { p: svgPoint(e), rect: { ...state.rect } };
      e.currentTarget.setPointerCapture?.(e.pointerId);
      e.preventDefault();
    };
    $$('.vf-handle, #viewfinder').forEach(el => {
      el.addEventListener('pointerdown', e => {
        const type = el.dataset.h || (e.target === vf ? 'move' : 'move');
        begin(e, type);
      });
    });
    window.addEventListener('pointermove', e => {
      if (!drag) return;
      const p = svgPoint(e);
      const dx = p.x - start.p.x, dy = p.y - start.p.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      const r = state.rect, s = start.rect;
      if (drag === 'move') {
        r.x = clamp(s.x + dx, 0, 900 - s.w);
        r.y = clamp(s.y + dy, 0, 560 - s.h);
      } else {
        r.w = clamp(s.w + dx, 150, 900 - s.x);
        r.h = clamp(s.h + dy, 110, 560 - s.y);
      }
      syncRect();
      liveSelectionFromRect();
    });
    window.addEventListener('pointerup', () => {
      if (!drag) return;
      drag = null;
      if (moved) {
        stopTour();
        state.frameKey = 'free';
        render();
        setMachineReadout();
        completeMission('frame');
      }
    });

    // facts in scene
    $$('.fact', scene).forEach(g => {
      const id = g.dataset.id;
      g.addEventListener('click', e => { e.stopPropagation(); toggleFact(id); });
      g.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleFact(id); }
      });
      g.addEventListener('pointerenter', e => {
        const wrap = $('#sceneWrap').getBoundingClientRect();
        const pt = svgPoint(e);
        const scaleX = wrap.width / 900, scaleY = wrap.height / 560;
        const tip = $('#sceneTip');
        tip.textContent = FACT_BY_ID[id].label;
        tip.style.left = (pt.x * scaleX) + 'px';
        tip.style.top = (pt.y * scaleY) + 'px';
        tip.hidden = false;
      });
      g.addEventListener('pointerleave', () => { $('#sceneTip').hidden = true; });
    });
  }

  function liveSelectionFromRect() {
    const r = state.rect;
    state.selected = new Set(FACTS.filter(f => f.x >= r.x && f.x <= r.x + r.w && f.y >= r.y && f.y <= r.y + r.h).map(f => f.id));
    render();
  }

  /* ------------------------------------------------------------
     5. ARTICLE + METERS + FUNCTION MARKUP
     ------------------------------------------------------------ */
  function buildArticle() {
    const f = FRAMES[state.frameKey];
    const order = state.frameKey === 'free' ? FACTS.map(x => x.id) : f.facts;
    const chosen = order.filter(id => state.selected.has(id)).map(id => FACT_BY_ID[id]);
    const key = state.frameKey === 'free' ? 'responsibility' : state.frameKey;
    const primary = chosen[0];
    const secondary = chosen[1];

    let headline = '拖动取景框，开始构造报道';
    let lead = '被框进来的事实会成为标题和导语；留在外面的事实不会出现在报道里。';
    if (primary) {
      headline = f.headline ? f.headline(primary) :
        `无车步行街试点满月：${primary.angles[key]}`;
      lead = `记者在现场看到，${primary.angles[key]}。` +
        (secondary ? `与此同时，${secondary.angles[key]}。` : '其余细节因版面原因未展开。');
    }
    const extras = chosen.slice(2, 4).map(x => x.angles[key]);
    const body = [
      { fn: 'define', text: `【问题】${primary ? primary.angles[key] : '尚无事实被框选'}，让这条街的通行秩序成为讨论焦点。` },
      { fn: 'cause', text: f.cause },
      { fn: 'moral', text: f.moral },
      { fn: 'remedy', text: f.remedy }
    ];
    if (extras.length) body.push({ fn: '', text: `报道还提到：${extras.join('；')}。` });

    $('#paperTag').textContent = f.name;
    $('#paperHeadline').textContent = headline;
    $('#paperLead').textContent = lead;
    $('#paperBody').innerHTML = body.map(b =>
      `<p data-fn="${b.fn}" ${b.fn ? `style="--fn:${FRAMES[state.frameKey].color}"` : ''}>${b.text}</p>`
    ).join('');
    $('#paperStamp').textContent = `${String(state.selected.size).padStart(2, '0')} / 10`;
    $('#frameBadge').textContent = f.name;
    $('#factCounter').textContent = `${state.selected.size} / 10`;
    $('#inFrameCount').textContent = `镜头内 ${state.selected.size} 条事实`;
    $('#memoryLine').textContent = chosen.length ? f.memory : '——';

    // meters — teaching model, deterministic from frame + emphasis + selection
    const n = state.selected.size;
    const e = (state.emphasis - 55) * 0.16;
    const values = {
      emotion: clamp(f.emotion + e + n * 1.3, 0, 100),
      support: clamp(f.support - e * 0.7 + n * 0.8, 0, 100),
      attention: clamp(f.attention + n * 1.8, 0, 100)
    };
    Object.entries(values).forEach(([k, v]) => {
      const bar = $(`[data-meter="${k}"]`);
      const num = $(`[data-value="${k}"]`);
      bar.style.width = v.toFixed(0) + '%';
      num.textContent = Math.round(v);
    });
    $('#attrPills').innerHTML = ATTR_OPTIONS.map(a =>
      `<span class="attr-pill ${f.attribution.includes(a) ? 'is-on' : ''}">${a}</span>`
    ).join('');

    // keep function highlight in sync
    if (state.activeFn) markFunction(state.activeFn);
  }

  function render() {
    // scene facts
    $$('.fact', scene).forEach(g => g.classList.toggle('is-in', state.selected.has(g.dataset.id)));
    $$('.fact', scene).forEach(g => g.classList.toggle('is-out', !state.selected.has(g.dataset.id)));
    // fact list
    $$('.fact-item').forEach(btn => {
      const on = state.selected.has(btn.dataset.id);
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    // presets
    $$('.preset-btn').forEach(btn => btn.classList.toggle('is-active', btn.dataset.key === state.frameKey));
    document.documentElement.style.setProperty('--frame-color', FRAMES[state.frameKey].color);
    $('#viewfinder').style.stroke = FRAMES[state.frameKey].color;
    $$('.vf-corner').forEach(el => el.style.stroke = FRAMES[state.frameKey].color);
    $('.vf-label').style.fill = FRAMES[state.frameKey].color;
    buildArticle();
  }

  /* ------------------------------------------------------------
     6. FOUR FUNCTIONS
     ------------------------------------------------------------ */
  const FN_DETAIL = {
    define: ['定义问题', '框架先要回答“这是什么事”。同一个现场，可以被说成通行纠纷、公共空间争议，也可以被说成一次管理试点。', 'define'],
    cause: ['诊断原因', '接着要回答“为什么会这样”。原因可以落在个人、企业、部门，也可以落在制度设计——选哪一个，读者就往哪里看。', 'cause'],
    moral: ['道德评判', '文本会用形容词、引语和画面给因果主体贴上标签：谁值得同情，谁该被责备。这一步常常最不容易被察觉。', 'moral'],
    remedy: ['提出对策', '最后给出“该怎么办”。对策把前面的定义和归因变成行动方向：处罚、优化、呼吁，指向的世界完全不同。', 'remedy']
  };
  function markFunction(fn) {
    $$('#paperBody p').forEach(p => p.classList.toggle('is-marked', p.dataset.fn === fn));
  }
  function initFunctions() {
    $$('.function-card').forEach(btn => btn.addEventListener('click', () => {
      const fn = btn.dataset.fn;
      state.activeFn = state.activeFn === fn ? null : fn;
      $$('.function-card').forEach(b => b.classList.toggle('is-active', b.dataset.fn === state.activeFn));
      if (!state.activeFn) {
        $('#detailTitle').textContent = '选择一个功能';
        $('#detailText').textContent = '点上面的卡片，看看它在当前报道里对应哪一句话。';
        $('#detailExample').textContent = '再点一次可以取消标注。';
        markFunction(null);
        return;
      }
      const [title, text, key] = FN_DETAIL[fn];
      $('#detailTitle').textContent = title;
      $('#detailText').textContent = text;
      const sentence = $(`#paperBody p[data-fn="${key}"]`);
      $('#detailExample').textContent = sentence ? sentence.textContent : '当前报道尚未生成，先去取景实验里选几条事实。';
      markFunction(fn);
      completeMission('function');
      $('#functions').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }));
    $('#goLabBtn').addEventListener('click', () => {
      $('#lab').scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* ------------------------------------------------------------
     7. GALLERY + COMPARE + QUIZ
     ------------------------------------------------------------ */
  function initGallery() {
    const items = [
      ['conflict', '冲突框架', '强调个人、群体或机构之间的对立；谁指责谁，是报道的主线。', 'CONFLICT'],
      ['human', '人情味框架', '给事件加上人的面孔与情感角度，把宏大议题变成一个人的遭遇。', 'HUMAN INTEREST'],
      ['responsibility', '责任归因', '把事件的起因或解决责任，归于政府、企业或个人。', 'ATTRIBUTION OF RESPONSIBILITY'],
      ['economic', '经济后果', '用成本、收益、损失、就业等经济指标来组织报道。', 'ECONOMIC CONSEQUENCES'],
      ['morality', '道德框架', '把事件放进宗教教义或道德规范中理解，强调合作或越界。', 'MORALITY']
    ];
    $('#frameGallery').innerHTML = items.map(([k, name, desc, en], i) =>
      `<button class="frame-card" data-key="${k}" style="--fc:${FRAMES[k].color}">` +
      `<span class="fc-num">0${i + 1}</span><h3>${name}</h3><p>${desc}</p>` +
      `<span class="fc-en">${en}</span><span class="fc-go">用这个框架取景 →</span></button>`
    ).join('');
    $$('.frame-card').forEach(btn => btn.addEventListener('click', () => {
      applyPreset(btn.dataset.key);
      $('#lab').scrollIntoView({ behavior: 'smooth' });
    }));
  }

  function initCompare() {
    const view = $('#compareView'), range = $('#compareRange');
    const update = () => {
      view.style.setProperty('--split', range.value + '%');
    };
    range.addEventListener('input', () => { update(); completeMission('compare'); });
    update();
    // allow dragging directly on the compare surface
    let dragging = false;
    const move = e => {
      if (!dragging) return;
      const r = view.getBoundingClientRect();
      range.value = clamp(Math.round(((e.clientX - r.left) / r.width) * 100), 0, 100);
      update();
    };
    view.addEventListener('pointerdown', e => { dragging = true; move(e); view.setPointerCapture?.(e.pointerId); });
    view.addEventListener('pointermove', move);
    view.addEventListener('pointerup', () => { dragging = false; });
  }

  const QUIZ = [
    {
      q: '一条报道把步行街混乱的原因写成“摊贩不听劝阻”，这主要是在执行恩特曼所说的哪一项功能？',
      opts: ['定义问题', '诊断原因', '提出对策', '道德评判'],
      ans: 1,
      why: '把事情的原因归到某一方身上，是「诊断原因」；如果重点是“不听劝阻”这个评价词，才会同时带上道德评判。'
    },
    {
      q: '与「议程设置」相比，框架理论更关心的问题是：',
      opts: ['媒体让读者想什么议题', '媒体让读者怎么理解同一议题', '媒体一共报道了多少条新闻', '读者每天接触多久媒体'],
      ans: 1,
      why: '议程设置偏“想什么”（what to think about），框架偏“怎么想”（how to think about it）。'
    },
    {
      q: '一条报道聚焦一位老人的绕路经历，没有提供街区整体的通行数据。按照艾扬格的分类，这更接近：',
      opts: ['主题式框架 thematic', '片段式框架 episodic', '经济后果框架', '道德框架'],
      ans: 1,
      why: '片段式框架以个人经历、单一事件为中心，常让受众把责任归给个人；主题式框架则呈现更广的模式与制度背景。'
    },
    {
      q: '以下哪一组属于 Semetko 与 Valkenburg 归纳的五类通用新闻框架？',
      opts: [
        '冲突、人情味、责任、经济后果、道德',
        '政治、经济、文化、社会、国际',
        '事实、观点、评论、社论、来信',
        '标题、导语、正文、图片、结尾'
      ],
      ans: 0,
      why: '五类是 conflict、human interest、attribution of responsibility、economic consequences、morality。'
    },
    {
      q: '有人说：“框架就是媒体编造事实。”最准确的回应是：',
      opts: [
        '完全正确，框架等于虚假新闻',
        '不对，框架选择并凸显某些真实事实，被省略的部分同样影响理解',
        '框架只存在于图片中，与文字无关',
        '框架只在社交媒体上出现'
      ],
      ans: 1,
      why: '框架不是造假，而是选择与凸显；“没被看见的事实”会改变读者对同一事件的判断。'
    }
  ];
  function initQuiz() {
    let i = 0, score = 0, answered = false;
    const renderQ = () => {
      answered = false;
      const q = QUIZ[i];
      $('#quizProgress').textContent = `${i + 1} / ${QUIZ.length}`;
      $('#quizScore').textContent = `得分 ${score}`;
      $('#quizQuestion').textContent = q.q;
      $('#quizOptions').innerHTML = q.opts.map((o, j) =>
        `<button class="quiz-option" data-j="${j}"><span class="letter">${'ABCD'[j]}</span><span>${o}</span></button>`
      ).join('');
      $('#quizFeedback').hidden = true;
      $('#quizNext').hidden = true;
      $$('.quiz-option').forEach(btn => btn.addEventListener('click', () => answer(Number(btn.dataset.j))));
    };
    const answer = j => {
      if (answered) return;
      answered = true;
      const q = QUIZ[i];
      const ok = j === q.ans;
      if (ok) score++;
      $$('.quiz-option').forEach((btn, k) => {
        btn.disabled = true;
        if (k === q.ans) btn.classList.add('is-right');
        if (k === j && !ok) btn.classList.add('is-wrong');
      });
      $('#quizScore').textContent = `得分 ${score}`;
      const fb = $('#quizFeedback');
      fb.innerHTML = `<b>${ok ? '回答正确' : '再想想'}</b> · ${q.why}`;
      fb.hidden = false;
      $('#quizNext').textContent = i === QUIZ.length - 1 ? '查看结果 →' : '下一题 →';
      $('#quizNext').hidden = false;
    };
    $('#quizNext').addEventListener('click', () => {
      if (i < QUIZ.length - 1) { i++; renderQ(); }
      else {
        $('#quizQuestion').textContent = `完成！你答对了 ${score} / ${QUIZ.length} 题`;
        $('#quizOptions').innerHTML = `<p style="font-size:13px;color:var(--muted);line-height:1.9">${score >= 4 ? '你已经能比较稳定地识别新闻框架了。再回看一遍「取景实验」，试着用四功能拆解一条真实新闻。' : '没关系，回到上面的「取景实验」拖动几次取景框，再对照「恩特曼四功能」，会清楚很多。'}</p>`;
        $('#quizFeedback').hidden = true;
        $('#quizNext').hidden = true;
        completeMission('quiz');
      }
    });
    renderQ();
  }

  /* ------------------------------------------------------------
     8. VIDEO
     ------------------------------------------------------------ */
  function initVideo() {
    const v = $('#explainer');
    const big = $('#videoBigPlay');
    const errBox = $('#videoError');

    // The WorkBuddy static preview filters out .mp4 files, so ship the video
    // as an inline data URI when available.
    if (window.__VIDEO_DATA) {
      v.src = window.__VIDEO_DATA;
      v.load();
    }
    v.addEventListener('error', () => { errBox.hidden = false; });
    v.addEventListener('loadeddata', () => { errBox.hidden = true; });
    v.addEventListener('playing', () => { errBox.hidden = true; });

    const download = () => {
      const a = document.createElement('a');
      a.href = window.__VIDEO_DATA || 'assets/framing-explainer.mp4';
      a.download = 'framing-explainer.mp4';
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast('视频已开始下载');
    };
    $('#videoDownload').addEventListener('click', download);
    $('#videoDownloadText').addEventListener('click', download);
    $('#videoRetry').addEventListener('click', () => {
      v.load();
      v.play().catch(() => toast('仍然无法播放，请下载后本地打开'));
    });

    const toggle = () => {
      if (v.paused) {
        v.play().catch(() => { errBox.hidden = false; toast('播放被浏览器拦截，请点“下载后本地播放”'); });
        big.classList.add('is-hidden');
      } else {
        v.pause();
        big.classList.remove('is-hidden');
      }
    };
    $('#videoPlay').addEventListener('click', toggle);
    big.addEventListener('click', toggle);
    v.addEventListener('click', toggle);
    v.addEventListener('play', () => big.classList.add('is-hidden'));
    v.addEventListener('pause', () => big.classList.remove('is-hidden'));
    const fmt = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
    v.addEventListener('timeupdate', () => {
      if (!v.duration) return;
      const p = v.currentTime / v.duration;
      $('#videoPlayed').style.width = (p * 100) + '%';
      $('#videoTime').textContent = `${fmt(v.currentTime)} / ${fmt(v.duration)}`;
    });
    v.addEventListener('progress', () => {
      if (!v.buffered.length || !v.duration) return;
      $('#videoBuffered').style.width = (v.buffered.end(v.buffered.length - 1) / v.duration * 100) + '%';
    });
    $('#videoTrack').addEventListener('click', e => {
      if (!v.duration) return;
      const r = e.currentTarget.getBoundingClientRect();
      v.currentTime = ((e.clientX - r.left) / r.width) * v.duration;
    });
    $$('#videoChapters button').forEach(btn => btn.addEventListener('click', () => {
      v.currentTime = Number(btn.dataset.time);
      v.play().catch(() => {});
    }));
  }

  /* ------------------------------------------------------------
     9. NAV / SCROLL / INIT
     ------------------------------------------------------------ */
  function initChrome() {
    const toggle = $('#navToggle'), nav = $('#nav');
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    $$('#nav a').forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
    const links = $$('#nav a');
    const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
    const onScroll = () => {
      const h = document.documentElement;
      const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
      $('#scrollProgress').style.width = (p * 100) + '%';
      let active = links[0];
      sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= 140) active = links[i]; });
      links.forEach(a => a.classList.toggle('is-active', a === active));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function init() {
    buildMachine();
    setMachineReadout();
    initMachineInteraction();
    updateMissions();
    $('#missionToggle').addEventListener('click', () => {
      const hud = $('#missionHud');
      hud.classList.toggle('is-collapsed');
      $('#missionToggle').setAttribute('aria-expanded', String(!hud.classList.contains('is-collapsed')));
    });
    if (window.innerWidth < 640) $('#missionHud').classList.add('is-collapsed');
    $('#autoTour').addEventListener('click', toggleTour);
    buildFactList();
    buildPresets();
    initViewfinder();
    syncRect();
    render();
    initFunctions();
    initGallery();
    initCompare();
    initQuiz();
    initVideo();
    initChrome();
    $('#resetView').addEventListener('click', () => {
      stopTour();
      state.frameKey = 'free';
      state.selected = new Set();
      state.rect = { ...FRAMES.free.rect };
      syncRect(); render(); setMachineReadout();
      toast('已复位：取景框回到初始位置');
    });
    $('#emphasis').addEventListener('input', e => {
      state.emphasis = Number(e.target.value);
      buildArticle();
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
