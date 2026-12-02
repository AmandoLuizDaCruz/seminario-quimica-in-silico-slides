/**
 * ============================================================================
 * SEMINÁRIO DE QUÍMICA TEÓRICA — IFSULDEMINAS CAMPUS POÇOS DE CALDAS
 * Artigo: "Haverá Espaço para o Humano na Era da Química In Silico?"
 * Autores: Jorge G. de Candido e Rochele de Q. Loguercio (Quím. Nova, 2023)
 * Equipe: Gabriel De Mello (Slides 1-10) & Amando Luiz da Cruz (Slides 11-20)
 *
 * Shared Data, Interactive Light-Mode SVG Diagrams, Doubly Linked List,
 * Predictive Pacing Engine & Real-Time LAN Sync Bus (AndroidHost + SSE + HTTP)
 * ============================================================================
 */

class QuimicaSyncBus {
  constructor(role) {
    this.role = role; // 'controller' | 'projector'
    this.projectorWindow = null;
    this.channel = null;
    this.eventSource = null;
    this.listeners = [];
    this.serverInfoListeners = [];
    this.storageKey = "quimica_insilico_sync_v1";
    this.lastAppliedTimestamp = 0;

    this.serverInfo = {
      isAndroidApp: Boolean(window.AndroidHost),
      primaryUrl: window.location.origin !== "null" && !window.location.origin.startsWith("file")
        ? window.location.origin
        : "http://192.168.0.100:8080",
      urls: [],
      port: 8080,
      connectedClients: 0
    };

    // Light-Mode Only (Daylight Crisp) Presentation State
    this.state = {
      slideIndex: 0,            // 0 to 19 (20 Slides)
      activeModalId: null,      // e.g. 's4-funil', 's8-figuras', or null
      activeModalTabIdx: 0,     // 0, 1...
      spotlightCardId: null,    // Remote laser/card highlight ID on projector
      standbyMode: false,       // Remote standby cover overlay on projector
      linearNodeIndex: 0,       // Pointer in PRESENTATION_LINKED_LIST
      presentationStarted: false,
      speakerPhase: "gabriel",  // 'gabriel' | 'amando' | 'perguntas'
      pendingHandoffTo: null,
      generalElapsedSec: 0,     // Ascending overall timer (00:00 -> 14:00+4:00)
      speakerRemainingSec: 420, // Descending timer for current speaker (07:00)
      generalColor: "green",
      speakerColor: "green",
      pacingAdvice: "Aguardando confirmação de início",
      predictedTotalText: "14:00",
      showProjectorTips: true,
      fontScale: 1.0,
      timestamp: Date.now()
    };

    this._initChannels();
  }

  _initChannels() {
    if (window.AndroidHost) {
      this._refreshAndroidServerInfo();
      setInterval(() => this._refreshAndroidServerInfo(), 1500);
    } else if (window.location.protocol.startsWith("http")) {
      this._initLanNetworkSync();
    }

    if ("BroadcastChannel" in window) {
      try {
        this.channel = new BroadcastChannel("quimica_insilico_channel_v1");
        this.channel.onmessage = (event) => {
          if (event.data && event.data.type === "STATE_UPDATE") {
            this._applyIncomingState(event.data.payload);
          } else if (event.data && event.data.type === "PROJECTOR_READY" && this.role === "controller") {
            this.broadcastState();
          }
        };
      } catch (e) {}
    }

    window.addEventListener("message", (event) => {
      if (!event.data || typeof event.data !== "object") return;
      if (event.data.type === "STATE_UPDATE") {
        this._applyIncomingState(event.data.payload);
      } else if (event.data.type === "PROJECTOR_READY" && this.role === "controller") {
        this.broadcastState();
      }
    });

    window.addEventListener("storage", (event) => {
      if (event.key === this.storageKey && event.newValue) {
        try {
          this._applyIncomingState(JSON.parse(event.newValue));
        } catch (e) {}
      }
    });

    try {
      const saved = localStorage.getItem(this.storageKey);
      if (saved) {
        this.state = { ...this.state, ...JSON.parse(saved) };
      }
    } catch (e) {}

    if (window.AndroidHost && this.role === "controller") {
      try {
        window.AndroidHost.pushState(JSON.stringify(this.state));
      } catch (e) {}
    }
  }

  _refreshAndroidServerInfo() {
    if (!window.AndroidHost) return;
    try {
      const raw = window.AndroidHost.getServerInfo();
      if (raw) {
        const info = JSON.parse(raw);
        this.serverInfo = {
          isAndroidApp: true,
          primaryUrl: info.primaryUrl || "http://127.0.0.1:8080",
          urls: info.urls || [],
          port: info.port || 8080,
          connectedClients: info.connectedClients || 0
        };
        this.serverInfoListeners.forEach((cb) => cb(this.serverInfo));
      }
    } catch (e) {}
  }

  _initLanNetworkSync() {
    if (this.role === "projector") {
      if ("EventSource" in window) {
        try {
          this.eventSource = new EventSource("/api/events");
          this.eventSource.onmessage = (e) => {
            if (e.data) {
              try {
                this._applyIncomingState(JSON.parse(e.data));
              } catch (err) {}
            }
          };
        } catch (e) {}
      }

      const fetchState = () => {
        fetch("/api/state", { cache: "no-store" })
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (data && data.timestamp) {
              this._applyIncomingState(data);
            }
          })
          .catch(() => {});
      };
      fetchState();
      setInterval(fetchState, 450);
    } else if (this.role === "controller") {
      const pollInfo = () => {
        fetch("/api/info", { cache: "no-store" })
          .then((r) => (r.ok ? r.json() : null))
          .then((info) => {
            if (info) {
              this.serverInfo = {
                isAndroidApp: false,
                primaryUrl: info.primaryUrl || window.location.origin,
                urls: info.urls || [window.location.origin],
                port: info.port || 8080,
                connectedClients: info.connectedClients || 0
              };
              this.serverInfoListeners.forEach((cb) => cb(this.serverInfo));
            }
          })
          .catch(() => {});
      };
      pollInfo();
      setInterval(pollInfo, 1500);
    }
  }

  vibrate(ms = 22) {
    if (window.AndroidHost && window.AndroidHost.vibrate) {
      try {
        window.AndroidHost.vibrate(ms);
        return;
      } catch (e) {}
    }
    if (navigator.vibrate) {
      try { navigator.vibrate(ms); } catch (e) {}
    }
  }

  updateState(partial) {
    this.state = {
      ...this.state,
      ...partial,
      timestamp: Date.now()
    };
    this.lastAppliedTimestamp = this.state.timestamp;
    this.broadcastState();
    this._emit(this.state);
  }

  broadcastState() {
    const stateJson = JSON.stringify(this.state);
    if (window.AndroidHost && window.AndroidHost.pushState) {
      try { window.AndroidHost.pushState(stateJson); } catch (e) {}
    } else if (this.role === "controller" && window.location.protocol.startsWith("http")) {
      fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: stateJson
      }).catch(() => {});
    }

    const msg = { type: "STATE_UPDATE", payload: this.state };
    if (this.projectorWindow && !this.projectorWindow.closed) {
      try { this.projectorWindow.postMessage(msg, "*"); } catch (e) {}
    }
    if (this.channel) {
      try { this.channel.postMessage(msg); } catch (e) {}
    }
    try { localStorage.setItem(this.storageKey, stateJson); } catch (e) {}
  }

  _applyIncomingState(newState) {
    if (!newState) return;
    if (newState.timestamp && newState.timestamp < this.lastAppliedTimestamp) return;
    this.lastAppliedTimestamp = newState.timestamp || Date.now();
    this.state = { ...this.state, ...newState };
    this._emit(this.state);
  }

  onStateChange(cb) {
    this.listeners.push(cb);
  }

  onServerInfoChange(cb) {
    this.serverInfoListeners.push(cb);
    cb(this.serverInfo);
  }

  _emit(state) {
    this.listeners.forEach((cb) => cb(state));
  }
}

/* ============================================================================
   SPEAKER PHASES (2 PRESENTERS + Q&A = 18:00 TOTAL)
   ============================================================================ */
const SPEAKER_PHASES = {
  gabriel: {
    key: "gabriel",
    name: "Gabriel De Mello",
    shortName: "GABRIEL",
    slidesLabel: "Slides 01–10",
    budgetSec: 420, // 07:00
    nextPhase: "amando"
  },
  amando: {
    key: "amando",
    name: "Amando Luiz da Cruz",
    shortName: "AMANDO",
    slidesLabel: "Slides 11–20",
    budgetSec: 420, // 07:00
    nextPhase: "perguntas"
  },
  perguntas: {
    key: "perguntas",
    name: "Perguntas & Debate",
    shortName: "PERGUNTAS",
    slidesLabel: "Defesa Oral",
    budgetSec: 240, // 04:00
    nextPhase: null
  }
};

/* ============================================================================
   MANDATORY DESCRIPTORS FROM PROFESSOR'S RULES (ITEM i)
   ============================================================================ */
const SECTION_DESCRIPTORS = [
  { key: "capa", label: "Capa" },
  { key: "introducao", label: "Introdução" },
  { key: "objetivo", label: "Objetivo" },
  { key: "metodologia", label: "Metodologia" },
  { key: "resultados", label: "Resultados" },
  { key: "discussao", label: "Discussão" },
  { key: "conclusao", label: "Conclusão" },
  { key: "referencias", label: "Fontes" }
];

/* ============================================================================
   20 SLIDES — COMPLETE SPEAKER SCRIPTS & OPERATOR GUIDANCE
   ============================================================================ */
