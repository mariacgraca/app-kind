/* ============================================
   KIND — Interatividade
   ============================================ */

(() => {
  'use strict';

  /* ---------- Relógio da barra de estado ---------- */
  const statusTime = document.getElementById('statusTime');

  const updateStatusTime = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    if (statusTime) statusTime.textContent = `${hh}:${mm}`;
  };
  updateStatusTime();
  setInterval(updateStatusTime, 30_000);

  /* ---------- Cronómetro LIVE ---------- */
  const timerFlip = document.querySelector('.timer-flip');

  if (timerFlip) {
    const digits = timerFlip.querySelectorAll('.flip');
    let totalSeconds = 2 * 60 + 57;

    const renderTimer = () => {
      const m = Math.floor(totalSeconds / 60);
      const s = totalSeconds % 60;
      const str = String(m).padStart(2, '0') + String(s).padStart(2, '0');
      digits.forEach((el, i) => {
        if (el.textContent !== str[i]) el.textContent = str[i];
      });
    };

    renderTimer();
    setInterval(() => {
      totalSeconds += 1;
      renderTimer();
    }, 1000);
  }

  /* ============================================
     PERÍODO (TODAY / WEEK / MONTH / YEAR)
     Cada um mostra o tempo acumulado nesse intervalo
     ============================================ */
  const periodTimes = {
    TODAY: { units: [{ value: 9,   label: 'h', pad: 2 }, { value: 34, label: 'm', pad: 2 }, { value: 12, label: '',  pad: 2 }] },
    WEEK:  { units: [{ value: 47,  label: 'h', pad: 2 }, { value: 12, label: 'm', pad: 2 }, { value: 38, label: '',  pad: 2 }] },
    MONTH: { units: [{ value: 198, label: 'h', pad: 3 }, { value: 45, label: 'm', pad: 2 }] },
    YEAR:  { units: [{ value: 76,  label: 'd', pad: 2 }, { value: 18, label: 'h', pad: 2 }] },
  };

  const totalFlip = document.querySelector('.total-flip');

  const renderPeriod = (period) => {
    if (!totalFlip) return;
    const t = periodTimes[period] || periodTimes.TODAY;

    const buildDigits = (str) =>
      str.split('').map((d) => `<span class="flip">${d}</span>`).join('');

    let totalDigits = 0;
    const html = t.units.map((u) => {
      const str = String(u.value).padStart(u.pad, '0');
      totalDigits += str.length;
      const digits = buildDigits(str);
      const unit = u.label ? `<span class="unit">${u.label}</span>` : '';
      return digits + unit;
    }).join('');

    totalFlip.innerHTML = html;

    totalFlip.classList.toggle('is-compact', totalDigits >= 7);
    totalFlip.classList.toggle('is-extra-compact', totalDigits >= 8);
  };

  const periodTabs = document.querySelectorAll('.period-tab');
  periodTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      periodTabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      renderPeriod(tab.textContent.trim());
    });
  });

  renderPeriod('TODAY');

  /* ============================================
     GRÁFICO POR DIA (MON / TUE / WED / THU / FRI)
     Cada dia tem distribuições de humor diferentes
     ============================================ */
  const dayData = {
    MON: { happy: 80, excited: 19, anxiety: 2,  tired: 14 },
    TUE: { happy: 45, excited: 62, anxiety: 18, tired: 22 },
    WED: { happy: 28, excited: 12, anxiety: 55, tired: 41 },
    THU: { happy: 67, excited: 34, anxiety: 9,  tired: 18 },
    FRI: { happy: 92, excited: 48, anxiety: 1,  tired: 6  },
    SAT: { happy: 88, excited: 71, anxiety: 4,  tired: 11 },
    SUN: { happy: 74, excited: 26, anxiety: 12, tired: 38 },
  };

  const moodBars = {
    happy:   document.querySelector('.bar-happy'),
    excited: document.querySelector('.bar-excited'),
    anxiety: document.querySelector('.bar-anxiety'),
    tired:   document.querySelector('.bar-tired'),
  };

  const moodValueEls = {};
  Object.entries(moodBars).forEach(([mood, bar]) => {
    if (bar) moodValueEls[mood] = bar.parentElement.querySelector('.bar-value');
  });

  const renderDay = (dayKey) => {
    const data = dayData[dayKey];
    if (!data) return;
    Object.entries(data).forEach(([mood, value]) => {
      const bar = moodBars[mood];
      const label = moodValueEls[mood];
      if (bar) bar.style.setProperty('--h', `${value}%`);
      if (label) label.textContent = `${value}%`;
    });
  };

  const days = document.querySelectorAll('.day');
  days.forEach((day) => {
    day.addEventListener('click', () => {
      days.forEach((d) => d.classList.remove('is-active'));
      day.classList.add('is-active');
      renderDay(day.textContent.trim());
    });
  });

  /* ============================================
     SETAS DE SCROLL HORIZONTAL
     Avançam o scroll do container; quando chega ao
     fim, voltam ao início (com rotação visual da seta).
     ============================================ */
  const scrollArrows = document.querySelectorAll('.scroll-arrow');

  scrollArrows.forEach((arrow) => {
    const targetId = arrow.dataset.scrollTarget;
    const container = document.getElementById(targetId);
    if (!container) return;

    const updateArrowState = () => {
      const maxScroll = container.scrollWidth - container.clientWidth;
      const atEnd = maxScroll <= 0 || container.scrollLeft >= maxScroll - 2;
      arrow.classList.toggle('is-flipped', atEnd && maxScroll > 0);
    };

    arrow.addEventListener('click', () => {
      const maxScroll = container.scrollWidth - container.clientWidth;
      const atEnd = container.scrollLeft >= maxScroll - 2;
      if (atEnd) {
        container.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        const step = container.clientWidth * 0.7;
        container.scrollBy({ left: step, behavior: 'smooth' });
      }
    });

    container.addEventListener('scroll', updateArrowState, { passive: true });
    window.addEventListener('resize', updateArrowState);
    updateArrowState();
  });

  /* ============================================
     GRÁFICO DE LINHAS (segunda página)
     Dados por atividade — cada atividade tem a sua
     própria curva de humor ao longo do tempo
     ============================================ */
  const activitiesData = {
    painting_KIND: {
      happy:   [72, 75, 48, 49, 54],
      excited: [53, 42, 28, 20, 32],
      anxiety: [9,  6,  4,  8,  5 ],
      tired:   [15, 22, 30, 48, 70],
    },
    running_KIND: {
      happy:   [55, 70, 85, 88, 75],
      excited: [45, 62, 78, 80, 65],
      anxiety: [22, 14, 8,  5,  3 ],
      tired:   [8,  18, 35, 55, 78],
    },
    cooking_KIND: {
      happy:   [60, 65, 70, 72, 68],
      excited: [25, 30, 35, 32, 28],
      anxiety: [12, 8,  10, 7,  5 ],
      tired:   [20, 25, 28, 32, 35],
    },
    driving_KIND: {
      happy:   [45, 52, 58, 50, 42],
      excited: [30, 38, 42, 35, 28],
      anxiety: [28, 32, 35, 30, 25],
      tired:   [22, 25, 30, 38, 45],
    },
    walking_KIND: {
      happy:   [65, 72, 78, 80, 75],
      excited: [25, 28, 35, 32, 30],
      anxiety: [15, 10, 5,  3,  2 ],
      tired:   [10, 18, 28, 38, 45],
    },
    reading_KIND: {
      happy:   [55, 62, 68, 65, 60],
      excited: [15, 18, 22, 20, 18],
      anxiety: [8,  10, 12, 8,  6 ],
      tired:   [12, 22, 35, 45, 58],
    },
    working_KIND: {
      happy:   [45, 50, 42, 38, 45],
      excited: [22, 28, 18, 15, 25],
      anxiety: [35, 42, 55, 48, 40],
      tired:   [25, 35, 45, 55, 62],
    },
    studying_KIND: {
      happy:   [50, 48, 42, 38, 35],
      excited: [25, 22, 18, 15, 12],
      anxiety: [30, 38, 45, 52, 48],
      tired:   [20, 32, 45, 58, 70],
    },
    gaming_KIND: {
      happy:   [70, 78, 82, 80, 75],
      excited: [55, 68, 75, 72, 65],
      anxiety: [15, 12, 8,  10, 12],
      tired:   [10, 15, 22, 32, 45],
    },
    sleeping_KIND: {
      happy:   [80, 82, 85, 88, 90],
      excited: [10, 8,  5,  4,  3 ],
      anxiety: [12, 8,  5,  3,  2 ],
      tired:   [85, 88, 90, 88, 75],
    },
    zumba_KIND: {
      happy:   [70, 80, 88, 90, 85],
      excited: [60, 72, 82, 85, 75],
      anxiety: [12, 8,  5,  3,  4 ],
      tired:   [15, 25, 40, 60, 78],
    },
  };

  const getActivityData = (name) =>
    activitiesData[name] || activitiesData.painting_KIND;

  const X_POSITIONS = [49, 117, 185, 253, 321];
  const Y_TOP = 12;
  const Y_BOTTOM = 140;
  const Y_RANGE = Y_BOTTOM - Y_TOP;

  const percentToY = (p) => Y_BOTTOM - (p / 100) * Y_RANGE;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  /* ---------- Curva suave (Catmull-Rom → Bézier cúbica) ---------- */
  const getSmoothPath = (points) => {
    if (points.length < 2) return '';
    const tension = 0.22;
    let d = `M ${points[0][0]} ${points[0][1].toFixed(2)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i - 1] || points[i];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] || p2;
      const cp1x = p1[0] + (p2[0] - p0[0]) * tension;
      const cp1y = p1[1] + (p2[1] - p0[1]) * tension;
      const cp2x = p2[0] - (p3[0] - p1[0]) * tension;
      const cp2y = p2[1] - (p3[1] - p1[1]) * tension;
      d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2[0]} ${p2[1].toFixed(2)}`;
    }
    return d;
  };

  /* ---------- Estado do gráfico (foco em humor / hora / atividade) ---------- */
  const chartState = {
    focusedMood: null,
    focusedTimeIdx: null,
    currentActivity: 'running_KIND',
  };

  const renderActivityChart = () => {
    const lineData = getActivityData(chartState.currentActivity);

    Object.entries(lineData).forEach(([mood, values]) => {
      const pts = values.map((v, i) => [X_POSITIONS[i], percentToY(v)]);

      const path = document.querySelector(`.line-${mood}`);
      if (path) path.setAttribute('d', getSmoothPath(pts));

      const dotsGroup = document.querySelector(`.dots-${mood}`);
      if (dotsGroup) {
        dotsGroup.innerHTML = '';
        values.forEach((v, i) => {
          const c = document.createElementNS(SVG_NS, 'circle');
          c.setAttribute('cx', X_POSITIONS[i]);
          c.setAttribute('cy', percentToY(v).toFixed(2));
          c.setAttribute('r', chartState.focusedMood === mood ? '4' : '3.2');
          dotsGroup.appendChild(c);
        });
      }

      const isDimmed = chartState.focusedMood && chartState.focusedMood !== mood;
      if (path) {
        path.classList.toggle('is-dimmed', !!isDimmed);
        path.classList.toggle('is-focused', chartState.focusedMood === mood);
      }
      if (dotsGroup) dotsGroup.classList.toggle('is-dimmed', !!isDimmed);
    });

    /* ----- Labels de percentagem + delta para o humor focado ----- */
    const labelsGroup = document.querySelector('.mood-labels');
    if (labelsGroup) {
      labelsGroup.innerHTML = '';
      if (chartState.focusedMood) {
        const mood = chartState.focusedMood;
        const values = lineData[mood];
        values.forEach((v, i) => {
          const x = X_POSITIONS[i];
          const y = percentToY(v);

          const label = document.createElementNS(SVG_NS, 'text');
          label.setAttribute('x', x);
          label.setAttribute('y', y - 9);
          label.setAttribute('text-anchor', 'middle');
          label.setAttribute('class', `mood-label-text mood-${mood}-text`);
          label.textContent = `${v}%`;
          labelsGroup.appendChild(label);

          if (i > 0) {
            const prev = values[i - 1];
            const delta = v - prev;
            const sign = delta >= 0 ? '+' : '';
            const midX = (X_POSITIONS[i - 1] + x) / 2;
            const midY = (percentToY(prev) + y) / 2 + 14;

            const deltaLabel = document.createElementNS(SVG_NS, 'text');
            deltaLabel.setAttribute('x', midX);
            deltaLabel.setAttribute('y', midY);
            deltaLabel.setAttribute('text-anchor', 'middle');
            deltaLabel.setAttribute('class', 'mood-delta-text');
            deltaLabel.textContent = `${sign}${delta}%`;
            labelsGroup.appendChild(deltaLabel);
          }
        });
      }
    }

    /* ----- Time-detail no SVG: só linha tracejada + anéis nos pontos ----- */
    /* O widget com valores aparece num painel HTML separado ACIMA do gráfico,
       para o gráfico ficar 100% visível. */
    const timeDetail = document.querySelector('.time-detail');
    const TIME_LABELS = ['13:00', '13:15', '13:30', '13:45', '14:00'];
    if (timeDetail) {
      timeDetail.innerHTML = '';
      if (chartState.focusedTimeIdx !== null) {
        const idx = chartState.focusedTimeIdx;
        const x = X_POSITIONS[idx];

        // Linha vertical tracejada
        const vLine = document.createElementNS(SVG_NS, 'line');
        vLine.setAttribute('x1', x);
        vLine.setAttribute('y1', 12);
        vLine.setAttribute('x2', x);
        vLine.setAttribute('y2', 140);
        vLine.setAttribute('class', 'time-line');
        timeDetail.appendChild(vLine);

        // Anel em redor de cada ponto no instante selecionado
        ['happy', 'excited', 'anxiety', 'tired'].forEach((mood) => {
          const v = lineData[mood][idx];
          const y = percentToY(v);
          const ring = document.createElementNS(SVG_NS, 'circle');
          ring.setAttribute('cx', x);
          ring.setAttribute('cy', y.toFixed(2));
          ring.setAttribute('r', '6');
          ring.setAttribute('class', `time-ring time-ring-${mood}`);
          timeDetail.appendChild(ring);
        });
      }
    }

    /* ----- Widget HTML acima do gráfico (não cobre o gráfico) ----- */
    const timeInfo = document.getElementById('timeInfo');
    const timeInfoTime = document.getElementById('timeInfoTime');
    if (timeInfo) {
      if (chartState.focusedTimeIdx !== null) {
        const idx = chartState.focusedTimeIdx;
        if (timeInfoTime) timeInfoTime.textContent = TIME_LABELS[idx];
        timeInfo.querySelectorAll('.ti-value').forEach((el) => {
          const mood = el.dataset.mood;
          if (mood && lineData[mood]) {
            el.textContent = `${lineData[mood][idx]}%`;
          }
        });
        timeInfo.classList.add('is-visible');
      } else {
        timeInfo.classList.remove('is-visible');
      }
    }

    /* ----- Highlight do label da hora ativa ----- */
    document.querySelectorAll('.x-axis-label').forEach((el) => {
      const idx = Number(el.dataset.idx);
      el.classList.toggle('is-active', chartState.focusedTimeIdx === idx);
    });

    /* ----- Highlight do pill do humor em foco ----- */
    document.querySelectorAll('#screenActivity .mood-pill').forEach((pill) => {
      const mood = pill.dataset.mood;
      pill.classList.toggle('is-focused', chartState.focusedMood === mood);
    });
  };

  renderActivityChart();

  /* ============================================
     FILTRO / FOCO DE HUMOR (clicar nas pills)
     ============================================ */
  const getMoodFromPill = (pill) => {
    if (pill.dataset.mood) return pill.dataset.mood;
    if (pill.classList.contains('mood-happy'))   return 'happy';
    if (pill.classList.contains('mood-excited')) return 'excited';
    if (pill.classList.contains('mood-anxiety')) return 'anxiety';
    return 'tired';
  };

  document.querySelectorAll('.mood-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const mood = getMoodFromPill(pill);
      const inActivity = !!pill.closest('#screenActivity');

      if (inActivity) {
        // Modo foco: clicar entra/sai do foco daquele humor
        // (e desativa a seleção de hora — mutuamente exclusivo)
        chartState.focusedMood = chartState.focusedMood === mood ? null : mood;
        chartState.focusedTimeIdx = null;
        renderActivityChart();
      } else {
        // Home: filtro on/off nas barras
        pill.classList.toggle('is-active');
        const isActive = pill.classList.contains('is-active');
        const bar = moodBars[mood];
        if (bar) bar.parentElement.style.opacity = isActive ? '1' : '0.25';
      }
    });
  });

  /* ============================================
     CLICAR NAS HORAS DO EIXO X
     (mutuamente exclusivo com o foco de humor)
     ============================================ */
  document.querySelectorAll('.x-axis-label').forEach((label) => {
    label.addEventListener('click', () => {
      const idx = Number(label.dataset.idx);
      chartState.focusedTimeIdx = chartState.focusedTimeIdx === idx ? null : idx;
      chartState.focusedMood = null;
      renderActivityChart();
    });
  });

  /* ============================================
     NAVEGAÇÃO ENTRE ECRÃS
     ============================================ */
  const screenHome = document.getElementById('screenHome');
  const screenActivity = document.getElementById('screenActivity');

  const showScreen = (which) => {
    if (which === 'home') {
      screenActivity.hidden = true;
      screenHome.hidden = false;
    } else {
      screenHome.hidden = true;
      screenActivity.hidden = false;
      const list = document.querySelector('.activity-list');
      if (list) list.scrollTop = 0;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Helper: muda a atividade atual e re-renderiza o gráfico
  const setCurrentActivity = (name) => {
    chartState.currentActivity = name;
    chartState.focusedMood = null;
    chartState.focusedTimeIdx = null;
    renderActivityChart();
  };

  // Clicar em qualquer tag do ecrã HOME → abre detalhe da atividade
  document.querySelectorAll('#screenHome .tag').forEach((tag) => {
    tag.addEventListener('click', (e) => {
      e.preventDefault();
      const name = tag.textContent.trim();
      const list = document.querySelector('.activity-list');
      let firstMatchSet = false;

      if (list) {
        // Limpa todas as marcações e marca apenas a primeira ocorrência
        // (que corresponde ao registo mais recente dessa atividade)
        list.querySelectorAll('.tag-lg').forEach((t) => {
          t.classList.remove('is-current');
          if (!firstMatchSet && t.textContent.trim() === name) {
            t.classList.add('is-current');
            firstMatchSet = true;
          }
        });
        // Se a atividade clicada não estiver na lista, marca a primeira
        if (!firstMatchSet) {
          const first = list.querySelector('.tag-lg');
          if (first) first.classList.add('is-current');
        }
      }

      // Atualiza dados do gráfico para a atividade clicada
      setCurrentActivity(name);
      showScreen('activity');
    });
  });

  // Botão 3-pontos → volta para Home
  const backBtn = document.getElementById('backToHome');
  if (backBtn) backBtn.addEventListener('click', () => showScreen('home'));

  // Greeting clicável → volta para Home
  document.querySelectorAll('[data-action="back"]').forEach((el) => {
    el.addEventListener('click', () => showScreen('home'));
  });

  // Clicar em tags da lista de atividades → marca como current + atualiza gráfico
  document.querySelectorAll('.activity-list .tag-lg').forEach((tag) => {
    tag.addEventListener('click', () => {
      document.querySelectorAll('.activity-list .tag-lg').forEach((t) => {
        t.classList.remove('is-current');
      });
      tag.classList.add('is-current');
      setCurrentActivity(tag.textContent.trim());
    });
  });

  /* ---------- Sincroniza relógio da segunda página ---------- */
  const statusTimeActivity = document.getElementById('statusTimeActivity');
  const syncBothClocks = () => {
    if (statusTimeActivity && statusTime) {
      statusTimeActivity.textContent = statusTime.textContent;
    }
  };
  syncBothClocks();
  setInterval(syncBothClocks, 30_000);
})();
