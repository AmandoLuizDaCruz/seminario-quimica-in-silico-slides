# 🧪 Haverá Espaço para o Humano na Era da Química *In Silico*?
### Seminário de **Química Teórica** — Bacharelado em Engenharia da Computação (**IFSULDEMINAS — Campus Poços de Caldas**)

<p align="center">
  <img src="./assets/app-icon-512.png" alt="Ícone do App Química In Silico Controle" width="110" />
</p>

📲 **Download Direto do Aplicativo Android (`.apk` com Ícone Customizado + Servidor LAN):**  
👉 **[Baixar `QuimicaInSilicoController.apk` (Release v1.0.0)](https://github.com/AmandoLuizDaCruz/seminario-quimica-in-silico-slides/releases/download/v1.0.0/QuimicaInSilicoController.apk)** *(Servidor HTTP + SSE local embutido no celular • Tema Claro Daylight Crisp)*

📊 **Download Direto do PowerPoint Oficial para Entrega no Google Sala de Aula (`.pptx`):**  
👉 **[Baixar `Seminario_Quimica_In_Silico_IFSULDEMINAS.pptx` (Release v1.0.0)](https://github.com/AmandoLuizDaCruz/seminario-quimica-in-silico-slides/releases/download/v1.0.0/Seminario_Quimica_In_Silico_IFSULDEMINAS.pptx)** *(20 slides • 100% fonte Tahoma • Capa modelo IFSULDEMINAS • Notas de apresentação inclusas)*

🏷️ **Página de Releases:**  
👉 **[Ver Release `v1.0.0`](https://github.com/AmandoLuizDaCruz/seminario-quimica-in-silico-slides/releases/tag/v1.0.0)**

🌐 **Acesso Online (GitHub Pages):**  
👉 **[Painel Mestre Mobile (`index.html`)](https://amandoluizdacruz.github.io/seminario-quimica-in-silico-slides/)** • **[Tela do Projetor (`projetor.html`)](https://amandoluizdacruz.github.io/seminario-quimica-in-silico-slides/projetor.html)**

> **Integrantes do Grupo & Divisão de Tempo (18:00 totais):**
> - **Gabriel De Mello** — **Slides 01 a 10 (`07:00`)**: Capa Oficial, Introdução, Objetivo, Metodologia (SciELO & Arquivização Foucaultiana), Indústria 4.0 (IUPAC & Portaria MCTI), DENDRAL, Ciência dos Dados (Figuras 1 e 2), COVID-19/*In Silico* e Robô-Químico de Liverpool.
> - **Amando Luiz da Cruz** — **Slides 11 a 20 (`07:00`)**: Sustentabilidade/Agricultura/Medicina (Da Vinci), 4 Paradigmas da Ciência & Eng. Química, Marco Ético UNESCO, 4 Revoluções Industriais, 3 Pontos de Inflexão (Subjetividades/Tecnossomo, Sociedade de Controle, Necrodocência), Síntese, Considerações Finais e Fontes Bibliográficas.
> - **Perguntas & Debate (`04:00`)**: Defesa oral com **Banco de 8 Perguntas Prováveis do Professor** integrado na aba `🎙️ Roteiro` do App Android.

> **Artigo Base Analisado:**  
> CANDIDO, J. G.; LOGUERCIO, R. Q. *Haverá espaço para o humano na era da química in silico?* **Química Nova**, Vol. 46, Nº 10, pp. 1031–1039, 2023. DOI: `10.21577/0100-4042.20230081` (UFRGS).

---

## ✅ Conformidade 100% com as Regras do Professor

| Regra do Professor | Como o Projeto Atende |
|---|---|
| **Capa modelo oficial IFSULDEMINAS** (Item *b*) | Logo vetorial fiel do IFSULDEMINAS Campus Poços de Caldas, curso, disciplina, título do artigo e ambos os integrantes no Slide 01 |
| **Mínimo de 18 slides** (Item *c*) | **20 slides completos** (espelhados tanto no Projetor Web quanto no PowerPoint `.pptx`) |
| **Entrega em PowerPoint até 2 dias antes** (Item *f*) | Arquivo pronto [`Seminario_Quimica_In_Silico_IFSULDEMINAS.pptx`](./Seminario_Quimica_In_Silico_IFSULDEMINAS.pptx) |
| **Fonte obrigatória Tahoma** (Item *h*) | 100% dos textos no `.pptx` (auditado via script) e tipografia primária `Tahoma` no projetor web |
| **7 Descritores Obrigatórios** (Item *i*) | Introdução, Objetivo, Metodologia, Resultados, Discussão, Conclusão e Fontes Bibliográficas — destacados na **barra de progresso superior** de cada slide |
| **Domínio do tema & perguntas** (Item *l*) | Teleprompter natural por slide + **Banco de Defesa com 8 Q&As conceituais** no celular |

---

## 🏗️ Arquitetura: App Android Mestre (Tema Claro) + Projetor LAN + PowerPoint

```mermaid
flowchart LR
    subgraph Android["📱 App Android Mestre (QuimicaInSilicoController.apk)"]
        ICON["🧬 Adaptive Icon + Multi-DPI\n(Química In Silico)"]
        UI["Interface Light Daylight Crisp\n(4 Abas + Volume +/- + QR Code)"]
        LL["Lista Duplamente Encadeada\n(37 Nós Lineares + Spotlight 🎯 + Espera ⏸)"]
        TM["Motor Preditivo de Tempo\nGabriel 07:00 → Amando 07:00 → Q&A 04:00"]
        SRV["⚡ LanPresentationServer.java\n(HTTP + SSE 0.0.0.0:8080)"]
    end

    subgraph WiFi["📡 Rede Local (Wi-Fi ou Hotspot do Celular)"]
        LINK["Link & QR Code no App:\nhttp://192.168.x.x:8080"]
    end

    subgraph PC["💻 PC / Projetor da Sala (Navegador)"]
        PROJ["projetor.html (100% Tema Claro • Tahoma)\n20 Slides + Barra dos 7 Descritores + 20 Modais SVG"]
    end

    UI <-->|"AndroidHost JS Bridge"| SRV
    SRV ===>|"Serve HTML/CSS/SVG + Stream SSE (/api/events)"| LINK ===> PROJ
```

---

## ✨ Recursos Turbinados desta Edição

- **100% Tema Claro (*Daylight Crisp*):** Interface limpa e luminosa de alto contraste WCAG AAA tanto no projetor quanto no aplicativo Android (incluindo Status Bar e Navigation Bar claras nativas), sem alternância de tema escuro.
- **Ícone Customizado do App Android:** Emblema vetorial *Química In Silico* (anel benzênico hexagonal fundido a trilhas de circuito de silício e núcleo `Si`) compilado como **Adaptive Icon** (`mipmap-anydpi-v26`) + PNGs em todas as 5 densidades (`mdpi` a `xxxhdpi`).
- **Barra Superior dos 7 Descritores Obrigatórios:** Mostra ao professor em tempo real em qual etapa do item *i* o seminário está (`Capa → Introdução → Objetivo → Metodologia → Resultados → Discussão → Conclusão → Fontes`).
- **Destaque Remoto (`🎯 Spotlight`) & Tela de Espera (`⏸ Standby`):** Realce visual de qualquer card no projetor com um toque ou exiba a tela institucional limpa antes de iniciar.
- **QR Code Dinâmico no App:** A aba `📡 Rede & Tela` gera um QR Code real do endereço IP local (`http://192.168.x.x:8080`) sem depender de internet.
- **Banco de Perguntas da Banca (`❓ Defesa`):** 8 perguntas prováveis do professor de Química Teórica com respostas objetivas baseadas no artigo, acessíveis dentro da aba `🎙️ Roteiro`.

---

## 📑 Mapa Completo dos 20 Slides & Modais SVG

| # | Descritor (Item *i*) | Título do Slide | Apresentador | Tempo | Janela SVG Interativa |
|---|---|---|---|---|---|
| **01** | Capa | Capa Oficial IFSULDEMINAS — Química *In Silico* | Gabriel | 00:30 | Ficha Técnica & Mapa |
| **02** | Introdução | A IA na Química e na Sociedade | Gabriel | 00:40 | Ponto de Dispersão IUPAC |
| **03** | Objetivo | Objetivo do Trabalho e Inversão (2007 → 2023) | Gabriel | 00:30 | Contraste 2007 vs. 2023 |
| **04** | Metodologia (1/2) | Busca Exploratória na SciELO | Gabriel | 00:45 | Funil SciELO (`934→139→4` vs `1`) |
| **05** | Metodologia (2/2) | Arquivização Foucaultiana & Marco Teórico | Gabriel | 00:45 | Serial × Acontecimental |
| **06** | Resultados (1/4) | Indústria 4.0: IUPAC & Portaria MCTI nº 5109 | Gabriel | 00:45 | Quadro 1 (2019/2020) + 5 Habilitadoras |
| **07** | Resultados (2/4) | Turing (1950), McCarthy (1956) e DENDRAL (1965) | Gabriel | 00:40 | Linha do Tempo & DENDRAL |
| **08** | Resultados (3/4) | Ciência dos Dados: IA, ML, DL, IoT e *Big Data* | Gabriel | 00:55 | Figura 1 (Venn) & Figura 2 (Arquitetura) |
| **09** | Resultados (4/4) | Ano de 2019: COVID-19 e Química *In Silico* | Gabriel | 00:45 | Tríade *In Vivo/In Vitro/In Silico* & QSAR |
| **10** | Discussão (1/6) | Automação: Robô-Químico de Liverpool & MIT | Gabriel | 00:45 | Fluxo 21h/dia • 100 exp/dia • 22 otimização |
| **11** | Discussão (2/6) | Sustentabilidade, Agricultura e Medicina (Da Vinci) | Amando | 00:45 | 3 Eixos (Russo) & Da Vinci 5.000 vs. 2.000 |
| **12** | Discussão (3/6) | 4 Paradigmas da Ciência & Engenharia Química | Amando | 00:45 | Escada 4 Paradigmas & Meredig (2019) |
| **13** | Discussão (4/6) | Marco Ético, UNESCO e a Divisão Digital | Amando | 00:40 | Tripé Ético UNESCO & Caruso (2021) |
| **14** | Discussão (5/6) | 4 Revoluções Industriais: Bônus vs. Ônus | Amando | 00:45 | 4 Revoluções & Balança Pós-Humana |
| **15** | Discussão (6/6) | Inflexão 1: Subjetividades e o “Tecnossomo” | Amando | 00:45 | Ciclo Upgrade → Tecnossomo → Algoritmos |
| **16** | Discussão (Inflexão 2) | Inflexão 2: Sociedade Disciplinar vs. de Controle | Amando | 00:45 | Matriz Foucault/Deleuze & 3 Máquinas |
| **17** | Discussão (Inflexão 3) | Inflexão 3: Conhecimentos e “Necrodocência” | Amando | 00:45 | Circuito Neoliberal & Necrodocência |
| **18** | Síntese | Síntese dos Resultados da Revisão | Amando | 00:40 | 4 Achados Consolidados |
| **19** | Conclusão | Considerações Finais: Pausa Reflexiva & Regulação | Amando | 00:45 | *In Vitro→In Silico*, Antunes & Regulação |
| **20** | Fontes | Fontes Bibliográficas & Espaço para Perguntas | Amando | 00:25 + 04:00 | Painel Interativo de Debate |

---

## 🚀 Como Usar na Sala de Aula

1. **Instale o App Android:** Baixe e instale [`QuimicaInSilicoController.apk`](./QuimicaInSilicoController.apk) no celular.
2. **Conecte na mesma rede:** Conecte o celular e o PC da sala no mesmo **Wi-Fi** ou ative o **Roteador Wi-Fi (Hotspot)** do celular e conecte o PC da sala nele.
3. **Abra o Projetor no PC:** Digite no navegador do PC o link exibido no topo do App (ex.: `http://192.168.43.1:8080`). Pressione `F11` (ou o botão `⛶ Tela Cheia`).
4. **Apresente sem olhar para o celular:**
   - Toque em **`✅ Iniciar: Gabriel (07:00)`** e use **`Volume +` / `Volume -`** ou os botões inferiores para avançar pelos 37 nós.
   - No Slide 11, confirme a troca para **`Amando (07:00)`** e, ao final, para **`Perguntas (04:00)`**.

---

## 💻 Comandos de Desenvolvimento

```bash
# Recompilar e assinar o APK Android
./android-app/build_apk.sh

# Rodar o servidor local alternativo a partir do PC (sem APK)
python3 servidor_local.py

# Regenerar o PowerPoint oficial (.pptx) — requer python-pptx e pillow
python3 gerar_powerpoint.py
```