const SLIDE_SPEAKER_DATA = {
  1: {
    title: "Slide 01 — Capa Oficial (IFSULDEMINAS)",
    shortTitle: "Capa Oficial",
    descriptorKey: "capa",
    descriptorLabel: "Capa Institucional",
    speaker: "Gabriel De Mello",
    speakerKey: "gabriel",
    timeText: "0 min 30 s",
    durationSec: 30,
    objective: "Apresentar o grupo, o curso, o artigo de Química Nova (2023) e engajar a turma na provocação central do título.",
    bullets: [
      "<strong>Abertura segura:</strong> cumprimentar o professor e a turma de Engenharia da Computação, apresentando a dupla (Gabriel De Mello e Amando Luiz da Cruz).",
      "<strong>Contexto da fonte:</strong> o ensaio escolhido foi publicado na revista <em>Química Nova</em> (2023) por Jorge G. de Candido e Rochele de Q. Loguercio, da UFRGS.",
      "<strong>Gancho inicial:</strong> destacar a pergunta provocadora do título — na era em que a Química migra da vidraria para o silício, qual espaço resta para o humano?"
    ],
    cards: [
      { id: "s1-ficha", hotkey: "A", label: "Ficha Técnica do Artigo & Mapa dos 20 Slides" }
    ]
  },
  2: {
    title: "Slide 02 — Introdução do Assunto",
    shortTitle: "Introdução",
    descriptorKey: "introducao",
    descriptorLabel: "Introdução do Assunto",
    speaker: "Gabriel De Mello",
    speakerKey: "gabriel",
    timeText: "0 min 40 s",
    durationSec: 40,
    objective: "Contextualizar o avanço da Inteligência Artificial e da Automação na Química, na ciência e no cotidiano.",
    bullets: [
      "<strong>Ponto de partida:</strong> a mobilização do texto nasce da lista da IUPAC com as <em>Top 10 Tecnologias Emergentes na Química</em>.",
      "<strong>Abrangência transversal:</strong> a IA não entra apenas nos laboratórios químicos, mas transforma a medicina, a educação e a própria subjetividade humana.",
      "<strong>Foco crítico:</strong> o artigo investiga o que significa caminhar para uma 'vida in silico' e os pontos de inflexão na educação em ciências."
    ],
    cards: [
      { id: "s2-dispersao", hotkey: "A", label: "Mapa: Ponto de Dispersão IUPAC & 3 Eixos" }
    ]
  },
  3: {
    title: "Slide 03 — Objetivo do Trabalho",
    shortTitle: "Objetivo",
    descriptorKey: "objetivo",
    descriptorLabel: "Objetivo do Trabalho",
    speaker: "Gabriel De Mello",
    speakerKey: "gabriel",
    timeText: "0 min 30 s",
    durationSec: 30,
    objective: "Deixar cristalino o objetivo central dos autores e o contraste entre o entusiasmo técnico e o questionamento ético.",
    bullets: [
      "<strong>Objetivo explícito:</strong> problematizar o impacto das novas tecnologias (IA e Automação) sobre os sujeitos da ciência — em especial na Química — na 4ª Revolução Industrial.",
      "<strong>Inversão histórica:</strong> em 2007 acreditava-se que o software 'dificilmente substituiria o especialista'; em 2023, o artigo mostra a inversão dessa crença.",
      "<strong>Postura do ensaio:</strong> não é rejeitar a tecnologia, mas questionar seus efeitos éticos, sociais e formativos."
    ],
    cards: [
      { id: "s3-inversao", hotkey: "A", label: "Contraste: 2007 vs. 2023 & Escopo do Ensaio" }
    ]
  },
  4: {
    title: "Slide 04 — Metodologia I: Busca Exploratória na SciELO",
    shortTitle: "Metodologia I (SciELO)",
    descriptorKey: "metodologia",
    descriptorLabel: "Metodologia (1/2)",
    speaker: "Gabriel De Mello",
    speakerKey: "gabriel",
    timeText: "0 min 45 s",
    durationSec: 45,
    objective: "Mostrar com números exatos como os autores mapearam a literatura na SciELO e por que a IA fica 'invisível' na Química.",
    bullets: [
      "<strong>Busca combinada:</strong> ao pesquisar <em>Artificial Intelligence</em> + <em>Chemistry</em> em inglês na SciELO, surgiu <strong>apenas 1 artigo (de 2007)</strong>, de Stefani et al.",
      "<strong>Funil ampliado:</strong> buscando só <em>Artificial Intelligence</em>, vieram <strong>934 resultados</strong> → filtrados para ciências/engenharia restaram <strong>139 artigos</strong> → apenas <strong>4 tinham visão crítica</strong> (3 de Alexandre Quaresma e 1 de Pereira & Botelho).",
      "<strong>Motivo da invisibilidade:</strong> na Química, as tecnologias já estão tão naturalizadas que aparecem pelo nome do software ou equipamento, e não como processo <em>computer-assisted</em>."
    ],
    cards: [
      { id: "s4-funil", hotkey: "A", label: "Funil Bibliométrico SciELO (934 → 139 → 4 vs. 1)" }
    ]
  },
  5: {
    title: "Slide 05 — Metodologia II: Arquivização Foucaultiana",
    shortTitle: "Metodologia II (Foucault)",
    descriptorKey: "metodologia",
    descriptorLabel: "Metodologia (2/2)",
    speaker: "Gabriel De Mello",
    speakerKey: "gabriel",
    timeText: "0 min 45 s",
    durationSec: 45,
    objective: "Explicar o segundo movimento metodológico: a montagem do 'arquivo' sob referencial de Foucault, Deleuze, Sibilia e Aquino.",
    bullets: [
      "<strong>Alargamento das fontes:</strong> como a base acadêmica isolada era restrita, os autores incluíram editais de fomento, sites tecnológicos, notícias e documentos da IUPAC e do MCTI.",
      "<strong>Metáfora química de Foucault:</strong> em <em>A Arqueologia do Saber</em>, o enunciado está para o discurso assim como o <strong>átomo</strong> está para a química — só ganha sentido em rede.",
      "<strong>Arquivização (Aquino):</strong> cruzar o eixo <em>serial</em> (conjunto de documentos no tempo) com o <em>acontecimental</em> (marcos e rupturas), articulando Foucault, Deleuze e Paula Sibilia."
    ],
    cards: [
      { id: "s5-arquivo", hotkey: "A", label: "Esquema: Arquivização Serial × Acontecimental" }
    ]
  },
  6: {
    title: "Slide 06 — Alvorecer da Indústria 4.0: IUPAC & MCTI",
    shortTitle: "IUPAC & MCTI",
    descriptorKey: "resultados",
    descriptorLabel: "Resultados (1/4)",
    speaker: "Gabriel De Mello",
    speakerKey: "gabriel",
    timeText: "0 min 45 s",
    durationSec: 45,
    objective: "Demonstrar o alinhamento institucional entre a química global (IUPAC) e a política científica brasileira (Portaria MCTI nº 5109).",
    bullets: [
      "<strong>Centenário da IUPAC (2019–2020):</strong> iniciativa de Javier Garcia-Martinez detalhada por Gomollón-Bel elege tecnologias entre invenção de lab e escala comercial; em 2020, <strong>IA aplicada à Química</strong> entra no Top 10.",
      "<strong>Portaria MCTI nº 5109 (16/08/2021):</strong> prioriza recursos para 2021–2023 em 5 <em>Tecnologias Habilitadoras</em>: IA, IoT, Materiais Avançados, Biotecnologia e Nanotecnologia.",
      "<strong>Convergência:</strong> tanto a academia internacional quanto o Estado brasileiro convocam a Química para acelerar a Indústria 4.0."
    ],
    cards: [
      { id: "s6-quadro1", hotkey: "A", label: "Quadro 1 Completo IUPAC (2019/2020) & Portaria MCTI" }
    ]
  },
  7: {
    title: "Slide 07 — Raízes Históricas: Turing, McCarthy & DENDRAL",
    shortTitle: "História & DENDRAL",
    descriptorKey: "resultados",
    descriptorLabel: "Resultados (2/4)",
    speaker: "Gabriel De Mello",
    speakerKey: "gabriel",
    timeText: "0 min 40 s",
    durationSec: 40,
    objective: "Traçar a linhagem histórica da IA até sua primeira aplicação pioneira na Química Orgânica (Projeto DENDRAL, 1965).",
    bullets: [
      "<strong>1950 — Alan Turing:</strong> publica <em>As Máquinas Podem Pensar?</em>, propondo aprendizagem por imitação em tarefas intelectuais.",
      "<strong>1956 — John McCarthy:</strong> cunha o termo <em>Inteligência Artificial</em> no simpósio interdisciplinar de Dartmouth College.",
      "<strong>1965 — Projeto DENDRAL (Stanford):</strong> marco pioneiro na Química — elucidava estruturas orgânicas desconhecidas usando dados de um único espectrômetro de massa, descendo a tecnologia das 'torres de marfim'."
    ],
    cards: [
      { id: "s7-dendral", hotkey: "A", label: "Linha do Tempo IA (1950–1965) & DENDRAL" }
    ]
  },
  8: {
    title: "Slide 08 — Ciência dos Dados: IA, ML, DL, IoT & Big Data",
    shortTitle: "Ciência dos Dados",
    descriptorKey: "resultados",
    descriptorLabel: "Resultados (3/4)",
    speaker: "Gabriel De Mello",
    speakerKey: "gabriel",
    timeText: "0 min 55 s",
    durationSec: 55,
    objective: "Explicar com precisão conceitual as Figuras 1 e 2 do artigo: Ciência dos Dados, 3 tipos de Machine Learning e Deep Learning.",
    bullets: [
      "<strong>Figura 1 (Ciência dos Dados):</strong> Sebastian Thrun propõe chamar IA de Ciência dos Dados — interseção de <strong>Química (área) + Computação + Matemática/Estatística</strong>.",
      "<strong>Figura 2 (Arquitetura):</strong> <strong>IoT</strong> captura dados, <strong>Big Data</strong> (5 Vs: volume, velocidade, variedade, veracidade, valor) processa, alimentando <strong>ML</strong> (<em>Supervisionado, Não Supervisionado e por Reforço</em>) e <strong>Deep Learning</strong> (redes neurais; ex.: Facebook faz 4,5 bi de traduções/dia).",
      "<strong>Salto cognitivo (Rouhiainen):</strong> enquanto o humano <em>lineariza</em> informações, a IA produz e cruza dados de modo <em>exponencial</em>."
    ],
    cards: [
      { id: "s8-figuras", hotkey: "A", label: "Figura 1 (Venn) & Figura 2 (Arquitetura IA/ML/DL)" }
    ]
  },
  9: {
    title: "Slide 09 — O Emblemático Ano de 2019: COVID-19 e In Silico",
    shortTitle: "COVID-19 & In Silico",
    descriptorKey: "resultados",
    descriptorLabel: "Resultados (4/4)",
    speaker: "Gabriel De Mello",
    speakerKey: "gabriel",
    timeText: "0 min 45 s",
    durationSec: 45,
    objective: "Definir precisamente o termo 'in silico', mostrar o papel decisivo da pandemia de COVID-19 e apresentar a Quimioinformática.",
    bullets: [
      "<strong>COVID-19 (>3 milhões de mortes):</strong> mobilização global acelerou o compartilhamento de códigos genéticos, modelagem de proteínas e vacinologia apoiada por IA e simulações virtuais.",
      "<strong>Tríade experimental:</strong> <em>In vivo</em> (no organismo), <em>In vitro</em> (fora do corpo, no laboratório) e <strong><em>In silico</em></strong> (ensaios computacionais/virtuais).",
      "<strong>Quimioinformática no Brasil:</strong> disciplinas de quimiometria e química computacional, dinâmica molecular, estudos <strong>QSAR</strong> (predição físico-química/toxicológica) e <strong>retrossíntese</strong> planejada por IA."
    ],
    cards: [
      { id: "s9-insilico", hotkey: "A", label: "Tríade In Vivo/In Vitro/In Silico & Quimioinformática" }
    ]
  },
  10: {
    title: "Slide 10 — Automação Laboratorial: Robô-Químico de Liverpool",
    shortTitle: "Robô-Químico",
    descriptorKey: "discussao",
    descriptorLabel: "Discussão (1/6)",
    speaker: "Gabriel De Mello",
    speakerKey: "gabriel",
    timeText: "0 min 45 s",
    durationSec: 45,
    objective: "Apresentar o caso emblemático da Universidade de Liverpool (Nature, 2020) e fazer a passagem de bastão para Amando.",
    bullets: [
      "<strong>Plataforma móvel autônoma (Liverpool):</strong> pesa reagentes, purga atmosfera inerte, sonica, conduz fotocatálise UV e leva amostras ao cromatógrafo — operando <strong>21h/dia, inclusive no escuro</strong>.",
      "<strong>Escala incomparável:</strong> faz até <strong>100 experimentos/dia</strong> (16 frascos/corrida); via análise multivariada (pH, efeito iônico, UV), achou condições ótimas em apenas <strong>22 ensaios</strong>!",
      "<strong>Passagem para o Amando:</strong> o químico humano vira um 'programador de sistema' (também visto no MIT). Agora o Amando mostra como isso se estende a outros setores, aos paradigmas científicos e ao debate ético!"
    ],
    cards: [
      { id: "s10-robo", hotkey: "A", label: "Painel Completo: Robô-Químico de Liverpool & MIT" }
    ]
  },
  11: {
    title: "Slide 11 — IA na Sustentabilidade, Agricultura e Medicina",
    shortTitle: "Sustentabilidade & Saúde",
    descriptorKey: "discussao",
    descriptorLabel: "Discussão (2/6)",
    speaker: "Amando Luiz da Cruz",
    speakerKey: "amando",
    timeText: "0 min 45 s",
    durationSec: 45,
    objective: "Conectar a Química Verde aos impactos práticos da IA na agricultura sustentável e na medicina pública brasileira.",
    bullets: [
      "<strong>Química Sustentável (Leonard et al.):</strong> ao otimizar rotas sintéticas com IA, reduz-se intrinsecamente a geração de resíduos, integrando processos mais limpos.",
      "<strong>Agricultura Sustentável (Inês Russo, 2020):</strong> IA atua nos 3 eixos — <em>ambiental</em> (menos pesticidas/poluição), <em>social</em> (conhecimento técnico) e <em>econômico</em> (gestão/produtividade).",
      "<strong>Medicina & Robô Da Vinci (Lobo / Fiocruz):</strong> combate desinformação em consultas, exige currículos com Big Data; o robô-cirurgião <strong>Da Vinci</strong> fez <strong>>5.000 cirurgias em 10 anos no Brasil</strong> (contra ~200/ano de um médico humano)."
    ],
    cards: [
      { id: "s11-setores", hotkey: "A", label: "3 Eixos Agrícolas (Russo) & Da Vinci vs. Humano" }
    ]
  },
  12: {
    title: "Slide 12 — 4 Paradigmas da Ciência & Engenharia Química",
    shortTitle: "4 Paradigmas",
    descriptorKey: "discussao",
    descriptorLabel: "Discussão (3/6)",
    speaker: "Amando Luiz da Cruz",
    speakerKey: "amando",
    timeText: "0 min 45 s",
    durationSec: 45,
    objective: "Apresentar a evolução histórica em 4 paradigmas científicos, os 3 momentos da Engenharia Química e a máxima de Meredig.",
    bullets: [
      "<strong>Aprendizado indutivo:</strong> tanto a Química quanto a IA constroem conhecimento a partir de grandes volumes de dados experimentais.",
      "<strong>4 Paradigmas (Álvarez-Borroto):</strong> 1º Empírico-experimental → 2º Teórico (1600) → 3º Computacional (1950) → <strong>4º Ciência dos Dados (2000+)</strong>.",
      "<strong>Engenharia Química & Meredig (2019):</strong> da pré-ciência e Operações Unitárias à <em>Ciberindústria 4.0</em> — currículos exigem <strong>programação</strong>; afinal, <em>'ML não deslocará cientistas, mas cientistas que usam ML deslocarão os que não usam'</em>."
    ],
    cards: [
      { id: "s12-paradigmas", hotkey: "A", label: "Escada dos 4 Paradigmas & Ciberindústria 4.0" }
    ]
  },
  13: {
    title: "Slide 13 — Marco Ético, UNESCO e a Divisão Digital",
    shortTitle: "Marco Ético UNESCO",
    descriptorKey: "discussao",
    descriptorLabel: "Discussão (4/6)",
    speaker: "Amando Luiz da Cruz",
    speakerKey: "amando",
    timeText: "0 min 40 s",
    durationSec: 40,
    objective: "Introduzir a virada crítica do artigo: a urgência ética da UNESCO, a divisão digital e o descarte de profissões.",
    bullets: [
      "<strong>Além do ufanismo:</strong> a narrativa de que a IA apenas 'facilita' a vida esconde impactos socioeconômicos, culturais e epistêmicos profundos.",
      "<strong>UNESCO (Marlova Noleto):</strong> urge um marco ético <em>centrado no sujeito</em> diante da <strong>divisão digital</strong> (falta de acesso, equipamentos e alfabetização digital) agravada pela COVID-19.",
      "<strong>Prospecção de Caruso (2021):</strong> enquanto certas profissões são incentivadas, atividades manuais e técnicas perdem relevância ou entram em descarte, exigindo reciclagem contínua."
    ],
    cards: [
      { id: "s13-unesco", hotkey: "A", label: "Tripé Ético UNESCO & Divisão Digital" }
    ]
  },
  14: {
    title: "Slide 14 — 4 Revoluções Industriais: Bônus vs. Ônus",
    shortTitle: "Revoluções: Bônus×Ônus",
    descriptorKey: "discussao",
    descriptorLabel: "Discussão (5/6)",
    speaker: "Amando Luiz da Cruz",
    speakerKey: "amando",
    timeText: "0 min 45 s",
    durationSec: 45,
    objective: "Comparar as 4 Revoluções Industriais e problematizar a passagem da tecnologia 'serva' para 'senhoria' num mundo pós-humano.",
    bullets: [
      "<strong>Linha histórica:</strong> 1ª Vapor (maquinização) → 2ª Eletricidade (industrialização) → 3ª Computador (automação com controle humano) → <strong>4ª Indústria 4.0 (máquinas potencialmente autônomas)</strong>.",
      "<strong>Bônus tecnológico:</strong> substituição em tarefas perigosas, captura de CO₂, reciclagem de efluentes, materiais biodegradáveis e economia energética.",
      "<strong>Ônus histórico:</strong> intoxicação ambiental, precarização, descartabilidade profissional — a tecnologia, antes a serviço do humano, passa a agir como sua <em>senhoria</em>."
    ],
    cards: [
      { id: "s14-revolucoes", hotkey: "A", label: "4 Revoluções Industriais & Balança Bônus × Ônus" }
    ]
  },
  15: {
    title: "Slide 15 — Ponto de Inflexão 1: Subjetividades & Tecnossomo",
    shortTitle: "Inflexão 1: Subjetividades",
    descriptorKey: "discussao",
    descriptorLabel: "Discussão (6/6)",
    speaker: "Amando Luiz da Cruz",
    speakerKey: "amando",
    timeText: "0 min 45 s",
    durationSec: 45,
    objective: "Analisar o primeiro grande ponto de inflexão do artigo: como o neoliberalismo e os algoritmos moldam corpos e desejos.",
    bullets: [
      "<strong>Corpo obsoleto (Paula Sibilia, Latour, Stengers, Serres):</strong> o modelo neoliberal promove uma <em>atualização tecnológica permanente (upgrade)</em> na qual o corpo orgânico parece sempre defasado.",
      "<strong>Conceito de 'Tecnossomo':</strong> substitui simbolicamente o cromossomo biológico como elemento constitutivo do humano tecnológico, retroalimentando o mercado.",
      "<strong>Império dos algoritmos (Bernardi & Barbieri):</strong> dados capturam tempo, espaço e desejo para moldar escolhas. Diante da máquina: <em>subserviência, sobrevivência ou potência?</em>"
    ],
    cards: [
      { id: "s15-subjetividade", hotkey: "A", label: "Ciclo do Tecnossomo & Captura Algorítmica" }
    ]
  },
  16: {
    title: "Slide 16 — Ponto de Inflexão 2: Sociedades de Controle",
    shortTitle: "Inflexão 2: Sociedades",
    descriptorKey: "discussao",
    descriptorLabel: "Discussão — Inflexões",
    speaker: "Amando Luiz da Cruz",
    speakerKey: "amando",
    timeText: "0 min 45 s",
    durationSec: 45,
    objective: "Explicar a transição de Foucault e Gilles Deleuze da Sociedade Disciplinar para a Sociedade de Controle e suas máquinas.",
    bullets: [
      "<strong>Crise do confinamento (Deleuze):</strong> a Sociedade Disciplinar (séc. XVIII–XX, baseada em muros: escola, fábrica, hospital, prisão) agoniza após a 2ª Guerra Mundial.",
      "<strong>Sociedade de Controle:</strong> opera por <em>controle contínuo e comunicação instantânea</em> — não é uma instituição física, mas 'um gás que preenche todos os espaços' (empresas, universidades abertas).",
      "<strong>Máquinas e agenciamentos:</strong> Soberania (máquinas simples) → Disciplina (energéticas) → <strong>Controle (cibernéticas e computadores)</strong>. Nem otimismo ingênuo nem pessimismo: analisar onde estão liberações e sujeições."
    ],
    cards: [
      { id: "s16-deleuze", hotkey: "A", label: "Matriz Deleuze: Disciplinar vs. Controle & Máquinas" }
    ]
  },
  17: {
    title: "Slide 17 — Ponto de Inflexão 3: Conhecimento e Necrodocência",
    shortTitle: "Inflexão 3: Conhecimento",
    descriptorKey: "discussao",
    descriptorLabel: "Discussão — Inflexões",
    speaker: "Amando Luiz da Cruz",
    speakerKey: "amando",
    timeText: "0 min 45 s",
    durationSec: 45,
    objective: "Discutir os efeitos da algoritmização na educação básica, na ciência e o conceito crítico de 'necrodocência'.",
    bullets: [
      "<strong>Racionalidade neoliberal no ensino:</strong> políticas curriculares, mídia e gestão escolar passam a subordinar a produção de conhecimento a um eixo puramente econômico.",
      "<strong>Robotização vs. Mediação:</strong> quando a IA invade o ensino não como suporte mediador, mas tomando o lugar do professor e das relações intersubjetivas, fragmenta os sujeitos.",
      "<strong>'Necrodocência' (Silva & Loguercio, 2021):</strong> meritocracia, cobrança excessiva e (des)informação deslocam o docente como produtor de saber para as margens da sociedade."
    ],
    cards: [
      { id: "s17-necrodocencia", hotkey: "A", label: "Circuito da Necrodocência & (Des)informação" }
    ]
  },
  18: {
    title: "Slide 18 — Síntese dos Resultados da Revisão",
    shortTitle: "Síntese dos Resultados",
    descriptorKey: "resultados",
    descriptorLabel: "Síntese dos Resultados",
    speaker: "Amando Luiz da Cruz",
    speakerKey: "amando",
    timeText: "0 min 40 s",
    durationSec: 40,
    objective: "Consolidar de forma objetiva os principais achados que respondem à revisão bibliográfica e documental do artigo.",
    bullets: [
      "<strong>Achado 1 (Lacuna Crítica):</strong> apenas 1 artigo combinando IA + Química na SciELO e só 4 críticos dentre 139 — a IA está naturalizada e pouco problematizada.",
      "<strong>Achado 2 (Potência Real):</strong> Química <em>in silico</em>, Quimioinformática, QSAR, vacinas COVID-19 e robôs autônomos (Liverpool/MIT) aceleram ciência e sustentabilidade.",
      "<strong>Achado 3 (Tensão Ética):</strong> os 3 eixos de inflexão (Subjetividades, Sociedades, Conhecimentos) mostram que o risco não é a máquina em si, mas a expropriação e exclusão humana."
    ],
    cards: [
      { id: "s18-sintese", hotkey: "A", label: "Mapa Consolidado: 4 Achados & 3 Inflexões" }
    ]
  },
  19: {
    title: "Slide 19 — Conclusão e Considerações Finais",
    shortTitle: "Conclusão",
    descriptorKey: "conclusao",
    descriptorLabel: "Conclusão",
    speaker: "Amando Luiz da Cruz",
    speakerKey: "amando",
    timeText: "0 min 45 s",
    durationSec: 45,
    objective: "Fechar respondendo à pergunta do título com rigor conceitual: pausa reflexiva, regulação e o lugar do humano na Química.",
    bullets: [
      "<strong>Do in vitro ao in silico:</strong> estamos sendo gradualmente aliciados dos modos artesanais/manuais para plataformas automatizadas e em nuvem, sob risco de expropriação humana.",
      "<strong>Pergunta que permanece aberta:</strong> <em>qual será o lugar do humano na Indústria 4.0, na academia e na ciência — e que ciência será essa?</em>",
      "<strong>Urgência do debate:</strong> dialogando com a teoria crítica (Ricardo Antunes) e até com a carta por pausa e legislação assinada por Elon Musk (2023), os autores defendem parar para debater, legislar e reavaliar a IA."
    ],
    cards: [
      { id: "s19-conclusao", hotkey: "A", label: "Agenda Ética: Pausa Reflexiva, Antunes & Regulação" }
    ]
  },
  20: {
    title: "Slide 20 — Fontes Bibliográficas & Perguntas",
    shortTitle: "Fontes & Debate",
    descriptorKey: "referencias",
    descriptorLabel: "Fontes Bibliográficas",
    speaker: "Amando Luiz da Cruz",
    speakerKey: "amando",
    timeText: "0 min 25 s (+4m Q&A)",
    durationSec: 25,
    objective: "Apresentar rigorosamente as fontes bibliográficas (Regra g) e abrir o espaço para perguntas da turma e do professor.",
    bullets: [
      "<strong>Referência principal:</strong> Candido, J. G.; Loguercio, R. Q. <em>Química Nova</em>, Vol. 46, Nº 10, pp. 1031–1039, 2023 (DOI: 10.21577/0100-4042.20230081).",
      "<strong>Fontes estruturantes citadas:</strong> IUPAC (2019/2020), Portaria MCTI nº 5109 (2021), Burger et al. (<em>Nature</em>, 2020), Gasteiger (2020), Schleder & Fazzio (2021), Foucault, Deleuze, Sibilia e UNESCO/Caruso (2021).",
      "<strong>Fechamento elegante:</strong> agradecer ao professor e à turma, abrir o painel de debate e ficar à disposição para perguntas (consultar Banco de Q&A na aba Roteiro!)."
    ],
    cards: [
      { id: "s20-debate", hotkey: "A", label: "Painel Interativo: Perguntas & Reflexão da Turma" }
    ]
  }
};

