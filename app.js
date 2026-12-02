/**
 * ============================================================================
 * QUÍMICA IN SILICO CONTROLE — MASTER CONTROLLER LOGIC (app.js)
 * Light-Mode Only • 20 Slides • 37 Doubly Linked Nodes • Predictive Timers
 * Gabriel De Mello (07:00) → Amando Luiz da Cruz (07:00) → Perguntas (04:00)
 * Extras: Card Spotlight (🎯), Standby Screen (⏸), Live QR Code & Q&A Bank
 * ============================================================================
 */

document.addEventListener("DOMContentLoaded", () => {
  const syncBus = new QuimicaSyncBus("controller");

  // Top Header Elements
  const topLanChipBtn = document.getElementById("topLanChipBtn");
  const topLanDot = document.getElementById("topLanDot");
  const topLanText = document.getElementById("topLanText");
  const ctrlGeneralTimerPill = document.getElementById("ctrlGeneralTimerPill");
  const ctrlGeneralTime = document.getElementById("ctrlGeneralTime");
  const ctrlSpeakerTimerPill = document.getElementById("ctrlSpeakerTimerPill");
  const ctrlSpeakerPhaseLabel = document.getElementById("ctrlSpeakerPhaseLabel");
  const ctrlSpeakerTime = document.getElementById("ctrlSpeakerTime");

  // Scroll & Tabs
  const appScrollMain = document.getElementById("appScrollMain");
  const bottomNavTabs = document.getElementById("bottomNavTabs");

  // View 1 (Control)
  const handoffConfirmBanner = document.getElementById("handoffConfirmBanner");
  const handoffBannerTitle = document.getElementById("handoffBannerTitle");
  const bannerConfirmBtn = document.getElementById("bannerConfirmBtn");
  const bannerDismissBtn = document.getElementById("bannerDismissBtn");

  const heroSlideBadge = document.getElementById("heroSlideBadge");
  const heroDescriptorBadge = document.getElementById("heroDescriptorBadge");
  const liveSpeakerBadge = document.getElementById("liveSpeakerBadge");
  const liveSlideTitle = document.getElementById("liveSlideTitle");
  const livePacingBanner = document.getElementById("livePacingBanner");
  const livePacingText = document.getElementById("livePacingText");
  const ctrlPredictedTotal = document.getElementById("ctrlPredictedTotal");

  const quickStandbyBtn = document.getElementById("quickStandbyBtn");
  const quickConfirmPhaseBtn = document.getElementById("quickConfirmPhaseBtn");
  const timerPauseResumeBtn = document.getElementById("timerPauseResumeBtn");
  const timerResetAllBtn = document.getElementById("timerResetAllBtn");
  const closeRemoteModalBtn = document.getElementById("closeRemoteModalBtn");
  const triggersGridContainer = document.getElementById("triggersGridContainer");

  // View 2 (Script & Q&A)
  const notesSpeakerName = document.getElementById("notesSpeakerName");
  const notesTargetTime = document.getElementById("notesTargetTime");
  const notesObjective = document.getElementById("notesObjective");
  const nodeSpecificTipsList = document.getElementById("nodeSpecificTipsList");
  const notesBulletsList = document.getElementById("notesBulletsList");
  const qaBankContainer = document.getElementById("qaBankContainer");

  // View 3 (20 Slides & 37 Linked Nodes)
  const phaseButtonsGrid = document.getElementById("phaseButtonsGrid");
  const slidesListContainer = document.getElementById("slidesListContainer");
  const linkedNodesFullList = document.getElementById("linkedNodesFullList");

  // View 4 (Network & Remote Screen)
  const netClientsBadge = document.getElementById("netClientsBadge");
  const lanQrContainer = document.getElementById("lanQrContainer");
  const lanPrimaryUrlText = document.getElementById("lanPrimaryUrlText");
  const copyLanUrlBtn = document.getElementById("copyLanUrlBtn");
  const allDetectedUrlsList = document.getElementById("allDetectedUrlsList");
  const remoteStandbyToggleBtn = document.getElementById("remoteStandbyToggleBtn");
  const remoteTipsToggleBtn = document.getElementById("remoteTipsToggleBtn");
  const remoteFontDecBtn = document.getElementById("remoteFontDecBtn");
  const remoteFontIncBtn = document.getElementById("remoteFontIncBtn");

  // Bottom Thumb Bar
  const linearPrevNodeBtn = document.getElementById("linearPrevNodeBtn");
  const linearNextNodeBtn = document.getElementById("linearNextNodeBtn");
  const centerNodeInfoBtn = document.getElementById("centerNodeInfoBtn");
  const liveNodeIndexLabel = document.getElementById("liveNodeIndexLabel");
  const bottomNodeShortLabel = document.getElementById("bottomNodeShortLabel");

  const totalSlides = 20;
  let timerRunning = false;
  let timerInterval = null;
  let dismissedHandoffPhase = null;
  let lastRenderedQrUrl = "";

  function formatSec(sec) {
    const isNeg = sec < 0;
    const abs = Math.abs(sec);
    const mins = Math.floor(abs / 60);
    const rem = abs % 60;
    return `${isNeg ? "-" : ""}${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }

  // Render static Professor Q&A Bank once inside View 2
  qaBankContainer.innerHTML = PROFESSOR_QA_BANK.map((item) => `
    <details class="qa-card">
      <summary>
        <span>${item.q}</span>
        <span style="font-size:0.8rem; opacity:0.65;">▾</span>
      </summary>
      <div class="qa-answer">${item.a}</div>
    </details>
  `).join("");

  /* ==========================================================================
     0. TAB NAVIGATION
     ========================================================================== */
  function switchTab(targetViewId) {
    syncBus.vibrate(14);
    document.querySelectorAll(".tab-view").forEach((v) => {
      v.classList.toggle("active", v.id === targetViewId);
    });
    bottomNavTabs.querySelectorAll(".b-tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-tab-target") === targetViewId);
    });
    if (appScrollMain) appScrollMain.scrollTop = 0;
  }

  bottomNavTabs.querySelectorAll(".b-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab-target")));
  });

  topLanChipBtn.addEventListener("click", () => switchTab("viewNetwork"));
  centerNodeInfoBtn.addEventListener("click", () => switchTab("viewSlides"));
  ctrlSpeakerTimerPill.addEventListener("click", () => switchTab("viewControl"));

  /* ==========================================================================
     1. LAN SERVER INFO, LIVE QR CODE & CLIPBOARD
     ========================================================================== */
  function updateLanServerUI(info) {
    if (!info) return;
    const url = info.primaryUrl || "http://192.168.0.100:8080";
    const shortHost = url.replace(/^https?:\/\//, "");
    const clients = info.connectedClients || 0;

    topLanDot.className = `status-dot ${clients > 0 ? "" : "waiting"}`;
    topLanText.textContent = clients > 0 ? `${shortHost} (${clients} PC)` : shortHost;

    lanPrimaryUrlText.textContent = url;
    netClientsBadge.textContent = clients > 0 ? `🟢 ${clients} PC(s) na Sala` : `📡 Aguardando PC`;

    if (url !== lastRenderedQrUrl && typeof SimpleQrRenderer !== "undefined") {
      lastRenderedQrUrl = url;
      lanQrContainer.innerHTML = SimpleQrRenderer.toSvg(url, 148);
    }

    const urls = (info.urls && info.urls.length > 0) ? info.urls : [url];
    allDetectedUrlsList.innerHTML = urls.map((u) => `
      <div class="m-row-between" style="padding:9px 11px; border-radius:10px; background:var(--bg-card-elevated); border:1px solid var(--border-hairline);">
        <span style="font-family:var(--font-mono); font-size:0.84rem; font-weight:700; color:var(--text-main); user-select:all; word-break:break-all;">${u}</span>
        <button class="m-btn" data-copy-url="${u}" style="min-height:30px; padding:4px 10px; font-size:0.74rem;">Copiar</button>
      </div>
    `).join("");

    allDetectedUrlsList.querySelectorAll("[data-copy-url]").forEach((btn) => {
      btn.addEventListener("click", () => copyTextToClipboard(btn.getAttribute("data-copy-url"), btn));
    });
  }

  function copyTextToClipboard(text, btnEl) {
    syncBus.vibrate(18);
    const done = () => {
      const orig = btnEl.textContent;
      btnEl.textContent = "✓ Copiado!";
      setTimeout(() => { btnEl.textContent = orig; }, 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
    if (cb) cb();
  }

  copyLanUrlBtn.addEventListener("click", () => copyTextToClipboard(lanPrimaryUrlText.textContent, copyLanUrlBtn));
  syncBus.onServerInfoChange((info) => updateLanServerUI(info));

  /* ==========================================================================
     2. DOUBLY LINKED LIST NAVIGATION
     ========================================================================== */
  function getCurrentLinkedNode() {
    return PRESENTATION_LINKED_LIST.getNode(syncBus.state.linearNodeIndex || 0);
  }

  function goToLinkedNode(node) {
    if (!node) return;
    syncBus.vibrate(24);

    const currentPhase = syncBus.state.speakerPhase || "gabriel";
    let pendingHandoff = syncBus.state.pendingHandoffTo;

    if (syncBus.state.presentationStarted && node.speakerKey !== currentPhase && dismissedHandoffPhase !== node.speakerKey) {
      pendingHandoff = node.speakerKey;
    } else if (node.speakerKey === currentPhase) {
      pendingHandoff = null;
    }

    const nextState = {
      ...syncBus.state,
      linearNodeIndex: node.index,
      slideIndex: node.slideIndex,
      activeModalId: node.modalId,
      activeModalTabIdx: node.tabIdx,
      spotlightCardId: null,
      standbyMode: false,
      pendingHandoffTo: pendingHandoff
    };

    const evalRes = PredictivePacingEngine.evaluate(nextState);
    syncBus.updateState({
      linearNodeIndex: node.index,
      slideIndex: node.slideIndex,
      activeModalId: node.modalId,
      activeModalTabIdx: node.tabIdx,
      spotlightCardId: null,
      standbyMode: false,
      pendingHandoffTo: pendingHandoff,
      generalColor: evalRes.generalColor,
      speakerColor: evalRes.speakerColor,
      pacingAdvice: evalRes.pacingAdvice,
      predictedTotalText: formatSec(evalRes.predictedTotalSpeechSec)
    });
  }

  function stepLinearPrev() {
    const curr = getCurrentLinkedNode();
    if (curr && curr.prev) goToLinkedNode(curr.prev);
  }

  function stepLinearNext() {
    const curr = getCurrentLinkedNode();
    if (curr && curr.next) goToLinkedNode(curr.next);
  }

  // Exposed for Android Hardware Volume Keys (MainActivity.java)
  window.quimicaStepNext = stepLinearNext;
  window.quimicaStepPrev = stepLinearPrev;
  window.nexoStepNext = stepLinearNext;
  window.nexoStepPrev = stepLinearPrev;

  linearPrevNodeBtn.addEventListener("click", stepLinearPrev);
  linearNextNodeBtn.addEventListener("click", stepLinearNext);

  /* ==========================================================================
     3. PARALLEL NAVIGATION & CARD SPOTLIGHT
     ========================================================================== */
  function navigateParallel(slideIndex, modalId = null, tabIdx = 0) {
    syncBus.vibrate(18);
    const matchedNode = PRESENTATION_LINKED_LIST.findBestMatch(slideIndex, modalId, tabIdx);
    const currentPhase = syncBus.state.speakerPhase || "gabriel";
    let pendingHandoff = syncBus.state.pendingHandoffTo;

    if (syncBus.state.presentationStarted && matchedNode.speakerKey !== currentPhase && dismissedHandoffPhase !== matchedNode.speakerKey) {
      pendingHandoff = matchedNode.speakerKey;
    } else if (matchedNode.speakerKey === currentPhase) {
      pendingHandoff = null;
    }

    const nextState = {
      ...syncBus.state,
      slideIndex,
      activeModalId: modalId,
      activeModalTabIdx: tabIdx,
      spotlightCardId: null,
      standbyMode: false,
      linearNodeIndex: matchedNode.index,
      pendingHandoffTo: pendingHandoff
    };

    const evalRes = PredictivePacingEngine.evaluate(nextState);
    syncBus.updateState({
      slideIndex,
      activeModalId: modalId,
      activeModalTabIdx: tabIdx,
      spotlightCardId: null,
      standbyMode: false,
      linearNodeIndex: matchedNode.index,
      pendingHandoffTo: pendingHandoff,
      generalColor: evalRes.generalColor,
      speakerColor: evalRes.speakerColor,
      pacingAdvice: evalRes.pacingAdvice,
      predictedTotalText: formatSec(evalRes.predictedTotalSpeechSec)
    });
  }

  function toggleSpotlight(cardId) {
    syncBus.vibrate(16);
    const nextSpot = syncBus.state.spotlightCardId === cardId ? null : cardId;
    syncBus.updateState({ spotlightCardId: nextSpot, activeModalId: null, standbyMode: false });
  }

  function toggleStandbyMode() {
    syncBus.vibrate(20);
    syncBus.updateState({ standbyMode: !syncBus.state.standbyMode });
  }

  /* ==========================================================================
     4. SPEAKER START, HANDOFF & PREDICTIVE TIMERS
     ========================================================================== */
  function confirmSpeakerPhase(phaseKey) {
    const phase = SPEAKER_PHASES[phaseKey];
    if (!phase) return;
    syncBus.vibrate(40);
    dismissedHandoffPhase = null;

    if (!timerRunning) startTimerLoop();

    const nextState = {
      ...syncBus.state,
      presentationStarted: true,
      standbyMode: false,
      speakerPhase: phaseKey,
      speakerRemainingSec: phase.budgetSec,
      pendingHandoffTo: null
    };

    const evalRes = PredictivePacingEngine.evaluate(nextState);
    syncBus.updateState({
      presentationStarted: true,
      standbyMode: false,
      speakerPhase: phaseKey,
      speakerRemainingSec: phase.budgetSec,
      pendingHandoffTo: null,
      generalColor: evalRes.generalColor,
      speakerColor: evalRes.speakerColor,
      pacingAdvice: evalRes.pacingAdvice,
      predictedTotalText: formatSec(evalRes.predictedTotalSpeechSec)
    });
  }

  function startTimerLoop() {
    if (timerInterval) clearInterval(timerInterval);
    timerRunning = true;
    timerPauseResumeBtn.textContent = "⏸";

    timerInterval = setInterval(() => {
      const nextGeneral = (syncBus.state.generalElapsedSec || 0) + 1;
      const nextSpeakerRem = (syncBus.state.speakerRemainingSec || 0) - 1;
      const evalRes = PredictivePacingEngine.evaluate({
        ...syncBus.state,
        generalElapsedSec: nextGeneral,
        speakerRemainingSec: nextSpeakerRem
      });

      syncBus.updateState({
        generalElapsedSec: nextGeneral,
        speakerRemainingSec: nextSpeakerRem,
        generalColor: evalRes.generalColor,
        speakerColor: evalRes.speakerColor,
        pacingAdvice: evalRes.pacingAdvice,
        predictedTotalText: formatSec(evalRes.predictedTotalSpeechSec)
      });
    }, 1000);
  }

  function pauseOrResumeTimer() {
    syncBus.vibrate(20);
    if (!syncBus.state.presentationStarted) {
      confirmSpeakerPhase("gabriel");
      return;
    }
    if (timerRunning) {
      timerRunning = false;
      clearInterval(timerInterval);
      timerPauseResumeBtn.textContent = "▶";
    } else {
      startTimerLoop();
    }
  }

  function resetAllTimers() {
    syncBus.vibrate(35);
    timerRunning = false;
    clearInterval(timerInterval);
    timerPauseResumeBtn.textContent = "▶";
    dismissedHandoffPhase = null;

    syncBus.updateState({
      presentationStarted: false,
      speakerPhase: "gabriel",
      pendingHandoffTo: null,
      generalElapsedSec: 0,
      speakerRemainingSec: SPEAKER_PHASES.gabriel.budgetSec,
      generalColor: "green",
      speakerColor: "green",
      pacingAdvice: "Aguardando confirmação de início",
      predictedTotalText: "14:00"
    });
  }

  quickConfirmPhaseBtn.addEventListener("click", () => {
    if (!syncBus.state.presentationStarted) {
      confirmSpeakerPhase("gabriel");
      return;
    }
    if (syncBus.state.pendingHandoffTo) {
      confirmSpeakerPhase(syncBus.state.pendingHandoffTo);
      return;
    }
    const currentPhase = SPEAKER_PHASES[syncBus.state.speakerPhase || "gabriel"];
    if (currentPhase && currentPhase.nextPhase) {
      confirmSpeakerPhase(currentPhase.nextPhase);
    } else {
      confirmSpeakerPhase(syncBus.state.speakerPhase || "gabriel");
    }
  });

  bannerConfirmBtn.addEventListener("click", () => {
    if (syncBus.state.pendingHandoffTo) confirmSpeakerPhase(syncBus.state.pendingHandoffTo);
  });

  bannerDismissBtn.addEventListener("click", () => {
    dismissedHandoffPhase = syncBus.state.pendingHandoffTo;
    syncBus.updateState({ pendingHandoffTo: null });
  });

  phaseButtonsGrid.querySelectorAll("[data-confirm-phase]").forEach((btn) => {
    btn.addEventListener("click", () => {
      confirmSpeakerPhase(btn.getAttribute("data-confirm-phase"));
      switchTab("viewControl");
    });
  });

  timerPauseResumeBtn.addEventListener("click", pauseOrResumeTimer);
  timerResetAllBtn.addEventListener("click", resetAllTimers);
  quickStandbyBtn.addEventListener("click", toggleStandbyMode);
  remoteStandbyToggleBtn.addEventListener("click", toggleStandbyMode);

  /* ==========================================================================
     5. RENDER UI VIEWS
     ========================================================================== */
  function renderAllUI() {
    const state = syncBus.state;
    const slideNum = (state.slideIndex || 0) + 1;
    const info = SLIDE_SPEAKER_DATA[slideNum];
    const phase = SPEAKER_PHASES[state.speakerPhase || "gabriel"] || SPEAKER_PHASES.gabriel;
    const currNode = getCurrentLinkedNode();
    const activeModalId = state.activeModalId;
    const activeTabIdx = state.activeModalTabIdx || 0;

    // 1. Top Timers
    ctrlGeneralTime.textContent = formatSec(state.generalElapsedSec || 0);
    ctrlGeneralTimerPill.className = `mini-timer-pill state-${state.generalColor || "green"}`;

    ctrlSpeakerPhaseLabel.textContent = phase.shortName;
    ctrlSpeakerTime.textContent = formatSec(state.speakerRemainingSec !== undefined ? state.speakerRemainingSec : phase.budgetSec);
    ctrlSpeakerTimerPill.className = `mini-timer-pill state-${state.speakerColor || "green"}`;

    // 2. Bottom Thumb Bar
    linearPrevNodeBtn.disabled = !currNode.prev;
    linearNextNodeBtn.disabled = !currNode.next;
    liveNodeIndexLabel.textContent = `NÓ ${String(currNode.index + 1).padStart(2, "0")} / ${PRESENTATION_LINKED_LIST.nodes.length}`;
    bottomNodeShortLabel.textContent = currNode.shortLabel;

    // 3. View 1: Hero Card
    heroSlideBadge.textContent = `SLIDE ${String(slideNum).padStart(2, "0")} / ${totalSlides}`;
    heroDescriptorBadge.textContent = `📋 ${info.descriptorLabel}`;
    liveSpeakerBadge.textContent = `🎙️ ${info.speaker}`;
    liveSlideTitle.textContent = currNode.title;

    const isStandby = Boolean(state.standbyMode);
    quickStandbyBtn.textContent = isStandby ? "▶ Sair Espera" : "⏸ Espera OFF";
    quickStandbyBtn.className = `m-btn ${isStandby ? "amber-active" : ""}`;
    remoteStandbyToggleBtn.textContent = isStandby ? "▶ Espera ON" : "⏸ Espera OFF";
    remoteStandbyToggleBtn.className = `m-btn ${isStandby ? "amber-active" : ""}`;

    const pColor = state.speakerColor || "green";
    const pIcon = pColor === "red" ? "🔴" : pColor === "yellow" ? "🟡" : "🟢";
    livePacingBanner.className = `pacing-pill state-${pColor}`;
    livePacingText.textContent = `${pIcon} ${state.pacingAdvice || "Ritmo ideal"}`;
    ctrlPredictedTotal.textContent = `Prev ~${state.predictedTotalText || "14:00"}`;

    if (!state.presentationStarted) {
      quickConfirmPhaseBtn.textContent = `✅ Iniciar: Gabriel (07:00)`;
    } else if (state.pendingHandoffTo && SPEAKER_PHASES[state.pendingHandoffTo]) {
      const nextP = SPEAKER_PHASES[state.pendingHandoffTo];
      quickConfirmPhaseBtn.textContent = `🔔 Confirmar: ${nextP.shortName} (${formatSec(nextP.budgetSec)})`;
    } else if (phase.nextPhase && SPEAKER_PHASES[phase.nextPhase]) {
      const nextP = SPEAKER_PHASES[phase.nextPhase];
      quickConfirmPhaseBtn.textContent = `🔄 Trocar p/ ${nextP.shortName} (${formatSec(nextP.budgetSec)})`;
    } else {
      quickConfirmPhaseBtn.textContent = `🔄 Reiniciar Perguntas (04:00)`;
    }

    if (state.pendingHandoffTo && SPEAKER_PHASES[state.pendingHandoffTo]) {
      const pendingP = SPEAKER_PHASES[state.pendingHandoffTo];
      handoffConfirmBanner.style.display = "flex";
      handoffBannerTitle.textContent = `Entrada de ${pendingP.name} (${formatSec(pendingP.budgetSec)})`;
      bannerConfirmBtn.textContent = `✅ Confirmar ${pendingP.name} (${formatSec(pendingP.budgetSec)})`;
    } else {
      handoffConfirmBanner.style.display = "none";
    }

    closeRemoteModalBtn.style.display = activeModalId ? "inline-flex" : "none";

    // Graphic Trigger Cards + Spotlight Toggle
    triggersGridContainer.innerHTML = "";
    info.cards.forEach((cardInfo) => {
      const mData = INTERACTIVE_MODALS[cardInfo.id];
      if (!mData) return;

      const isActive = activeModalId === cardInfo.id;
      const isSpot = state.spotlightCardId === cardInfo.id;
      const cardEl = document.createElement("div");
      cardEl.className = `graphic-item-card ${isActive ? "is-live" : ""}`;

      const tabs = mData.tabs || [];
      let subtabsHtml = "";
      if (tabs.length > 1) {
        subtabsHtml = `<div class="subtab-pills-wrap">`;
        tabs.forEach((t, tIdx) => {
          const isTabActive = isActive && activeTabIdx === tIdx;
          subtabsHtml += `
            <button class="subtab-pill-btn ${isTabActive ? "active" : ""}" data-modal="${cardInfo.id}" data-tab="${tIdx}">
              <span>${t.label}</span>
              <span style="font-family:var(--font-mono); font-size:0.7rem; opacity:0.85;">${isTabActive ? "● NO AR" : `Aba ${tIdx + 1}`}</span>
            </button>
          `;
        });
        subtabsHtml += `</div>`;
      }

      cardEl.innerHTML = `
        <div class="graphic-header-row">
          <button class="graphic-header-btn" data-toggle-modal="${cardInfo.id}">
            <div style="display:flex; flex-direction:column; gap:2px;">
              <span style="font-family:var(--font-mono); font-size:0.68rem; font-weight:800; color:${isActive ? "#15803d" : "#64748b"};">
                ${isActive ? "🟢 EXIBINDO NA TELA DO PC" : `JANELA INTERATIVA [${cardInfo.hotkey}]`}
              </span>
              <span class="graphic-title-text">${cardInfo.label}</span>
            </div>
            <span class="graphic-action-pill">${isActive ? "✕ Fechar" : "Projetar"}</span>
          </button>
          <button class="spotlight-mini-btn ${isSpot ? "active" : ""}" data-spotlight="${cardInfo.id}" title="Destacar card no projetor sem abrir janela">🎯</button>
        </div>
        ${subtabsHtml}
      `;
      triggersGridContainer.appendChild(cardEl);
    });

    triggersGridContainer.querySelectorAll("[data-toggle-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-toggle-modal");
        if (syncBus.state.activeModalId === targetId) {
          navigateParallel(syncBus.state.slideIndex, null, 0);
        } else {
          navigateParallel(syncBus.state.slideIndex, targetId, 0);
        }
      });
    });

    triggersGridContainer.querySelectorAll("[data-spotlight]").forEach((btn) => {
      btn.addEventListener("click", () => toggleSpotlight(btn.getAttribute("data-spotlight")));
    });

    triggersGridContainer.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetModal = btn.getAttribute("data-modal");
        const targetTab = parseInt(btn.getAttribute("data-tab"), 10);
        navigateParallel(syncBus.state.slideIndex, targetModal, targetTab);
      });
    });

    // 4. View 2: Script & Tips
    notesSpeakerName.textContent = `🎙️ ${info.speaker}`;
    notesTargetTime.textContent = `⏱️ Meta: ${info.timeText}`;
    notesObjective.textContent = info.objective;
    nodeSpecificTipsList.innerHTML = (currNode.tips || []).map((t) => `
      <div class="script-bullet-card cue-tip">💡 ${t}</div>
    `).join("");
    notesBulletsList.innerHTML = info.bullets.map((b) => `
      <div class="script-bullet-card">${b}</div>
    `).join("");

    // 5. View 3: 20 Slides & 37 Linked Nodes
    phaseButtonsGrid.querySelectorAll("[data-confirm-phase]").forEach((btn) => {
      const pKey = btn.getAttribute("data-confirm-phase");
      btn.classList.toggle("active", state.presentationStarted && state.speakerPhase === pKey);
    });

    slidesListContainer.innerHTML = "";
    for (let i = 1; i <= totalSlides; i++) {
      const idx = i - 1;
      const sInfo = SLIDE_SPEAKER_DATA[i];
      const row = document.createElement("div");
      row.className = `slide-list-card ${idx === (state.slideIndex || 0) ? "active" : ""}`;
      row.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:2px;">
          <span style="font-family:var(--font-mono); font-size:0.7rem; font-weight:800; color:${sInfo.speakerKey === "gabriel" ? "#15803d" : "#4338ca"};">
            SLIDE ${String(i).padStart(2, "0")} • ${sInfo.descriptorLabel} • ${sInfo.speaker.split(" ")[0]}
          </span>
          <span style="font-size:0.9rem; font-weight:700; color:var(--text-main);">${sInfo.shortTitle}</span>
        </div>
        <span class="m-badge">${sInfo.timeText}</span>
      `;
      row.addEventListener("click", () => {
        navigateParallel(idx, null, 0);
        switchTab("viewControl");
      });
      slidesListContainer.appendChild(row);
    }

    linkedNodesFullList.innerHTML = "";
    PRESENTATION_LINKED_LIST.nodes.forEach((node, nIdx) => {
      const isCurr = node.index === currNode.index;
      const nRow = document.createElement("div");
      nRow.className = `slide-list-card ${isCurr ? "active" : ""}`;
      nRow.style.padding = "9px 12px";
      nRow.innerHTML = `
        <div style="display:flex; align-items:center; gap:9px;">
          <span style="font-family:var(--font-mono); font-size:0.74rem; font-weight:800; color:var(--brand-emerald);">${String(nIdx + 1).padStart(2, "0")}</span>
          <span style="font-size:0.84rem; font-weight:700; color:var(--text-main);">${node.title}</span>
        </div>
        <span style="font-family:var(--font-mono); font-size:0.7rem; color:var(--text-dim);">${isCurr ? "● ATUAL" : "Ir →"}</span>
      `;
      nRow.addEventListener("click", () => {
        goToLinkedNode(node);
        switchTab("viewControl");
      });
      linkedNodesFullList.appendChild(nRow);
    });

    // 6. View 4: Remote Settings
    remoteTipsToggleBtn.textContent = state.showProjectorTips !== false ? "💡 Dicas ON" : "🙈 Dicas OFF";
  }

  closeRemoteModalBtn.addEventListener("click", () => navigateParallel(syncBus.state.slideIndex, null, 0));

  remoteTipsToggleBtn.addEventListener("click", () => {
    syncBus.vibrate(14);
    syncBus.updateState({ showProjectorTips: syncBus.state.showProjectorTips === false });
  });

  remoteFontDecBtn.addEventListener("click", () => {
    syncBus.vibrate(14);
    const nextScale = Math.max(0.82, +((syncBus.state.fontScale || 1.0) - 0.06).toFixed(2));
    syncBus.updateState({ fontScale: nextScale });
  });

  remoteFontIncBtn.addEventListener("click", () => {
    syncBus.vibrate(14);
    const nextScale = Math.min(1.24, +((syncBus.state.fontScale || 1.0) + 0.06).toFixed(2));
    syncBus.updateState({ fontScale: nextScale });
  });

  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.key === "ArrowRight") { e.preventDefault(); stepLinearNext(); return; }
    if (e.key === "ArrowLeft") { e.preventDefault(); stepLinearPrev(); return; }
    if (e.key === "Escape" && syncBus.state.activeModalId) {
      e.preventDefault();
      navigateParallel(syncBus.state.slideIndex, null, 0);
    }
  });

  syncBus.onStateChange(() => renderAllUI());
  renderAllUI();
});