/* ============================================================================
   PROFESSOR Q&A DEFENSE BANK (App Android — Roteiro Tab)
   ============================================================================ */
const PROFESSOR_QA_BANK = [
  {
    q: "1. O que significa exatamente 'Química in silico' em contraste com 'in vitro' e 'in vivo'?",
    a: "In vivo ocorre dentro do organismo vivo; in vitro ocorre fora do corpo (tubos de ensaio, vidrarias); in silico (alusão ao silício dos chips) refere-se a simulações, modelagens e ensaios executados virtualmente em softwares computacionais."
  },
  {
    q: "2. Por que a busca na SciELO por 'Artificial Intelligence' + 'Chemistry' trouxe apenas 1 artigo?",
    a: "Porque na Química as ferramentas inteligentes estão tão naturalizadas no cotidiano laboratorial que os autores citam o nome específico do software ou equipamento (ex.: espectrômetro, pacote quimiométrico), sem enquadrá-los como processo computer-assisted ou IA."
  },
  {
    q: "3. O que foi o Projeto DENDRAL (1965) e por que ele é um marco na Química?",
    a: "Desenvolvido em Stanford (1965), foi a primeira aplicação pioneira de IA na Química: ajudava químicos orgânicos a elucidar estruturas moleculares desconhecidas usando dados de um único equipamento (espectrometria de massa), substituindo um arsenal tradicional."
  },
  {
    q: "4. O que são QSAR e Retrossíntese citados no artigo?",
    a: "QSAR (Quantitative Structure-Activity Relationship) usa modelos matemáticos e estrutura molecular para predizer propriedades físico-químicas e toxicológicas in silico. Retrossíntese é o planejamento reverso de rotas sintéticas orgânicas, antes tarefa puramente intelectual do químico e hoje já feita por sistemas inteligentes."
  },
  {
    q: "5. Qual o diferencial técnico do Robô-Químico da Universidade de Liverpool (Nature, 2020)?",
    a: "É uma plataforma móvel autônoma que trabalha ~21h/dia inclusive no escuro (ideal para fotocatálise UV), faz ~100 experimentos/dia (16 frascos por corrida) e, com análise multivariada (pH, efeito iônico, UV), encontrou condições ótimas logo nos primeiros 22 ensaios."
  },
  {
    q: "6. O que Paula Sibilia quer dizer com 'atualização tecnológica permanente' e 'tecnossomo'?",
    a: "No capitalismo digital, o corpo orgânico é tratado como obsoleto e pressionado a fazer upgrades constantes. O 'tecnossomo' (em contraste ao cromossomo biológico) expressa a fusão constitutiva entre corpo, técnica e algoritmos sob lógica de mercado."
  },
  {
    q: "7. Qual a diferença entre Sociedade Disciplinar e Sociedade de Controle (Foucault / Deleuze)?",
    a: "A Disciplinar (séc. XVIII–XX) opera por confinamento em espaços fechados (escola, fábrica, hospital) associada a máquinas energéticas. A de Controle (pós-2ª Guerra) opera por monitoramento contínuo e comunicação instantânea — 'um gás' — associada a cibernética e computadores."
  },
  {
    q: "8. O artigo defende que a IA vai substituir o químico ou o professor?",
    a: "Os autores citam a máxima de Meredig ('quem usa ML deslocará quem não usa') e alertam para o risco de 'necrodocência' quando a IA substitui o professor em vez de mediar. A conclusão não é rejeitar a IA, mas exigir pausa reflexiva, marco ético (UNESCO) e legislação."
  }
];

/* ============================================================================
   INTERACTIVE DEEP-DIVE MODALS (LIGHT-MODE DAYLIGHT CRISP SVG VISUALS)
   ============================================================================ */
const INTERACTIVE_MODALS = {
  "s1-ficha": {
    kicker: "SLIDE 01 • FICHA TÉCNICA & ROTEIRO DO SEMINÁRIO",
    title: "Visão Geral do Artigo e Estrutura de 20 Slides",
    tabs: [
      {
        label: "📄 Ficha Catalográfica & Divisão",
        html: `
          <div class="modal-grid-2">
            <div class="modal-stat-box" style="border-left: 5px solid var(--accent-emerald);">
              <span class="modal-stat-label">Artigo Base (Química Nova, 2023)</span>
              <div class="modal-stat-value">Haverá Espaço para o Humano na Era da Química In Silico?</div>
              <p class="modal-stat-desc">
                <strong>Autores:</strong> Jorge G. de Candido &amp; Rochele de Q. Loguercio<br>
                <strong>Instituição:</strong> Depto. de Química Inorgânica — UFRGS (Porto Alegre/RS)<br>
                <strong>Publicação:</strong> <em>Quim. Nova</em>, Vol. 46, Nº 10, pp. 1031–1039 (jul/2023)<br>
                <strong>DOI:</strong> <code>10.21577/0100-4042.20230081</code><br>
                <strong>Palavras-chave:</strong> <code>industry 4.0</code> • <code>biopolitics</code> • <code>science education</code>
              </p>
            </div>
            <div class="modal-stat-box" style="border-left: 5px solid var(--accent-indigo);">
              <span class="modal-stat-label">Divisão da Dupla (18 min totais)</span>
              <div class="modal-stat-value">Gabriel (7m) → Amando (7m) → Debate (4m)</div>
              <p class="modal-stat-desc">
                <strong>Bloco 1 — Gabriel De Mello (Slides 01–10):</strong> Capa, Introdução, Objetivo, Metodologia (SciELO &amp; Foucault), IUPAC/MCTI, DENDRAL, Ciência dos Dados, COVID-19/<em>In Silico</em> e Robô-Químico de Liverpool.<br><br>
                <strong>Bloco 2 — Amando Luiz da Cruz (Slides 11–20):</strong> Sustentabilidade/Medicina, 4 Paradigmas, Marco Ético UNESCO, 4 Revoluções, 3 Pontos de Inflexão, Síntese, Conclusão e Fontes Bibliográficas.
              </p>
            </div>
          </div>
        `
      }
    ]
  },

  "s2-dispersao": {
    kicker: "SLIDE 02 • INTRODUÇÃO DO ASSUNTO",
    title: "Ponto de Dispersão IUPAC & Fronteiras da Vida In Silico",
    tabs: [
      {
        label: "🌐 Mapa Conceitual de Abertura",
        html: `
          <div style="display:flex; justify-content:center;">
            <svg viewBox="0 0 900 320" width="100%" style="max-width:880px; background:#ffffff; border-radius:16px; border:1.5px solid #cbd5e1;">
              <text x="450" y="34" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="18" font-weight="700" fill="#0f172a">DO PONTO DE DISPERSÃO (IUPAC) AOS PONTOS DE INFLEXÃO NA CIÊNCIA</text>
              <!-- Center Node -->
              <rect x="305" y="64" width="290" height="74" rx="14" fill="#ecfdf5" stroke="#15803d" stroke-width="2.5"/>
              <text x="450" y="96" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="16" font-weight="700" fill="#14532d">IUPAC — Top 10 Tecnologias</text>
              <text x="450" y="120" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="14" fill="#047857">IA Aplicada à Química (2019–2020)</text>
              <!-- Arrows down -->
              <g stroke="#64748b" stroke-width="2.5">
                <line x1="360" y1="138" x2="165" y2="188"/>
                <line x1="450" y1="138" x2="450" y2="188"/>
                <line x1="540" y1="138" x2="735" y2="188"/>
              </g>
              <!-- 3 Impact Pillars -->
              <rect x="35" y="190" width="260" height="104" rx="14" fill="#f0f9ff" stroke="#0e7490" stroke-width="2"/>
              <text x="165" y="220" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="15" font-weight="700" fill="#0e7490">1. FAZER CIENTÍFICO</text>
              <text x="165" y="246" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="13.5" fill="#1e293b">Química In Silico, Robótica,</text>
              <text x="165" y="268" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="13.5" fill="#1e293b">Big Data &amp; Indústria 4.0</text>

              <rect x="320" y="190" width="260" height="104" rx="14" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/>
              <text x="450" y="220" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="15" font-weight="700" fill="#4338ca">2. EDUCAÇÃO EM CIÊNCIAS</text>
              <text x="450" y="246" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="13.5" fill="#1e293b">Novos currículos, programação</text>
              <text x="450" y="268" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="13.5" fill="#1e293b">e deslocamento docente</text>

              <rect x="605" y="190" width="260" height="104" rx="14" fill="#fffbeb" stroke="#b45309" stroke-width="2"/>
              <text x="735" y="220" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="15" font-weight="700" fill="#b45309">3. SUBJETIVIDADE &amp; ÉTICA</text>
              <text x="735" y="246" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="13.5" fill="#1e293b">Biopolítica, controle algorítmico</text>
              <text x="735" y="268" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="13.5" fill="#1e293b">e o lugar do humano</text>
            </svg>
          </div>
        `
      }
    ]
  },

  "s3-inversao": {
    kicker: "SLIDE 03 • OBJETIVO DO TRABALHO",
    title: "A Inversão de Pensamento (2007 → 2023)",
    tabs: [
      {
        label: "⚖️ Virada de Paradigma",
        html: `
          <div class="modal-grid-2">
            <div class="modal-stat-box" style="border-top: 5px solid #0e7490;">
              <span class="modal-stat-label">PERCEPÇÃO EM 2007 (STEFANI ET AL., QUÍM. NOVA)</span>
              <div class="modal-stat-value">“Dificilmente o software irá substituir a inteligência do especialista.”</div>
              <p class="modal-stat-desc">Software era visto apenas como auxiliar estático para prever estruturas orgânicas sob total comando intelectual humano.</p>
            </div>
            <div class="modal-stat-box" style="border-top: 5px solid #be123c;">
              <span class="modal-stat-label">PROBLEMATIZAÇÃO EM 2023 (CANDIDO &amp; LOGUERCIO)</span>
              <div class="modal-stat-value">Inversão acelerada: máquinas aprendem, otimizam e autonomizam processos.</div>
              <p class="modal-stat-desc">Com Deep Learning, robôs móveis autônomos e simulações <em>in silico</em>, a redução da intervenção humana impõe rever o próprio sentido de ser cientista.</p>
            </div>
          </div>
        `
      }
    ]
  },

  "s4-funil": {
    kicker: "SLIDE 04 • METODOLOGIA I — PESQUISA EXPLORATÓRIA",
    title: "Funil Bibliométrico na Plataforma SciELO (Termos em Inglês)",
    tabs: [
      {
        label: "📊 Gráfico do Funil SciELO",
        html: `
          <div style="display:flex; justify-content:center;">
            <svg viewBox="0 0 920 360" width="100%" style="max-width:900px; background:#ffffff; border-radius:16px; border:1.5px solid #cbd5e1;">
              <text x="460" y="34" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="18" font-weight="700" fill="#0f172a">RESULTADOS DA BUSCA EXPLORATÓRIA NA SCIELO</text>
              <!-- Left Track: Combined Search -->
              <rect x="34" y="64" width="320" height="260" rx="16" fill="#fff1f2" stroke="#fda4af" stroke-width="2"/>
              <text x="194" y="96" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="15" font-weight="700" fill="#be123c">BUSCA COMBINADA</text>
              <text x="194" y="120" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700" fill="#881337">"Artificial Intelligence" + "Chemistry"</text>
              <circle cx="194" cy="196" r="54" fill="#be123c"/>
              <text x="194" y="210" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="44" font-weight="800" fill="#ffffff">1</text>
              <text x="194" y="276" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="13.5" font-weight="700" fill="#0f172a">Apenas 1 artigo (Stefani et al., 2007)</text>
              <text x="194" y="298" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12.5" fill="#475569">IA naturalizada nos labs → invisível na busca!</text>

              <!-- Right Track: Funnel -->
              <rect x="380" y="64" width="506" height="260" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
              <text x="633" y="96" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="15" font-weight="700" fill="#4338ca">BUSCA ISOLADA: "Artificial Intelligence"</text>
              <!-- Level 1 -->
              <polygon points="415,118 851,118 820,166 446,166" fill="#4338ca"/>
              <text x="633" y="148" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="17" font-weight="700" fill="#ffffff">934 artigos encontrados (todas as áreas)</text>
              <!-- Level 2 -->
              <polygon points="455,176 811,176 778,224 488,224" fill="#0e7490"/>
              <text x="633" y="206" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="16" font-weight="700" fill="#ffffff">139 artigos (Engenharia, Ciência, Química, Inovação)</text>
              <!-- Level 3 -->
              <polygon points="502,234 764,234 736,282 530,282" fill="#15803d"/>
              <text x="633" y="264" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="16" font-weight="700" fill="#ffffff">APENAS 4 com potencialidade crítica!</text>
              <text x="633" y="308" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="13" font-weight="700" fill="#334155">3 de Alexandre Quaresma (consciência) + 1 de Pereira &amp; Botelho (carros autônomos)</text>
            </svg>
          </div>
        `
      }
    ]
  },

  "s5-arquivo": {
    kicker: "SLIDE 05 • METODOLOGIA II — ARQUIVIZAÇÃO FOUCAULTIANA",
    title: "Do 'Átomo do Discurso' à Montagem do Arquivo",
    tabs: [
      {
        label: "🧩 Esquema Metodológico",
        html: `
          <div class="modal-grid-2">
            <div class="modal-stat-box" style="border-left: 5px solid var(--accent-indigo);">
              <span class="modal-stat-label">A METÁFORA QUÍMICA DE FOUCAULT</span>
              <div class="modal-stat-value">Enunciado : Discurso :: Átomo : Química</div>
              <p class="modal-stat-desc">
                Em <em>A Arqueologia do Saber</em>, o enunciado não existe isolado — é uma função que só ganha sentido quando associado em um campo enunciativo. Assim, notícias, editais, sites de tecnologia e artigos formam um <strong>corpus</strong> único.
              </p>
            </div>
            <div class="modal-stat-box" style="border-left: 5px solid var(--accent-cyan);">
              <span class="modal-stat-label">ARQUIVIZAÇÃO (JULIO GROPPA AQUINO)</span>
              <div class="modal-stat-value">Investigação Serial ⇄ Acontecimental</div>
              <p class="modal-stat-desc">
                <strong>Serial:</strong> somatória de documentos num estrato temporal que singularizam o tema.<br>
                <strong>Acontecimental:</strong> marcos, revoluções, disputas e rupturas que orientam os cortes analíticos.<br>
                <strong>Lente Teórica:</strong> Michel Foucault (disciplinamento/biopolítica), Gilles Deleuze (controle) e Paula Sibilia (subjetividades).
              </p>
            </div>
          </div>
        `
      }
    ]
  },

  "s6-quadro1": {
    kicker: "SLIDE 06 • INDÚSTRIA 4.0 — IUPAC & POLÍTICA NACIONAL",
    title: "Quadro 1 (IUPAC 2019–2020) e Portaria MCTI nº 5109/2021",
    tabs: [
      {
        label: "📋 Quadro 1: Top 10 IUPAC (2019 & 2020)",
        html: `
          <div class="modal-grid-2">
            <div class="modal-stat-box" style="border-top: 5px solid #0e7490;">
              <span class="modal-stat-label">SELEÇÃO IUPAC 2019 (CENTENÁRIO)</span>
              <ul class="modal-clean-list">
                <li>Nanopesticidas &amp; Organocatálise enantiosseletiva</li>
                <li>Baterias em estado sólido &amp; Reações químicas em fluxo</li>
                <li>Extrusão reativa &amp; Estruturas metal-orgânicas (MOFs)</li>
                <li>Evolução direcionada de enzimas</li>
                <li>Transformação de plásticos em monômeros</li>
                <li>Desativação reversível de polimerização radicalar</li>
                <li>Bioimpressão 3D</li>
              </ul>
            </div>
            <div class="modal-stat-box" style="border-top: 5px solid #15803d; background:#f0fdf4;">
              <span class="modal-stat-label">FINALISTAS IUPAC 2020 (BEM-ESTAR &amp; PLANETA)</span>
              <ul class="modal-clean-list">
                <li style="background:#dcfce7; padding:6px 10px; border-radius:8px; font-weight:800; color:#14532d;">★ Inteligência Artificial Aplicada à Química</li>
                <li>Emissão induzida em estado agregado &amp; Baterias dual-íon</li>
                <li>Química inorgânica de alta pressão &amp; Portão de líquidos</li>
                <li>Macrômeros para reciclagem de plásticos</li>
                <li>Microbioma/compostos bioativos &amp; Nanossensores</li>
                <li>Teste para diagnóstico rápido &amp; Vacinas de RNA</li>
              </ul>
            </div>
          </div>
        `
      },
      {
        label: "🇧🇷 Portaria MCTI nº 5109 (2021–2023)",
        html: `
          <div style="display:flex; flex-direction:column; gap:16px;">
            <p class="modal-stat-desc">Publicada em <strong>16/08/2021</strong>, define prioridades de fomento à pesquisa para acelerar a digitalização e a Indústria 4.0 através de <strong>5 Tecnologias Habilitadoras</strong>:</p>
            <div style="display:grid; grid-template-columns: repeat(5, 1fr); gap:12px;">
              <div class="modal-stat-box" style="text-align:center; border-top:4px solid #4338ca; background:#eef2ff;">
                <div style="font-size:1.8rem;">🧠</div>
                <div style="font-weight:800; font-size:1.05rem; color:#312e81;">(i) Inteligência Artificial</div>
              </div>
              <div class="modal-stat-box" style="text-align:center; border-top:4px solid #0e7490;">
                <div style="font-size:1.8rem;">📡</div>
                <div style="font-weight:800; font-size:1.05rem;">(ii) Internet das Coisas (IoT)</div>
              </div>
              <div class="modal-stat-box" style="text-align:center; border-top:4px solid #15803d;">
                <div style="font-size:1.8rem;">💎</div>
                <div style="font-weight:800; font-size:1.05rem;">(iii) Materiais Avançados</div>
              </div>
              <div class="modal-stat-box" style="text-align:center; border-top:4px solid #059669;">
                <div style="font-size:1.8rem;">🧬</div>
                <div style="font-weight:800; font-size:1.05rem;">(iv) Biotecnologia</div>
              </div>
              <div class="modal-stat-box" style="text-align:center; border-top:4px solid #b45309;">
                <div style="font-size:1.8rem;">⚛️</div>
                <div style="font-weight:800; font-size:1.05rem;">(v) Nanotecnologia</div>
              </div>
            </div>
          </div>
        `
      }
    ]
  },

  "s7-dendral": {
    kicker: "SLIDE 07 • RAÍZES HISTÓRICAS DA IA NA QUÍMICA",
    title: "De Alan Turing (1950) ao Projeto DENDRAL (Stanford, 1965)",
    tabs: [
      {
        label: "⏳ Linha do Tempo & DENDRAL",
        html: `
          <div style="display:flex; justify-content:center;">
            <svg viewBox="0 0 920 320" width="100%" style="max-width:900px; background:#ffffff; border-radius:16px; border:1.5px solid #cbd5e1;">
              <line x1="80" y1="110" x2="840" y2="110" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round"/>
              <!-- 1950 -->
              <circle cx="150" cy="110" r="18" fill="#0e7490"/>
              <text x="150" y="76" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="18" font-weight="800" fill="#0e7490">1950</text>
              <rect x="40" y="144" width="220" height="145" rx="12" fill="#f0f9ff" stroke="#bae6fd" stroke-width="2"/>
              <text x="150" y="172" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="15" font-weight="700" fill="#0f172a">Alan Turing</text>
              <text x="150" y="196" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="13" fill="#334155">“As Máquinas Podem Pensar?”</text>
              <text x="150" y="220" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12.5" fill="#475569">Aprendizagem por imitação em</text>
              <text x="150" y="238" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12.5" fill="#475569">campos puramente intelectuais.</text>

              <!-- 1956 -->
              <circle cx="460" cy="110" r="18" fill="#4338ca"/>
              <text x="460" y="76" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="18" font-weight="800" fill="#4338ca">1956</text>
              <rect x="340" y="144" width="240" height="145" rx="12" fill="#eef2ff" stroke="#c7d2fe" stroke-width="2"/>
              <text x="460" y="172" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="15" font-weight="700" fill="#0f172a">John McCarthy (Dartmouth)</text>
              <text x="460" y="196" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="13" fill="#334155">Cunha o termo “IA”</text>
              <text x="460" y="220" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12.5" fill="#475569">Algoritmos que simulam raciocínio,</text>
              <text x="460" y="238" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12.5" fill="#475569">identificam padrões e extraem saber.</text>

              <!-- 1965 -->
              <circle cx="770" cy="110" r="20" fill="#15803d"/>
              <text x="770" y="76" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="18" font-weight="800" fill="#15803d">1965</text>
              <rect x="640" y="144" width="250" height="145" rx="12" fill="#ecfdf5" stroke="#86efac" stroke-width="2.5"/>
              <text x="765" y="172" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="15" font-weight="700" fill="#14532d">Projeto DENDRAL (Stanford)</text>
              <text x="765" y="196" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="13" font-weight="700" fill="#15803d">1ª IA na Química Orgânica</text>
              <text x="765" y="220" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12.5" fill="#334155">Elucida estruturas por espectrometria</text>
              <text x="765" y="238" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12.5" fill="#334155">de massa (1 equipamento vs. arsenal).</text>
            </svg>
          </div>
        `
      }
    ]
  },

  "s8-figuras": {
    kicker: "SLIDE 08 • FIGURAS 1 E 2 DO ARTIGO (P. 1033)",
    title: "Ciência dos Dados: Interdisciplinaridade e Arquitetura IA/ML/DL",
    tabs: [
      {
        label: "🔵 Figura 1: Ciência dos Dados (Venn)",
        html: `
          <div class="modal-grid-2" style="align-items:center;">
            <svg viewBox="0 0 460 360" width="100%" style="background:#ffffff; border-radius:16px; border:1.5px solid #cbd5e1;">
              <text x="230" y="28" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="14" font-weight="700" fill="#334155">Figura 1 — Ciência dos Dados como disciplina (Schleder &amp; Fazzio, 2021)</text>
              <!-- Top Circle: Química -->
              <circle cx="230" cy="135" r="90" fill="#ef4444" fill-opacity="0.22" stroke="#dc2626" stroke-width="2.5"/>
              <text x="230" y="96" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="14" font-weight="700" fill="#991b1b">Conhecimento de área:</text>
              <text x="230" y="116" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="16" font-weight="800" fill="#7f1d1d">QUÍMICA</text>
              <!-- Bottom Left: Computação -->
              <circle cx="165" cy="232" r="90" fill="#eab308" fill-opacity="0.24" stroke="#ca8a04" stroke-width="2.5"/>
              <text x="128" y="246" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="14" font-weight="700" fill="#854d0e">Ciência da</text>
              <text x="128" y="266" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="14" font-weight="700" fill="#854d0e">Computação</text>
              <!-- Bottom Right: Matemática -->
              <circle cx="295" cy="232" r="90" fill="#06b6d4" fill-opacity="0.24" stroke="#0891b2" stroke-width="2.5"/>
              <text x="330" y="246" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="14" font-weight="700" fill="#155e75">Matemática e</text>
              <text x="330" y="266" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="14" font-weight="700" fill="#155e75">Estatística</text>
              <!-- Center Intersection -->
              <circle cx="230" cy="196" r="44" fill="#ffffff" fill-opacity="0.92" stroke="#1e293b" stroke-width="2"/>
              <text x="230" y="192" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="13" font-weight="800" fill="#0f172a">Ciência</text>
              <text x="230" y="209" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="13" font-weight="800" fill="#0f172a">dos Dados</text>
            </svg>
            <div class="modal-stat-box">
              <span class="modal-stat-label">POR QUE “CIÊNCIA DOS DADOS”?</span>
              <div class="modal-stat-value">Proposta de Sebastian Thrun &amp; Definição de Rouhiainen</div>
              <p class="modal-stat-desc">
                • <strong>Lasse Rouhiainen:</strong> IA é a habilidade de computadores realizarem tarefas que normalmente exigem inteligência humana (ver, ouvir, entender).<br><br>
                • <strong>Linear vs. Exponencial:</strong> o cérebro humano <em>lineariza</em> dados; a IA produz e cruza padrões de forma <strong>exponencial</strong>.<br><br>
                • <strong>3 Pilares de Crescimento (Gasteiger):</strong> volume massivo de dados + poder computacional + novos algoritmos.
              </p>
            </div>
          </div>
        `
      },
      {
        label: "🧬 Figura 2: Arquitetura IA / ML / DL / IoT / Big Data",
        html: `
          <div style="display:flex; justify-content:center;">
            <svg viewBox="0 0 920 350" width="100%" style="max-width:900px; background:#ffffff; border-radius:16px; border:1.5px solid #cbd5e1;">
              <rect x="18" y="16" width="884" height="318" rx="16" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
              <text x="42" y="46" font-family="Tahoma, sans-serif" font-size="16" font-weight="800" fill="#0f172a">CIÊNCIA DOS DADOS (Figura 2 — Candido &amp; Loguercio, 2023)</text>
              <!-- Left IoT & Big Data -->
              <ellipse cx="110" cy="140" rx="68" ry="44" fill="#dcfce7" stroke="#15803d" stroke-width="2.5"/>
              <text x="110" y="136" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="15" font-weight="800" fill="#14532d">IoT</text>
              <text x="110" y="156" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="11.5" fill="#166534">Sensores / Smart</text>

              <ellipse cx="110" cy="252" rx="74" ry="48" fill="#e0e7ff" stroke="#4338ca" stroke-width="2.5"/>
              <text x="110" y="244" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="15" font-weight="800" fill="#312e81">Big Data</text>
              <text x="110" y="264" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="11" fill="#4338ca">5 Vs: Vol, Vel, Var,</text>
              <text x="110" y="279" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="11" fill="#4338ca">Veracidade, Valor</text>

              <!-- Outer Ellipse: IA -->
              <ellipse cx="545" cy="186" rx="330" ry="126" fill="#fef9c3" stroke="#ca8a04" stroke-width="2.5"/>
              <text x="335" y="128" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="16" font-weight="800" fill="#854d0e">Inteligência Artificial</text>
              <text x="322" y="180" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12.5" fill="#713f12">Tecnologias</text>
              <text x="322" y="198" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12.5" fill="#713f12">computacionais</text>
              <text x="338" y="252" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12.5" font-weight="700" fill="#713f12">Softwares</text>

              <!-- Middle Ellipse: Machine Learning -->
              <ellipse cx="628" cy="188" rx="228" ry="102" fill="#cffafe" stroke="#0891b2" stroke-width="2.5"/>
              <text x="530" y="128" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="15.5" font-weight="800" fill="#155e75">Machine Learning</text>
              <text x="498" y="166" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12" font-weight="700" fill="#0e7490">• Por Reforço</text>
              <text x="540" y="232" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12" font-weight="700" fill="#0e7490">• Não Supervisionada</text>
              <text x="720" y="260" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12" font-weight="700" fill="#0e7490">• Supervisionada</text>

              <!-- Inner Ellipse: Deep Learning -->
              <ellipse cx="722" cy="176" rx="112" ry="62" fill="#f3e8ff" stroke="#7e22ce" stroke-width="2.5"/>
              <text x="722" y="164" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="15.5" font-weight="800" fill="#581c87">Deep Learning</text>
              <text x="722" y="186" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12.5" fill="#6b21a8">Redes Neurais (sinapses)</text>
              <text x="722" y="206" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="11.5" font-weight="700" fill="#7e22ce">Ex.: 4,5 bi traduções/dia</text>
            </svg>
          </div>
        `
      }
    ]
  },

  "s9-insilico": {
    kicker: "SLIDE 09 • O EMBLEMÁTICO ANO DE 2019 & QUIMIOINFORMÁTICA",
    title: "Tríade Experimental (In Vivo / In Vitro / In Silico) & Aplicações",
    tabs: [
      {
        label: "🧪 In Vivo × In Vitro × In Silico",
        html: `
          <div class="modal-grid-3">
            <div class="modal-stat-box" style="border-top: 5px solid #be123c;">
              <span class="modal-stat-label">IN VIVO</span>
              <div class="modal-stat-value">No Organismo Vivo</div>
              <p class="modal-stat-desc">Ensaios realizados diretamente em sistemas biológicos/corpos vivos. Maior custo, tempo e rigor bioético.</p>
            </div>
            <div class="modal-stat-box" style="border-top: 5px solid #0e7490;">
              <span class="modal-stat-label">IN VITRO</span>
              <div class="modal-stat-value">Bancada &amp; Vidraria</div>
              <p class="modal-stat-desc">Processos fora do corpo humano em laboratórios físicos, com reagentes, pipetas e síntese experimental direta.</p>
            </div>
            <div class="modal-stat-box" style="border-top: 5px solid #15803d; background:#f0fdf4;">
              <span class="modal-stat-label">IN SILICO (CHIP / SOFTWARE)</span>
              <div class="modal-stat-value">Simulação Computacional</div>
              <p class="modal-stat-desc">Modelagem virtual via matemática, estatística e IA. Na COVID-19 (&gt;3,69 milhões de mortes), acelerou modelagem proteica e vacinologia.</p>
            </div>
          </div>
        `
      },
      {
        label: "⚗️ Quimioinformática, QSAR & Retrossíntese",
        html: `
          <div class="modal-grid-2">
            <div class="modal-stat-box" style="border-left: 5px solid #4338ca;">
              <span class="modal-stat-label">QUIMIOINFORMÁTICA NO BRASIL</span>
              <div class="modal-stat-value">Quimiometria, Química Computacional &amp; QSAR</div>
              <p class="modal-stat-desc">
                <strong>QSAR</strong> (<em>Quantitative Structure-Activity Relationship</em>): prediz propriedades físico-químicas, toxicológicas e ecotoxicológicas a partir da estrutura molecular — avaliando impactos à saúde e ao meio ambiente <em>in silico</em>.
              </p>
            </div>
            <div class="modal-stat-box" style="border-left: 5px solid #0d9488;">
              <span class="modal-stat-label">RETROSSÍNTESE INTELIGENTE</span>
              <div class="modal-stat-value">Rotas Sintéticas Planejadas por IA</div>
              <p class="modal-stat-desc">
                Antes uma das práticas intelectuais mais sofisticadas do químico orgânico (mobilizando toda sua expertise), o planejamento de rotas por retrossíntese já é executado por sistemas inteligentes em segundos.
              </p>
            </div>
          </div>
        `
      }
    ]
  },

  "s10-robo": {
    kicker: "SLIDE 10 • AUTOMAÇÃO NO FAZER DO QUÍMICO",
    title: "Robô-Químico da Universidade de Liverpool (Nature, 2020) & MIT",
    tabs: [
      {
        label: "🤖 Fluxo Operacional & Métricas Reais",
        html: `
          <div style="display:flex; flex-direction:column; gap:16px; align-items:center;">
            <img src="assets/robo-liverpool.svg" alt="Fluxo do Robô-Químico de Liverpool" style="width:100%; max-width:860px; border-radius:14px;"/>
            <div class="modal-grid-3" style="width:100%;">
              <div class="modal-stat-box" style="text-align:center;">
                <span class="modal-stat-label">OPERAÇÃO NO ESCURO</span>
                <div class="modal-stat-value" style="color:#4338ca;">21h / dia</div>
                <p class="modal-stat-desc">Ideal para sistemas fotoquímicos sensíveis à luz ultravioleta (UV).</p>
              </div>
              <div class="modal-stat-box" style="text-align:center;">
                <span class="modal-stat-label">OTIMIZAÇÃO MULTIVARIADA</span>
                <div class="modal-stat-value" style="color:#15803d;">22 ensaios</div>
                <p class="modal-stat-desc">Testou pH, efeito iônico e fotocatálise simultaneamente, achando o ponto ótimo rápido.</p>
              </div>
              <div class="modal-stat-box" style="text-align:center;">
                <span class="modal-stat-label">NOVO PAPEL HUMANO</span>
                <div class="modal-stat-value" style="color:#b45309;">Programador</div>
                <p class="modal-stat-desc">Sistema semiautomatizado (Liverpool e braços robóticos do MIT) reduzindo intervenção humana.</p>
              </div>
            </div>
          </div>
        `
      }
    ]
  },

  "s11-setores": {
    kicker: "SLIDE 11 • SUSTENTABILIDADE, AGRICULTURA & MEDICINA",
    title: "Impactos Intersetoriais da Inteligência Artificial",
    tabs: [
      {
        label: "🌱 Química Verde & 3 Eixos Agrícolas (Russo, 2020)",
        html: `
          <div class="modal-grid-3">
            <div class="modal-stat-box" style="border-top: 5px solid #15803d;">
              <span class="modal-stat-label">EIXO AMBIENTAL</span>
              <div class="modal-stat-value">Menos Poluição &amp; Água</div>
              <p class="modal-stat-desc">Mitiga uso excessivo de pesticidas, herbicidas e fertilizantes; na Química (Leonard et al., 2021), novas rotas já miram redução de resíduos.</p>
            </div>
            <div class="modal-stat-box" style="border-top: 5px solid #0e7490;">
              <span class="modal-stat-label">EIXO SOCIAL</span>
              <div class="modal-stat-value">Conhecimento no Campo</div>
              <p class="modal-stat-desc">Apoia agricultores a substituir práticas danosas ou ineficazes por decisões orientadas por dados precisos do plantio.</p>
            </div>
            <div class="modal-stat-box" style="border-top: 5px solid #b45309;">
              <span class="modal-stat-label">EIXO ECONÔMICO</span>
              <div class="modal-stat-value">Produtividade &amp; Gestão</div>
              <p class="modal-stat-desc">Equilibra burocracias e retorno financeiro do produtor mediante aquisição e processamento contínuo de dados.</p>
            </div>
          </div>
        `
      },
      {
        label: "🏥 Medicina (Lobo/Fiocruz) & Robô Da Vinci",
        html: `
          <div style="display:flex; justify-content:center;">
            <svg viewBox="0 0 880 310" width="100%" style="max-width:860px; background:#ffffff; border-radius:16px; border:1.5px solid #cbd5e1;">
              <text x="440" y="34" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="17" font-weight="700" fill="#0f172a">COMPARATIVO DE VOLUME CIRÚRGICO EM 10 ANOS NO BRASIL (LOBO, 2018)</text>
              <!-- Bar 1: Da Vinci -->
              <text x="50" y="102" font-family="Tahoma, sans-serif" font-size="15" font-weight="700" fill="#15803d">Robô-Cirurgião Da Vinci (desde 2008)</text>
              <rect x="50" y="114" width="660" height="44" rx="10" fill="#15803d"/>
              <text x="725" y="143" font-family="JetBrains Mono, monospace" font-size="18" font-weight="800" fill="#15803d">+5.000 cirurgias</text>
              <text x="70" y="142" font-family="Tahoma, sans-serif" font-size="13.5" font-weight="700" fill="#ffffff">Procedimentos menos invasivos • 2,5× maior escala em 10 anos</text>

              <!-- Bar 2: Humano -->
              <text x="50" y="200" font-family="Tahoma, sans-serif" font-size="15" font-weight="700" fill="#4338ca">Média de um Profissional Humano (~200/ano)</text>
              <rect x="50" y="212" width="264" height="44" rx="10" fill="#4338ca"/>
              <text x="330" y="241" font-family="JetBrains Mono, monospace" font-size="18" font-weight="800" fill="#4338ca">~2.000 cirurgias</text>
              <text x="50" y="286" font-family="Tahoma, sans-serif" font-size="13" fill="#475569">💡 Lobo (Fiocruz) destaca ainda o tempo gasto em consultas desmistificando buscas da internet e a urgência de currículos com Big Data.</text>
            </svg>
          </div>
        `
      }
    ]
  },

  "s12-paradigmas": {
    kicker: "SLIDE 12 • PARADIGMAS CIENTÍFICOS & ENGENHARIA QUÍMICA",
    title: "Os 4 Paradigmas da Ciência e a Ciberindústria 4.0",
    tabs: [
      {
        label: "🪜 4 Paradigmas da Ciência (Álvarez-Borroto)",
        html: `
          <div style="display:flex; justify-content:center;">
            <svg viewBox="0 0 920 310" width="100%" style="max-width:900px; background:#ffffff; border-radius:16px; border:1.5px solid #cbd5e1;">
              <!-- Step 1 -->
              <rect x="30" y="196" width="198" height="90" rx="12" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/>
              <text x="129" y="224" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="14" font-weight="800" fill="#334155">1º PARADIGMA</text>
              <text x="129" y="246" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="13.5" font-weight="700" fill="#0f172a">Empírico-Experimental</text>
              <text x="129" y="268" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12" fill="#475569">Observação &amp; prática direta</text>

              <!-- Step 2 -->
              <rect x="250" y="142" width="198" height="144" rx="12" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
              <text x="349" y="174" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="14" font-weight="800" fill="#0369a1">2º PARADIGMA (1600+)</text>
              <text x="349" y="200" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="14" font-weight="700" fill="#0f172a">Ciência Teórica</text>
              <text x="349" y="226" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12.5" fill="#334155">Leis da física, mecânica,</text>
              <text x="349" y="246" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12.5" fill="#334155">termodinâmica</text>

              <!-- Step 3 -->
              <rect x="470" y="88" width="198" height="198" rx="12" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/>
              <text x="569" y="122" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="14" font-weight="800" fill="#4338ca">3º PARADIGMA (1950+)</text>
              <text x="569" y="148" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="14" font-weight="700" fill="#0f172a">Ciência Computacional</text>
              <text x="569" y="176" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12.5" fill="#334155">Simulações, modelagem,</text>
              <text x="569" y="196" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12.5" fill="#334155">dinâmica molecular</text>

              <!-- Step 4 -->
              <rect x="690" y="34" width="202" height="252" rx="12" fill="#ecfdf5" stroke="#15803d" stroke-width="3"/>
              <text x="791" y="70" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="14" font-weight="800" fill="#15803d">4º PARADIGMA (2000+)</text>
              <text x="791" y="98" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="15" font-weight="800" fill="#14532d">Ciência dos Dados</text>
              <text x="791" y="130" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="13" fill="#166534">• e-Science &amp; IA</text>
              <text x="791" y="156" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="13" fill="#166534">• Aprendizagem Estatística</text>
              <text x="791" y="182" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="13" fill="#166534">• Mineração de Dados</text>
              <text x="791" y="218" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12.5" font-weight="700" fill="#15803d">Química + ML = Indutivo!</text>
            </svg>
          </div>
        `
      },
      {
        label: "🏭 3 Momentos da Eng. Química & Máxima de Meredig",
        html: `
          <div class="modal-grid-2">
            <div class="modal-stat-box" style="border-left: 5px solid #0e7490;">
              <span class="modal-stat-label">3 MOMENTOS DA ENGENHARIA QUÍMICA</span>
              <p class="modal-stat-desc">
                <strong>1. Pré-científico:</strong> técnicas de lab e equipamentos industriais.<br>
                <strong>2. Marcos Paradigmáticos:</strong> Operações Unitárias + Ciência da Eng. Química (impulsionada por <em>combustíveis/petroquímica</em> e <em>biomateriais/meio ambiente</em>).<br>
                <strong>3. Ciberindústria (Indústria 4.0):</strong> automação, inteligência espacial e ensino forte em <strong>linguagens de programação e instrumentação</strong>.
              </p>
            </div>
            <div class="modal-stat-box" style="border-left: 5px solid #4338ca; background:#eef2ff;">
              <span class="modal-stat-label">MÁXIMA DA COMPUTAÇÃO (MEREDIG, 2019)</span>
              <div class="modal-stat-value" style="color:#312e81;">“Machine learning não vai deslocar os cientistas, mas os cientistas que usam machine learning irão deslocar aqueles que não a usam.”</div>
              <p class="modal-stat-desc">Acelera e simplifica a caracterização de materiais, inaugurando uma nova cultura tecnológica.</p>
            </div>
          </div>
        `
      }
    ]
  },

  "s13-unesco": {
    kicker: "SLIDE 13 • MARCO ÉTICO E O LUGAR DO HUMANO",
    title: "Desafios da UNESCO: Ética Centrada no Sujeito & Divisão Digital",
    tabs: [
      {
        label: "🌍 Tripé Ético UNESCO (Noleto & Caruso, 2021)",
        html: `
          <div class="modal-grid-3">
            <div class="modal-stat-box" style="border-top: 5px solid #be123c;">
              <span class="modal-stat-label">1. DIVISÃO DIGITAL</span>
              <div class="modal-stat-value">Acesso &amp; (An)alfabetização</div>
              <p class="modal-stat-desc">A pandemia potencializou desigualdades: falta de equipamentos, internet e domínio real de plataformas digitais.</p>
            </div>
            <div class="modal-stat-box" style="border-top: 5px solid #b45309;">
              <span class="modal-stat-label">2. DESCARTE PROFISSIONAL</span>
              <div class="modal-stat-value">Prospecção de Caruso</div>
              <p class="modal-stat-desc">Algumas profissões perdem relevância, outras entram em descarte (sobretudo atividades manuais/técnicas) e novas são incentivadas.</p>
            </div>
            <div class="modal-stat-box" style="border-top: 5px solid #15803d;">
              <span class="modal-stat-label">3. PROPOSTA EDUCACIONAL</span>
              <div class="modal-stat-value">Reciclagem &amp; Cooperação</div>
              <p class="modal-stat-desc">Formação inicial, continuada e reingresso em cursos técnicos visando reduzir desigualdades sociais com sustentabilidade.</p>
            </div>
          </div>
        `
      }
    ]
  },

  "s14-revolucoes": {
    kicker: "SLIDE 14 • HISTÓRIA INDUSTRIAL & CUSTO SOCIOAMBIENTAL",
    title: "Das 4 Revoluções Industriais à Balança Bônus vs. Ônus",
    tabs: [
      {
        label: "⚙️ Linha das 4 Revoluções Industriais",
        html: `
          <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:14px;">
            <div class="modal-stat-box" style="border-top:5px solid #64748b;">
              <span class="modal-stat-label">1ª REVOLUÇÃO</span>
              <div class="modal-stat-value">Máquina a Vapor</div>
              <p class="modal-stat-desc"><strong>Maquinização:</strong> muda trabalho, urbanização e abre espaço para a indústria química e elétrica.</p>
            </div>
            <div class="modal-stat-box" style="border-top:5px solid #0e7490;">
              <span class="modal-stat-label">2ª REVOLUÇÃO</span>
              <div class="modal-stat-value">Eletricidade</div>
              <p class="modal-stat-desc"><strong>Industrialização:</strong> mola propulsora da produção em larga escala e novos ramos industriais.</p>
            </div>
            <div class="modal-stat-box" style="border-top:5px solid #4338ca;">
              <span class="modal-stat-label">3ª REVOLUÇÃO</span>
              <div class="modal-stat-value">Computador</div>
              <p class="modal-stat-desc"><strong>Era da Informação:</strong> automação robótica, mas <em>humanos ainda mantinham o controle</em> e a manutenção.</p>
            </div>
            <div class="modal-stat-box" style="border-top:5px solid #be123c; background:#fff1f2;">
              <span class="modal-stat-label">4ª REVOLUÇÃO (4.0)</span>
              <div class="modal-stat-value">IA Autônoma</div>
              <p class="modal-stat-desc"><strong>Redução acelerada do humano:</strong> máquinas potencialmente autônomas; tecnologia vira <em>senhoria</em>.</p>
            </div>
          </div>
        `
      },
      {
        label: "⚖️ Balança: Bônus Ecológico vs. Ônus Social",
        html: `
          <div class="modal-grid-2">
            <div class="modal-stat-box" style="border-left: 5px solid #15803d; background:#f0fdf4;">
              <span class="modal-stat-label">BÔNUS — REDUÇÃO DE DANOS</span>
              <ul class="modal-clean-list">
                <li>Execução robótica de trabalhos perigosos</li>
                <li>Captura e reaproveitamento de gases como CO₂</li>
                <li>Reciclagem de resíduos, insumos e efluentes</li>
                <li>Tratamento/economia de água e materiais biodegradáveis</li>
                <li>Eficiência energética e atômica</li>
              </ul>
            </div>
            <div class="modal-stat-box" style="border-left: 5px solid #be123c; background:#fff1f2;">
              <span class="modal-stat-label">ÔNUS — CUSTO HISTÓRICO &amp; MARGINALIDADE</span>
              <ul class="modal-clean-list">
                <li>Intoxicação atmosférica, hídrica e terrestre histórica</li>
                <li>Descartabilidade de processos e profissões</li>
                <li>Alargamento das divisões econômicas e cognitivas</li>
                <li>Desemprego, precarização e adoecimento social</li>
                <li>Humano deslocado às “prateleiras” de um mundo pós-humano</li>
              </ul>
            </div>
          </div>
        `
      }
    ]
  },

  "s15-subjetividade": {
    kicker: "SLIDE 15 • PONTO DE INFLEXÃO 1 — SUBJETIVIDADES",
    title: "Corpo Obsoleto, 'Tecnossomo' e Império dos Algoritmos",
    tabs: [
      {
        label: "🔄 Ciclo de Retroalimentação da Subjetividade",
        html: `
          <div style="display:flex; justify-content:center;">
            <svg viewBox="0 0 900 320" width="100%" style="max-width:880px; background:#ffffff; border-radius:16px; border:1.5px solid #cbd5e1;">
              <text x="450" y="34" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="17" font-weight="700" fill="#0f172a">MAQUINARIA DE PRODUÇÃO DE SUBJETIVIDADES (SIBILIA, LATOUR, STENGERS, SERRES)</text>
              <!-- 4 Cycle Boxes -->
              <rect x="40" y="72" width="240" height="86" rx="14" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/>
              <text x="160" y="106" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="14.5" font-weight="800" fill="#312e81">1. Capital &amp; Neoliberalismo</text>
              <text x="160" y="132" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12.5" fill="#334155">Financia tecnologias aceleradas</text>

              <rect x="620" y="72" width="240" height="86" rx="14" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>
              <text x="740" y="106" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="14.5" font-weight="800" fill="#92400e">2. Corpo Obsoleto (Upgrade)</text>
              <text x="740" y="132" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12.5" fill="#334155">Atualização tecnológica permanente</text>

              <rect x="620" y="206" width="240" height="86" rx="14" fill="#fff1f2" stroke="#be123c" stroke-width="2"/>
              <text x="740" y="240" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="14.5" font-weight="800" fill="#9f1239">3. Ajuste ao “Tecnossomo”</text>
              <text x="740" y="266" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12.5" fill="#334155">Estética, ética e desejo moldados</text>

              <rect x="40" y="206" width="240" height="86" rx="14" fill="#f0f9ff" stroke="#0e7490" stroke-width="2"/>
              <text x="160" y="240" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="14.5" font-weight="800" fill="#155e75">4. Império dos Algoritmos</text>
              <text x="160" y="266" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="12.5" fill="#334155">Dados manipulam escolhas e poder</text>

              <!-- Center Prompt -->
              <rect x="330" y="128" width="240" height="110" rx="16" fill="#ecfdf5" stroke="#15803d" stroke-width="2.5"/>
              <text x="450" y="160" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="13.5" font-weight="800" fill="#14532d">HUMANO FRENTE À MÁQUINA:</text>
              <text x="450" y="190" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="15.5" font-weight="800" fill="#15803d">Subserviência,</text>
              <text x="450" y="216" text-anchor="middle" font-family="Tahoma, sans-serif" font-size="15.5" font-weight="800" fill="#15803d">sobrevivência ou potência?</text>

              <!-- Cycle Arrows -->
              <g stroke="#64748b" stroke-width="3" fill="#64748b">
                <line x1="284" y1="108" x2="610" y2="108"/><polygon points="608,102 620,108 608,114"/>
                <line x1="740" y1="160" x2="740" y2="196"/><polygon points="734,194 740,206 746,194"/>
                <line x1="616" y1="254" x2="290" y2="254"/><polygon points="292,248 280,254 292,260"/>
                <line x1="160" y1="202" x2="160" y2="168"/><polygon points="154,170 160,158 166,170"/>
              </g>
            </svg>
          </div>
        `
      }
    ]
  },

  "s16-deleuze": {
    kicker: "SLIDE 16 • PONTO DE INFLEXÃO 2 — SOCIEDADES",
    title: "Sociedade Disciplinar vs. Sociedade de Controle (Foucault & Deleuze)",
    tabs: [
      {
        label: "🏛️ Matriz Comparativa & 3 Máquinas",
        html: `
          <div class="modal-grid-2">
            <div class="modal-stat-box" style="border-top: 5px solid #64748b;">
              <span class="modal-stat-label">SOCIEDADE DISCIPLINAR (SÉC. XVIII–XX)</span>
              <div class="modal-stat-value">Confinamento &amp; Fronteiras Físicas</div>
              <p class="modal-stat-desc">
                • <strong>Espaços fechados:</strong> prisão, hospital, fábrica, escola, família.<br>
                • <strong>Crise generalizada:</strong> agoniza no pós-2ª Guerra Mundial.<br>
                • <strong>Máquinas associadas:</strong> máquinas energéticas.
              </p>
            </div>
            <div class="modal-stat-box" style="border-top: 5px solid #4338ca; background:#eef2ff;">
              <span class="modal-stat-label">SOCIEDADE DE CONTROLE (CONTEMPORÂNEA)</span>
              <div class="modal-stat-value">Controle Contínuo &amp; Fluxo Instantâneo</div>
              <p class="modal-stat-desc">
                • <strong>Sem muros físicos:</strong> hospitais/universidades abertas, fábricas → empresas; “uma alma, um gás que preenche tudo”.<br>
                • <strong>Máquinas associadas:</strong> cibernéticas e computadores.<br>
                • <strong>Olhar de Deleuze:</strong> não julgar a priori como melhor/pior, mas analisar <em>agenciamentos, liberações e sujeições</em>.
              </p>
            </div>
          </div>
        `
      }
    ]
  },

  "s17-necrodocencia": {
    kicker: "SLIDE 17 • PONTO DE INFLEXÃO 3 — CONHECIMENTOS E (DES)INFORMAÇÕES",
    title: "Racionalidade Neoliberal, Robotização do Ensino e 'Necrodocência'",
    tabs: [
      {
        label: "📉 Circuito de Deslocamento Docente",
        html: `
          <div class="modal-grid-3">
            <div class="modal-stat-box" style="border-top: 5px solid #b45309;">
              <span class="modal-stat-label">1. VIÉS ECONÔMICO</span>
              <div class="modal-stat-value">Escolas Públicas Desestruturadas</div>
              <p class="modal-stat-desc">Políticas curriculares, mídia e gestão escolar fragmentam os sujeitos sob lógica meritocrática e autorresponsabilização.</p>
            </div>
            <div class="modal-stat-box" style="border-top: 5px solid #be123c;">
              <span class="modal-stat-label">2. IA SUBSTITUTIVA</span>
              <div class="modal-stat-value">Robotização ≠ Mediação</div>
              <p class="modal-stat-desc">Em vez de atuar como suporte mediador, a intrusão algorítmica ocupa o lugar das relações intersubjetivas e da autoria humana.</p>
            </div>
            <div class="modal-stat-box" style="border-top: 5px solid #7e22ce; background:#faf5ff;">
              <span class="modal-stat-label">3. NECRODOCÊNCIA (SILVA &amp; LOGUERCIO)</span>
              <div class="modal-stat-value">Professor às Margens</div>
              <p class="modal-stat-desc">Exclusão do sujeito como produtor de conhecimento em uma sociedade cada vez mais focada na (des)informação e na precarização docente.</p>
            </div>
          </div>
        `
      }
    ]
  },

  "s18-sintese": {
    kicker: "SLIDE 18 • SÍNTESE CONSOLIDADA DOS RESULTADOS",
    title: "Quatro Achados Centrais da Revisão (Candido & Loguercio, 2023)",
    tabs: [
      {
        label: "🎯 Mapa de Evidências",
        html: `
          <div class="modal-grid-2">
            <div class="modal-stat-box" style="border-left: 5px solid #0e7490;">
              <span class="modal-stat-label">ACHADOS EMPÍRICOS &amp; CIENTÍFICOS</span>
              <p class="modal-stat-desc">
                <strong>1. Naturalização da IA na Química:</strong> apenas 1 artigo combinado na SciELO e 4 críticos em 139.<br><br>
                <strong>2. Maturidade In Silico:</strong> DENDRAL (1965) → COVID-19/Vacinologia → QSAR/Retrossíntese → Robô-Químico de Liverpool (21h/dia, 100 exp/dia, 22 otimização).
              </p>
            </div>
            <div class="modal-stat-box" style="border-left: 5px solid #be123c;">
              <span class="modal-stat-label">ACHADOS ÉTICOS &amp; SOCIOEDUCACIONAIS</span>
              <p class="modal-stat-desc">
                <strong>3. Assimetria Social:</strong> divisão digital (UNESCO), descarte de profissões (Caruso) e virada da tecnologia serva → senhoria.<br><br>
                <strong>4. Três Pontos de Inflexão:</strong> Subjetividades (Tecnossomo), Sociedades (Controle) e Conhecimentos (Necrodocência).
              </p>
            </div>
          </div>
        `
      }
    ]
  },

  "s19-conclusao": {
    kicker: "SLIDE 19 • CONSIDERAÇÕES FINAIS",
    title: "Pausa Reflexiva, Legislação e o Futuro da Ciência",
    tabs: [
      {
        label: "🧭 Agenda de Debate & Regulação",
        html: `
          <div class="modal-grid-2">
            <div class="modal-stat-box" style="border-top: 5px solid #15803d; background:#f0fdf4;">
              <span class="modal-stat-label">TRANSIÇÃO IN VITRO → IN SILICO</span>
              <div class="modal-stat-value">Risco de Expropriação Humana</div>
              <p class="modal-stat-desc">
                Somos paulatinamente aliciados dos modos manuais/artesanais para nuvens e plataformas automatizadas. A Química legitima sua força na Indústria 4.0 pela produtividade e sustentabilidade — mas precisa decidir <strong>que ciência será essa</strong>.
              </p>
            </div>
            <div class="modal-stat-box" style="border-top: 5px solid #4338ca; background:#eef2ff;">
              <span class="modal-stat-label">TEORIA CRÍTICA &amp; PAUSA REGULATÓRIA</span>
              <div class="modal-stat-value">Amplificar Debates Antes de Decidir</div>
              <p class="modal-stat-desc">
                Dialogando com <strong>Ricardo Antunes</strong> (novos projetos político-econômicos contra o adoecimento social) e citando a carta assinada por <strong>Elon Musk e especialistas (mar/2023)</strong> pedindo tempo para legislação e regulamentação da IA.
              </p>
            </div>
          </div>
        `
      }
    ]
  },

  "s20-debate": {
    kicker: "SLIDE 20 • ENCERRAMENTO & DEBATE COM A TURMA",
    title: "Haverá Espaço para o Humano na Era da Química In Silico?",
    tabs: [
      {
        label: "💬 Perguntas & Reflexão Coletiva",
        html: `
          <div class="modal-stat-box" style="text-align:center; padding: 34px; border: 2px solid #15803d; background: linear-gradient(135deg, #f0fdf4, #eef2ff);">
            <span class="modal-stat-label" style="font-size:1.05rem;">DEBATE ABERTO • ENGENHARIA DA COMPUTAÇÃO + QUÍMICA TEÓRICA</span>
            <div class="modal-stat-value" style="font-size: 2.1rem; color:#0f172a; margin: 10px 0;">
              Como futuros Engenheiros da Computação, vamos projetar IAs que <em>ampliam a potência humana</em> ou que <em>marginalizam o sujeito</em>?
            </div>
            <p class="modal-stat-desc" style="max-width:820px; margin: 0 auto;">
              Obrigado pela atenção! <strong>Gabriel De Mello</strong> &amp; <strong>Amando Luiz da Cruz</strong> — IFSULDEMINAS Campus Poços de Caldas.
            </p>
          </div>
        `
      }
    ]
  }
};

/* ============================================================================
   DOUBLY LINKED LIST — 38 LINEAR PRESENTATION NODES
   Gabriel: Nodes 0..19 (Sum = 420s = 07:00)
   Amando:  Nodes 20..36 (Sum = 420s = 07:00)
   Q&A:     Node 37 (240s = 04:00)
   ============================================================================ */
const RAW_LINEAR_NODES = [
  // ================= BLOCO 1: GABRIEL DE MELLO (420s = 07:00) =================
  { slideIndex: 0, modalId: null, tabIdx: 0, speakerKey: "gabriel", expectedSec: 30,
    shortLabel: "S01 • Capa Oficial", title: "Slide 01: Capa Oficial — IFSULDEMINAS Poços de Caldas",
    tips: ["Cumprimentar professor e turma (Engenharia da Computação)", "Citar Química Nova (2023) — Candido & Loguercio (UFRGS)", "Lançar a pergunta provocadora do título"] },

  { slideIndex: 1, modalId: null, tabIdx: 0, speakerKey: "gabriel", expectedSec: 40,
    shortLabel: "S02 • Introdução", title: "Slide 02: Introdução do Assunto — IA na Química",
    tips: ["Ponto de dispersão: IUPAC Top 10 Tecnologias Emergentes", "IA atravessa química, medicina, educação e subjetividade", "Conectar à ideia de 'vida in silico'"] },

  { slideIndex: 2, modalId: null, tabIdx: 0, speakerKey: "gabriel", expectedSec: 30,
    shortLabel: "S03 • Objetivo", title: "Slide 03: Objetivo do Trabalho e Inversão Histórica",
    tips: ["Objetivo: problematizar IA e Automação na Química (Indústria 4.0)", "Contraste: em 2007 software 'não substituiria especialista'", "Hoje essa lógica começa a se inverter"] },

  { slideIndex: 3, modalId: null, tabIdx: 0, speakerKey: "gabriel", expectedSec: 20,
    shortLabel: "S04 • Metodologia I", title: "Slide 04: Metodologia I — Busca Exploratória SciELO",
    tips: ["Apresentar busca na SciELO em inglês por maior alcance", "Abrir o Funil Bibliométrico para mostrar os números exatos", "Destacar a naturalização da IA nos laboratórios"] },
  { slideIndex: 3, modalId: "s4-funil", tabIdx: 0, speakerKey: "gabriel", expectedSec: 25,
    shortLabel: "S04 • Funil SciELO", title: "Gráfico: Funil SciELO (934 → 139 → 4 vs. 1)",
    tips: ["IA + Química = apenas 1 artigo (Stefani et al., 2007)", "Só IA = 934 → 139 em C&T → só 4 críticos (3 Quaresma, 1 Design)", "IA é citada pelo nome do software, não como IA"] },

  { slideIndex: 4, modalId: null, tabIdx: 0, speakerKey: "gabriel", expectedSec: 25,
    shortLabel: "S05 • Metodologia II", title: "Slide 05: Metodologia II — Arquivização Foucaultiana",
    tips: ["Alargamento de fontes: sites tech, notícias, editais e IUPAC", "Metáfora de Foucault: enunciado é o 'átomo' do discurso", "Abrir esquema de arquivização e marco teórico"] },
  { slideIndex: 4, modalId: "s5-arquivo", tabIdx: 0, speakerKey: "gabriel", expectedSec: 20,
    shortLabel: "S05 • Arquivo", title: "Esquema: Investigação Serial × Acontecimental",
    tips: ["Aquino: 'arquivização' monta o quebra-cabeça de documentos", "Serial (recorte temporal) × Acontecimental (marcos/disputas)", "Marco: Foucault, Deleuze e Paula Sibilia"] },

  { slideIndex: 5, modalId: null, tabIdx: 0, speakerKey: "gabriel", expectedSec: 15,
    shortLabel: "S06 • IUPAC & MCTI", title: "Slide 06: Alvorecer da Indústria 4.0 — IUPAC & MCTI",
    tips: ["Consonância entre IUPAC (global) e MCTI (Brasil)", "Vamos ver o Quadro 1 completo e a Portaria 5109", "Química convocada a liderar a Indústria 4.0"] },
  { slideIndex: 5, modalId: "s6-quadro1", tabIdx: 0, speakerKey: "gabriel", expectedSec: 15,
    shortLabel: "S06 • Quadro 1 IUPAC", title: "Quadro 1: Top 10 Tecnologias Emergentes (2019 & 2020)",
    tips: ["2019: Centenário IUPAC (Garcia-Martinez / Gomollón-Bel)", "2020: Destaque para 'IA Aplicada à Química' e Vacinas de RNA", "Avançar para as 5 Tecnologias Habilitadoras do MCTI"] },
  { slideIndex: 5, modalId: "s6-quadro1", tabIdx: 1, speakerKey: "gabriel", expectedSec: 15,
    shortLabel: "S06 • Portaria MCTI", title: "Portaria MCTI nº 5109 (2021–2023): 5 Habilitadoras",
    tips: ["16/08/2021: foco em inovação intensiva em conhecimento", "5 setores: IA, IoT, Materiais Avançados, Biotec e Nanotec", "Base prévia para digitalização industrial"] },

  { slideIndex: 6, modalId: null, tabIdx: 0, speakerKey: "gabriel", expectedSec: 20,
    shortLabel: "S07 • Raízes IA", title: "Slide 07: Raízes Históricas — Turing, McCarthy e DENDRAL",
    tips: ["IA na química não é tão recente quanto parece", "Turing (1950), McCarthy (1956) e DENDRAL (1965)", "Abrir linha do tempo para detalhar o DENDRAL"] },
  { slideIndex: 6, modalId: "s7-dendral", tabIdx: 0, speakerKey: "gabriel", expectedSec: 20,
    shortLabel: "S07 • DENDRAL 1965", title: "Linha do Tempo: 1950 → 1956 → DENDRAL (Stanford, 1965)",
    tips: ["DENDRAL elucidava moléculas orgânicas via espectrometria de massa", "Um único equipamento em vez de todo um arsenal tradicional", "Desceu das 'torres de marfim' (Pierce & Hohne)"] },

  { slideIndex: 7, modalId: null, tabIdx: 0, speakerKey: "gabriel", expectedSec: 15,
    shortLabel: "S08 • Ciência Dados", title: "Slide 08: Ciência dos Dados — IA, ML, DL, IoT e Big Data",
    tips: ["Sebastian Thrun sugere o nome 'Ciência dos Dados'", "Vamos visualizar as Figuras 1 e 2 do artigo", "Destacar humano (linear) vs. IA (exponencial)"] },
  { slideIndex: 7, modalId: "s8-figuras", tabIdx: 0, speakerKey: "gabriel", expectedSec: 20,
    shortLabel: "S08 • Figura 1 Venn", title: "Figura 1: Ciência dos Dados (Química + Computação + Mat/Est)",
    tips: ["Interseção de 3 domínios (Schleder & Fazzio, 2021)", "Rouhiainen: máquinas passam a ver, ouvir e entender", "Avançar para a Figura 2 (estrutura de camadas)"] },
  { slideIndex: 7, modalId: "s8-figuras", tabIdx: 1, speakerKey: "gabriel", expectedSec: 20,
    shortLabel: "S08 • Figura 2 IA/DL", title: "Figura 2: IoT + Big Data (5Vs) + ML (3 Tipos) + Deep Learning",
    tips: ["ML: Supervisionada, Não Supervisionada e por Reforço", "Deep Learning (redes neurais): Facebook = 4,5 bi traduções/dia", "IoT coleta dados + Big Data processa (5 Vs)"] },

  { slideIndex: 8, modalId: null, tabIdx: 0, speakerKey: "gabriel", expectedSec: 20,
    shortLabel: "S09 • COVID & In Silico", title: "Slide 09: Ano de 2019 — COVID-19 e Química In Silico",
    tips: ["Pandemia (>3M mortes) acelerou compartilhamento de dados e vacinas", "Definir precisamente in vivo, in vitro e in silico", "Abrir comparador da tríade e Quimioinformática"] },
  { slideIndex: 8, modalId: "s9-insilico", tabIdx: 0, speakerKey: "gabriel", expectedSec: 15,
    shortLabel: "S09 • Tríade In Silico", title: "Tríade: In Vivo × In Vitro × In Silico",
    tips: ["In silico = ensaios virtuais/computacionais em software", "Bioinformática inspirou a Quimioinformática", "Passar para QSAR e Retrossíntese"] },
  { slideIndex: 8, modalId: "s9-insilico", tabIdx: 1, speakerKey: "gabriel", expectedSec: 10,
    shortLabel: "S09 • QSAR/Retrossínt.", title: "Quimioinformática no Brasil, QSAR e Retrossíntese",
    tips: ["QSAR prediz propriedades físico-químicas e toxicológicas", "IA já planeja rotas orgânicas por retrossíntese", "Gancho: mas na Inglaterra foram ainda além..."] },

  { slideIndex: 9, modalId: null, tabIdx: 0, speakerKey: "gabriel", expectedSec: 20,
    shortLabel: "S10 • Robô Liverpool", title: "Slide 10: Robô-Químico de Liverpool (Nature, 2020) & MIT",
    tips: ["Apresentar o robô móvel autônomo de laboratório", "Abrir fluxo completo das 5 estações e métricas", "Preparar passagem de bastão para o Amando!"] },
  { slideIndex: 9, modalId: "s10-robo", tabIdx: 0, speakerKey: "gabriel", expectedSec: 25,
    shortLabel: "S10 • Fluxo Robô", title: "Fluxo: 21h/dia, Escuro/UV, 100 exp/dia, 22 Otimização",
    tips: ["Opera 21h/dia no escuro (fotoquímica UV) — 100 exp/dia", "Análise multivariada achou ponto ideal em 22 ensaios", "Químico vira programador → Passo a palavra ao Amando!"] },

  // ================= BLOCO 2: AMANDO LUIZ DA CRUZ (420s = 07:00) =================
  { slideIndex: 10, modalId: null, tabIdx: 0, speakerKey: "amando", expectedSec: 20,
    shortLabel: "S11 • Sustent. & Saúde", title: "Slide 11: Sustentabilidade, Agricultura e Medicina (Da Vinci)",
    tips: ["Confirmar início do bloco do Amando (07:00)", "IA contribui intrinsecamente para Química Verde (menos resíduos)", "Abrir gráfico Da Vinci (5.000 vs. 2.000 cirurgias)"] },
  { slideIndex: 10, modalId: "s11-setores", tabIdx: 1, speakerKey: "amando", expectedSec: 25,
    shortLabel: "S11 • Da Vinci vs Hum.", title: "Gráfico: Robô Da Vinci (>5.000) vs. Humano (~2.000 em 10 anos)",
    tips: ["Agricultura (Russo): 3 eixos — ambiental, social, econômico", "Medicina (Lobo/Fiocruz): Da Vinci atua no Brasil desde 2008", "Currículos médicos e científicos precisam incluir Big Data"] },

  { slideIndex: 11, modalId: null, tabIdx: 0, speakerKey: "amando", expectedSec: 20,
    shortLabel: "S12 • 4 Paradigmas", title: "Slide 12: 4 Paradigmas da Ciência & Engenharia Química",
    tips: ["Química sempre gerou dados (aprendizado indutivo, igual à IA)", "Abrir escada dos 4 paradigmas (Empírico → Dados)", "Conectar à Ciberindústria 4.0 e Meredig"] },
  { slideIndex: 11, modalId: "s12-paradigmas", tabIdx: 0, speakerKey: "amando", expectedSec: 15,
    shortLabel: "S12 • Escada Parad.", title: "Escada: Empírico → Teórico → Computacional → Dados",
    tips: ["1600 Teoria → 1950 Computação → 2000+ Ciência dos Dados", "3 momentos da Eng. Química até a Ciberindústria", "Ver máxima de Meredig na próxima aba"] },
  { slideIndex: 11, modalId: "s12-paradigmas", tabIdx: 1, speakerKey: "amando", expectedSec: 10,
    shortLabel: "S12 • Meredig 2019", title: "Ciberindústria 4.0 & Máxima de Meredig (2019)",
    tips: ["Ler frase de Meredig: cientistas com ML deslocam os sem ML", "Ensino exige linguagens de programação e instrumentação", "Virada crítica: e o impacto ético e humano?"] },

  { slideIndex: 12, modalId: null, tabIdx: 0, speakerKey: "amando", expectedSec: 40,
    shortLabel: "S13 • Ética UNESCO", title: "Slide 13: Marco Ético, UNESCO e Divisão Digital",
    tips: ["Marlova Noleto (UNESCO Brasil): IA centrada no sujeito", "Divisão digital: falta de equipamento, rede e alfabetização", "Caruso (2021): profissões em descarte vs. reciclagem"] },

  { slideIndex: 13, modalId: null, tabIdx: 0, speakerKey: "amando", expectedSec: 20,
    shortLabel: "S14 • 4 Revoluções", title: "Slide 14: 4 Revoluções Industriais — Bônus vs. Ônus",
    tips: ["Vapor → Eletricidade → Computador → Autonomia 4.0", "Abrir balança Bônus Ecológico vs. Ônus Social", "Tecnologia deixa de ser serva e torna-se senhoria"] },
  { slideIndex: 13, modalId: "s14-revolucoes", tabIdx: 1, speakerKey: "amando", expectedSec: 25,
    shortLabel: "S14 • Bônus × Ônus", title: "Balança: Redução de Danos vs. Precarização Pós-Humana",
    tips: ["Bônus: captura de CO₂, reciclagem, tarefas perigosas", "Ônus: intoxicação ambiental, desemprego, marginalização", "Humano nas 'prateleiras' de um mundo pós-humano"] },

  { slideIndex: 14, modalId: null, tabIdx: 0, speakerKey: "amando", expectedSec: 20,
    shortLabel: "S15 • Subjetividades", title: "Slide 15: Inflexão 1 — Subjetividades e o Tecnossomo",
    tips: ["Crítica ao 'admirável mundo novo' salvacionista (Huxley)", "Paula Sibilia, Latour, Stengers e Serres", "Abrir ciclo de retroalimentação do Tecnossomo"] },
  { slideIndex: 14, modalId: "s15-subjetividade", tabIdx: 0, speakerKey: "amando", expectedSec: 25,
    shortLabel: "S15 • Tecnossomo", title: "Ciclo: Upgrade Permanente, Tecnossomo e Algoritmos",
    tips: ["Corpo orgânico visto como obsoleto (upgrade constante)", "Tecnossomo substitui a lógica do cromossomo biológico", "Subserviência, sobrevivência ou potência frente à IA?"] },

  { slideIndex: 15, modalId: null, tabIdx: 0, speakerKey: "amando", expectedSec: 20,
    shortLabel: "S16 • Sociedades", title: "Slide 16: Inflexão 2 — Disciplinar vs. Controle (Deleuze)",
    tips: ["Foucault (arqueologia/epistemes) + Deleuze (Conversações)", "Abrir matriz comparativa Disciplinar vs. Controle", "Destacar as 3 máquinas históricas"] },
  { slideIndex: 15, modalId: "s16-deleuze", tabIdx: 0, speakerKey: "amando", expectedSec: 25,
    shortLabel: "S16 • Matriz Deleuze", title: "Matriz: Confinamento (Energéticas) vs. Gás Contínuo (Cibernéticas)",
    tips: ["Disciplinar: escola/fábrica/hospital fechados (séc. XVIII–XX)", "Controle: monitoramento contínuo — 'um gás' (computadores)", "Não barrar a priori: identificar liberações e sujeições"] },

  { slideIndex: 16, modalId: null, tabIdx: 0, speakerKey: "amando", expectedSec: 45,
    shortLabel: "S17 • Necrodocência", title: "Slide 17: Inflexão 3 — Conhecimento, (Des)informação e Necrodocência",
    tips: ["Racionalidade neoliberal desestrutura escola pública básica", "IA robotiza ensino em vez de atuar como mediação", "Necrodocência (Silva & Loguercio): professor deslocado às margens"] },

  { slideIndex: 17, modalId: null, tabIdx: 0, speakerKey: "amando", expectedSec: 40,
    shortLabel: "S18 • Síntese", title: "Slide 18: Síntese dos Resultados da Revisão",
    tips: ["Consolidar os 4 grandes achados do ensaio", "Conectar lacuna da SciELO + poder in silico + 3 inflexões", "Ponte direta para as Considerações Finais"] },

  { slideIndex: 18, modalId: null, tabIdx: 0, speakerKey: "amando", expectedSec: 45,
    shortLabel: "S19 • Conclusão", title: "Slide 19: Considerações Finais — Pausa Reflexiva e Regulação",
    tips: ["Transição do artesanal/in vitro para o automatizado/in silico", "Pergunta aberta: que ciência será essa e qual o lugar do humano?", "Antunes (teoria crítica) + Elon Musk (pausa e legislação em 2023)"] },

  { slideIndex: 19, modalId: null, tabIdx: 0, speakerKey: "amando", expectedSec: 25,
    shortLabel: "S20 • Fontes", title: "Slide 20: Fontes Bibliográficas (Regra g)",
    tips: ["Citar referência principal (Quím. Nova, 2023) e fontes centrais", "Agradecer ao professor e à turma", "Abrir painel de Perguntas e confirmar fase Q&A (04:00)!"] },

  // ================= FASE FINAL: PERGUNTAS & DEBATE (240s = 04:00) =================
  { slideIndex: 19, modalId: "s20-debate", tabIdx: 0, speakerKey: "perguntas", expectedSec: 240,
    shortLabel: "S20 • Debate (4 min)", title: "Debate Aberto: Perguntas da Turma e do Professor",
    tips: ["Confirmar etapa PERGUNTAS (04:00) no celular", "Consultar Banco de 8 Q&As na aba Roteiro se precisar", "Responder com clareza conectando aos conceitos do artigo"] }
];

class DoublyLinkedNode {
  constructor(data, index) {
    this.index = index;
    this.slideIndex = data.slideIndex;
    this.modalId = data.modalId;
    this.tabIdx = data.tabIdx || 0;
    this.speakerKey = data.speakerKey;
    this.expectedSec = data.expectedSec;
    this.shortLabel = data.shortLabel;
    this.title = data.title;
    this.tips = data.tips || [];
    this.prev = null;
    this.next = null;
  }
}

class DoublyLinkedPresentation {
  constructor(rawNodes) {
    this.nodes = [];
    this.head = null;
    this.tail = null;

    rawNodes.forEach((item, idx) => {
      const node = new DoublyLinkedNode(item, idx);
      if (idx === 0) {
        this.head = node;
      } else {
        const prevNode = this.nodes[idx - 1];
        prevNode.next = node;
        node.prev = prevNode;
      }
      this.tail = node;
      this.nodes.push(node);
    });
  }

  getNode(index) {
    if (index < 0 || index >= this.nodes.length) return this.head;
    return this.nodes[index];
  }

  findBestMatch(slideIndex, modalId, tabIdx = 0) {
    let exact = this.nodes.find(
      (n) => n.slideIndex === slideIndex && n.modalId === (modalId || null) && n.tabIdx === (tabIdx || 0)
    );
    if (exact) return exact;

    let modalMatch = this.nodes.find(
      (n) => n.slideIndex === slideIndex && n.modalId === (modalId || null)
    );
    if (modalMatch) return modalMatch;

    let slideMatch = this.nodes.find((n) => n.slideIndex === slideIndex);
    return slideMatch || this.head;
  }
}

const PRESENTATION_LINKED_LIST = new DoublyLinkedPresentation(RAW_LINEAR_NODES);

/* ============================================================================
   INTELLIGENT HUMAN-FACTOR PREDICTIVE PACING ENGINE (7m + 7m + 4m = 18m)
   ============================================================================ */
class PredictivePacingEngine {
  static evaluate(state) {
    const activePhaseKey = state.speakerPhase || "gabriel";
    const phase = SPEAKER_PHASES[activePhaseKey] || SPEAKER_PHASES.gabriel;
    const currentNode = PRESENTATION_LINKED_LIST.getNode(state.linearNodeIndex || 0);

    const generalElapsed = state.generalElapsedSec || 0;
    const speakerRemaining = state.speakerRemainingSec !== undefined ? state.speakerRemainingSec : phase.budgetSec;

    let remainingContentForSpeaker = 0;
    let remainingNodesCount = 0;
    let ptr = currentNode;
    while (ptr) {
      if (ptr.speakerKey === activePhaseKey) {
        remainingContentForSpeaker += ptr.expectedSec;
        remainingNodesCount++;
      }
      ptr = ptr.next;
    }

    const compressedNeedSec = Math.round(remainingContentForSpeaker * 0.84);
    const speakerDriftSec = speakerRemaining - compressedNeedSec;

    let speakerColor = "green";
    let pacingAdvice = "Ritmo excelente • Continue com naturalidade";

    if (activePhaseKey === "perguntas") {
      if (speakerRemaining <= 30) {
        speakerColor = "red";
        pacingAdvice = "Tempo de perguntas encerrando • Prepare fechamento";
      } else if (speakerRemaining <= 75) {
        speakerColor = "yellow";
        pacingAdvice = "Última pergunta da turma • ~1 min restante";
      } else {
        speakerColor = "green";
        pacingAdvice = "Debate aberto • Conecte aos conceitos do artigo";
      }
    } else {
      if (speakerRemaining <= 15 || speakerDriftSec < -55) {
        speakerColor = "red";
        pacingAdvice = "Atraso crítico neste bloco • Sintetize e avance!";
      } else if (speakerRemaining <= 50 || speakerDriftSec < -18) {
        speakerColor = "yellow";
        pacingAdvice = "Atenção ao ritmo • Resuma os próximos exemplos";
      } else {
        speakerColor = "green";
        pacingAdvice = "Ritmo ideal para os tópicos restantes";
      }
    }

    let remainingTotalSpeechSec = 0;
    let ptrTotal = currentNode;
    while (ptrTotal) {
      if (ptrTotal.speakerKey !== "perguntas") {
        remainingTotalSpeechSec += ptrTotal.expectedSec;
      }
      ptrTotal = ptrTotal.next;
    }

    const predictedTotalSpeechSec = generalElapsed + Math.round(remainingTotalSpeechSec * 0.88);
    let generalColor = "green";
    if (activePhaseKey !== "perguntas") {
      if (predictedTotalSpeechSec > 900 || generalElapsed > 875) {
        generalColor = "red";
      } else if (predictedTotalSpeechSec > 850 || generalElapsed > 815) {
        generalColor = "yellow";
      } else {
        generalColor = "green";
      }
    } else {
      if (generalElapsed > 1140) {
        generalColor = "red";
      } else if (generalElapsed > 1030) {
        generalColor = "yellow";
      } else {
        generalColor = "green";
      }
    }

    return {
      speakerColor,
      generalColor,
      speakerDriftSec,
      predictedTotalSpeechSec,
      remainingNodesCount,
      pacingAdvice
    };
  }
}

/* ============================================================================
   LIGHTWEIGHT QR CODE SVG GENERATOR (Pure JS — Zero External Dependencies!)
   Encodes short LAN URLs (e.g. http://192.168.x.x:8080) for instant scan/visual
   ============================================================================ */
const SimpleQrRenderer = (() => {
  // Minimal deterministic QR-like visual matrix OR real QR Version 2/3 via clean encoder
  // Implementing genuine Byte-Mode QR Code (Version 2-L / 3-L up to 53 chars) so real phones scan it!
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (() => {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 256) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
  }

  function rsGenPoly(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, ecLen) {
    const gen = rsGenPoly(ecLen);
    const res = new Array(ecLen).fill(0);
    for (const b of data) {
      const factor = b ^ res.shift();
      res.push(0);
      for (let i = 0; i < ecLen; i++) {
        res[i] ^= gfMul(gen[i + 1], factor);
      }
    }
    return res;
  }

  // Version 3-L: size 29x29, 55 data codewords, 15 EC codewords, holds up to 53 UTF-8 bytes (plenty for LAN URLs!)
  function encodeV3L(text) {
    const bytes = Array.from(new TextEncoder().encode(text)).slice(0, 53);
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };
    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, 8);
    bytes.forEach((b) => pushBits(b, 8));
    const maxBits = 55 * 8;
    for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    const pads = [0xec, 0x11];
    let pIdx = 0;
    while (bits.length < maxBits) {
      pushBits(pads[pIdx++ & 1], 8);
    }
    const dataCw = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataCw.push(b);
    }
    const ecCw = rsRemainder(dataCw, 15);
    const allCw = dataCw.concat(ecCw);

    const N = 29;
    const mat = Array.from({ length: N }, () => new Int8Array(N).fill(-1));
    const isFunc = Array.from({ length: N }, () => new Uint8Array(N));

    const setMod = (r, c, dark, fn = false) => {
      if (r < 0 || r >= N || c < 0 || c >= N) return;
      mat[r][c] = dark ? 1 : 0;
      if (fn) isFunc[r][c] = 1;
    };

    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr, c = c0 + dc;
          if (r < 0 || r >= N || c < 0 || c >= N) continue;
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const border = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          const center = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setMod(r, c, inOuter && (border || center), true);
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, N - 7);
    drawFinder(N - 7, 0);

    // Alignment pattern at (22, 22) for Version 3
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const d = Math.max(Math.abs(dr), Math.abs(dc));
        setMod(22 + dr, 22 + dc, d !== 1, true);
      }
    }

    // Timing patterns
    for (let i = 8; i < N - 8; i++) {
      setMod(6, i, i % 2 === 0, true);
      setMod(i, 6, i % 2 === 0, true);
    }
    // Dark module
    setMod(N - 8, 8, true, true);

    // Reserve format info areas
    for (let i = 0; i < 9; i++) {
      if (i !== 6) { isFunc[8][i] = 1; isFunc[i][8] = 1; }
    }
    for (let i = 0; i < 8; i++) {
      isFunc[8][N - 1 - i] = 1;
      isFunc[N - 1 - i][8] = 1;
    }

    // Place data bits (zigzag) with Mask 0 ((r + c) % 2 === 0)
    const bitStream = [];
    allCw.forEach((cw) => {
      for (let i = 7; i >= 0; i--) bitStream.push((cw >>> i) & 1);
    });
    let bi = 0;
    for (let right = N - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      const upward = ((right + 1) & 2) === 0;
      for (let step = 0; step < N; step++) {
        const r = upward ? N - 1 - step : step;
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          if (!isFunc[r][c]) {
            const bit = bi < bitStream.length ? bitStream[bi++] : 0;
            const masked = ((r + c) % 2 === 0) ? (bit ^ 1) : bit;
            mat[r][c] = masked;
          }
        }
      }
    }

    // Format info for EC Level L (01) + Mask 0 (000) -> 01000 -> precomputed BCH+XOR = 0x77c4 (111011111000100)
    const fmt = 0x77c4;
    const fmtBits = [];
    for (let i = 14; i >= 0; i--) fmtBits.push((fmt >>> i) & 1);
    // Horizontal & vertical format placement
    const coordsA = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
    const coordsB = [[N-1,8],[N-2,8],[N-3,8],[N-4,8],[N-5,8],[N-6,8],[N-7,8],[8,N-8],[8,N-7],[8,N-6],[8,N-5],[8,N-4],[8,N-3],[8,N-2],[8,N-1]];
    for (let i = 0; i < 15; i++) {
      mat[coordsA[i][0]][coordsA[i][1]] = fmtBits[i];
      mat[coordsB[i][0]][coordsB[i][1]] = fmtBits[i];
    }

    return mat;
  }

  function toSvg(text, size = 148) {
    try {
      const mat = encodeV3L(text);
      const N = mat.length;
      const quiet = 2;
      const total = N + quiet * 2;
      let rects = "";
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          if (mat[r][c] === 1) {
            rects += `<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1"/>`;
          }
        }
      }
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${size}" height="${size}" shape-rendering="crispEdges" style="border-radius:10px; background:#ffffff; border:1px solid #cbd5e1;">
        <rect width="${total}" height="${total}" fill="#ffffff"/>
        <g fill="#0f172a">${rects}</g>
      </svg>`;
    } catch (e) {
      return "";
    }
  }

  return { toSvg };
})();
