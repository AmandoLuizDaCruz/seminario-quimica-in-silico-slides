#!/usr/bin/env python3
"""
Gerador Oficial do PowerPoint (.pptx) — Seminário de Química Teórica
IFSULDEMINAS Campus Poços de Caldas — Bacharelado em Engenharia da Computação
Artigo: "Haverá Espaço para o Humano na Era da Química In Silico?" (Candido & Loguercio, 2023)
Equipe: Amando Luiz da Cruz & Gabriel De Mello

Cumpre 100% das regras do professor:
- Capa modelo oficial IFSULDEMINAS Campus Poços de Caldas
- 20 slides (>= 18 exigidos, incluindo capa e fontes bibliográficas)
- Fonte 100% Tahoma em todos os textos
- Todos os 7 descritores obrigatórios do item i
- Tema Claro Daylight Crisp + gráficos em alta resolução + notas de apresentação
"""

import math
import os
import tempfile
from PIL import Image, ImageDraw, ImageFont
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.util import Inches, Pt

ROOT = os.path.dirname(os.path.abspath(__file__))
LOGO_PATH = os.path.join(ROOT, "assets", "logo-ifsuldeminas.png")
ICON_PATH = os.path.join(ROOT, "assets", "app-icon-512.png")
OUT_PPTX = os.path.join(ROOT, "Seminario_Quimica_In_Silico_IFSULDEMINAS.pptx")

# Palette — 100% Light Daylight Crisp Academic
C_BG       = RGBColor(0xF4, 0xF7, 0xFB)
C_WHITE    = RGBColor(0xFF, 0xFF, 0xFF)
C_SURF2    = RGBColor(0xF8, 0xFA, 0xFC)
C_BORDER   = RGBColor(0xCB, 0xD5, 0xE1)
C_INK      = RGBColor(0x0B, 0x12, 0x20)
C_SUB      = RGBColor(0x1E, 0x29, 0x3B)
C_MUTED    = RGBColor(0x47, 0x55, 0x69)

C_EMERALD  = RGBColor(0x15, 0x80, 0x3D)
C_EMER_BG  = RGBColor(0xEC, 0xFD, 0xF5)
C_CYAN     = RGBColor(0x0E, 0x74, 0x90)
C_CYAN_BG  = RGBColor(0xEC, 0xFE, 0xFF)
C_INDIGO   = RGBColor(0x43, 0x38, 0xCA)
C_INDI_BG  = RGBColor(0xEE, 0xF2, 0xFF)
C_AMBER    = RGBColor(0xB4, 0x53, 0x09)
C_AMBR_BG  = RGBColor(0xFF, 0xFB, 0xEB)
C_ROSE     = RGBColor(0xBE, 0x12, 0x3C)
C_ROSE_BG  = RGBColor(0xFF, 0xF1, 0xF2)
C_VIOLET   = RGBColor(0x6D, 0x28, 0xD9)
C_VIOL_BG  = RGBColor(0xF5, 0xF3, 0xFF)
C_IF_RED   = RGBColor(0xD9, 0x26, 0x26)
C_IF_GREEN = RGBColor(0x2F, 0x9E, 0x41)

FONT_NAME = "Tahoma"


def pil_font(sz, bold=False):
    paths = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for p in paths:
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


def draw_centered(d, text, cx, cy, font, fill):
    bb = d.textbbox((0, 0), text, font=font)
    w, h = bb[2] - bb[0], bb[3] - bb[1]
    d.text((cx - w / 2 - bb[0], cy - h / 2 - bb[1]), text, font=font, fill=fill)


# ============================================================================
# HIGH-DPI SCIENTIFIC DIAGRAMS (PNGs embedded in PPTX)
# ============================================================================
def make_scielo_chart(path):
    W, H = 1200, 560
    img = Image.new("RGB", (W, H), (255, 255, 255))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([6, 6, W-6, H-6], radius=22, outline=(203, 213, 225), width=3)
    draw_centered(d, "FUNIL BIBLIOMÉTRICO NA SCIELO (TERMOS EM INGLÊS)", W/2, 46, pil_font(26, True), (11, 18, 32))

    # Left: Combined
    d.rounded_rectangle([36, 92, 430, 518], radius=20, fill=(255, 241, 242), outline=(253, 164, 175), width=3)
    draw_centered(d, "BUSCA COMBINADA", 233, 134, pil_font(22, True), (190, 18, 60))
    draw_centered(d, '"Artificial Intelligence" + "Chemistry"', 233, 168, pil_font(17, True), (136, 19, 55))
    d.ellipse([153, 206, 313, 366], fill=(190, 18, 60))
    draw_centered(d, "1", 233, 286, pil_font(74, True), (255, 255, 255))
    draw_centered(d, "Apenas 1 artigo (Stefani et al., 2007)", 233, 412, pil_font(19, True), (11, 18, 32))
    draw_centered(d, "IA naturalizada nos laboratórios →", 233, 452, pil_font(17, False), (71, 85, 105))
    draw_centered(d, "citada pelo nome do software!", 233, 478, pil_font(17, True), (190, 18, 60))

    # Right: Funnel
    d.rounded_rectangle([466, 92, 1164, 518], radius=20, fill=(248, 250, 252), outline=(203, 213, 225), width=3)
    draw_centered(d, 'BUSCA ISOLADA: "Artificial Intelligence"', 815, 134, pil_font(22, True), (67, 56, 202))
    d.polygon([(496, 170), (1134, 170), (1096, 246), (534, 246)], fill=(67, 56, 202))
    draw_centered(d, "934 artigos encontrados (todas as áreas)", 815, 208, pil_font(21, True), (255, 255, 255))
    d.polygon([(536, 262), (1094, 262), (1056, 338), (574, 338)], fill=(14, 116, 144))
    draw_centered(d, "139 artigos (Engenharia, Ciência, Química, Inovação)", 815, 300, pil_font(17, True), (255, 255, 255))
    d.polygon([(584, 354), (1046, 354), (1012, 430), (618, 430)], fill=(21, 128, 61))
    draw_centered(d, "APENAS 4 com potencialidade crítica!", 815, 392, pil_font(18, True), (255, 255, 255))
    draw_centered(d, "3 de Alexandre Quaresma (consciência) + 1 de Pereira & Botelho (carros autônomos)", 815, 474, pil_font(14, True), (30, 41, 59))
    img.save(path)


def make_fig1_fig2_chart(path):
    W, H = 1320, 520
    img = Image.new("RGBA", (W, H), (255, 255, 255, 255))
    d = ImageDraw.Draw(img)

    # Left: Figura 1 (Venn)
    d.rounded_rectangle([8, 8, 528, 512], radius=20, fill=(248, 250, 252, 255), outline=(203, 213, 225, 255), width=3)
    draw_centered(d, "Figura 1 — Ciência dos Dados (Schleder & Fazzio)", 268, 38, pil_font(18, True), (15, 23, 42))

    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    # Top circle (Química)
    od.ellipse([148, 74, 388, 314], fill=(239, 68, 68, 68), outline=(220, 38, 38, 220), width=4)
    # Bottom-left (Computação)
    od.ellipse([66, 204, 306, 444], fill=(234, 179, 8, 72), outline=(202, 138, 4, 220), width=4)
    # Bottom-right (Matemática)
    od.ellipse([230, 204, 470, 444], fill=(6, 182, 212, 72), outline=(8, 145, 178, 220), width=4)
    img = Image.alpha_composite(img, ov)
    d = ImageDraw.Draw(img)
    draw_centered(d, "Conhecimento:", 268, 136, pil_font(17, True), (153, 27, 27))
    draw_centered(d, "QUÍMICA", 268, 162, pil_font(21, True), (127, 29, 29))
    draw_centered(d, "Ciência da", 142, 336, pil_font(18, True), (133, 77, 14))
    draw_centered(d, "Computação", 142, 362, pil_font(18, True), (133, 77, 14))
    draw_centered(d, "Matemática e", 392, 336, pil_font(18, True), (21, 94, 117))
    draw_centered(d, "Estatística", 392, 362, pil_font(18, True), (21, 94, 117))
    d.ellipse([206, 222, 330, 346], fill=(255, 255, 255, 235), outline=(30, 41, 59, 255), width=3)
    draw_centered(d, "Ciência", 268, 270, pil_font(19, True), (15, 23, 42))
    draw_centered(d, "dos Dados", 268, 296, pil_font(19, True), (15, 23, 42))

    # Right: Figura 2 (Arquitetura)
    d.rounded_rectangle([552, 8, 1312, 512], radius=20, fill=(248, 250, 252, 255), outline=(203, 213, 225, 255), width=3)
    draw_centered(d, "Figura 2 — Estrutura Organizacional da Ciência dos Dados", 932, 38, pil_font(18, True), (15, 23, 42))

    # IoT & Big Data
    d.ellipse([576, 112, 728, 228], fill=(220, 252, 231, 255), outline=(21, 128, 61, 255), width=3)
    draw_centered(d, "IoT", 652, 158, pil_font(22, True), (20, 83, 45))
    draw_centered(d, "Smart / Rede", 652, 188, pil_font(15, False), (22, 101, 52))

    d.ellipse([572, 284, 732, 418], fill=(224, 231, 255, 255), outline=(67, 56, 202, 255), width=3)
    draw_centered(d, "Big Data", 652, 332, pil_font(21, True), (49, 46, 129))
    draw_centered(d, "5 Vs (Vol, Vel,", 652, 362, pil_font(14, False), (67, 56, 202))
    draw_centered(d, "Var, Verac, Val)", 652, 382, pil_font(14, False), (67, 56, 202))

    # Concentric IA -> ML -> DL
    d.ellipse([748, 86, 1292, 468], fill=(254, 249, 195, 255), outline=(202, 138, 4, 255), width=3)
    draw_centered(d, "Inteligência", 832, 168, pil_font(18, True), (133, 77, 14))
    draw_centered(d, "Artificial", 832, 194, pil_font(18, True), (133, 77, 14))
    draw_centered(d, "Softwares &", 822, 294, pil_font(15, True), (113, 63, 18))
    draw_centered(d, "Tecnologias", 822, 318, pil_font(15, True), (113, 63, 18))

    d.ellipse([898, 124, 1276, 434], fill=(207, 250, 254, 255), outline=(8, 145, 178, 255), width=3)
    draw_centered(d, "Machine Learning", 1072, 162, pil_font(18, True), (21, 94, 117))
    draw_centered(d, "• Por Reforço", 974, 224, pil_font(14.5, True), (14, 116, 144))
    draw_centered(d, "• Não Supervisionada", 1018, 356, pil_font(14.5, True), (14, 116, 144))
    draw_centered(d, "• Supervisionada", 1138, 396, pil_font(14.5, True), (14, 116, 144))

    d.ellipse([1048, 190, 1254, 342], fill=(243, 232, 255, 255), outline=(126, 34, 206, 255), width=3)
    draw_centered(d, "Deep Learning", 1151, 244, pil_font(18, True), (88, 28, 135))
    draw_centered(d, "Redes Neurais", 1151, 274, pil_font(15, False), (107, 33, 168))
    draw_centered(d, "4,5 bi trad./dia", 1151, 302, pil_font(14, True), (126, 34, 206))

    img.convert("RGB").save(path)


def make_robo_chart(path):
    W, H = 1280, 440
    img = Image.new("RGB", (W, H), (248, 250, 252))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([6, 6, W-6, H-6], radius=22, outline=(203, 213, 225), width=3)
    draw_centered(d, "CICLO AUTONOMIZADO DO ROBÔ-QUÍMICO — UNIVERSIDADE DE LIVERPOOL (NATURE, 2020)", W/2, 42, pil_font(22, True), (15, 23, 42))

    steps = [
        ("1. Pesagem", "Sólidos e líquidos\n(16 frascos/corrida)", (13, 148, 136), (255, 255, 255)),
        ("2. Purga", "Atmosfera inerte\ne Sonificação", (14, 116, 144), (255, 255, 255)),
        ("3. Fotocatálise", "Radiação UV\nOPERA NO ESCURO!", (67, 56, 202), (238, 242, 255)),
        ("4. Análise", "Cromatografia e\ncoleta de alíquotas", (21, 128, 61), (255, 255, 255)),
        ("5. IA Aprende", "Análise multivariada\n22 EXP → IDEAL!", (21, 128, 61), (236, 253, 245)),
    ]
    bw, bh, gap, ox, oy = 216, 196, 32, 34, 84
    for i, (title, desc, stroke, bg) in enumerate(steps):
        x = ox + i * (bw + gap)
        d.rounded_rectangle([x, oy, x+bw, oy+bh], radius=18, fill=bg, outline=stroke, width=4)
        draw_centered(d, title, x + bw/2, oy + 46, pil_font(21, True), stroke)
        lines = desc.split("\n")
        for li, ln in enumerate(lines):
            draw_centered(d, ln, x + bw/2, oy + 106 + li * 34, pil_font(17, li == 1 and i in (2, 4)), (30, 41, 59))
        if i < 4:
            ax1, ax2, ay = x + bw + 4, x + bw + gap - 4, oy + bh/2
            d.line([(ax1, ay), (ax2-10, ay)], fill=(100, 116, 139), width=5)
            d.polygon([(ax2-12, ay-9), (ax2, ay), (ax2-12, ay+9)], fill=(100, 116, 139))

    # Bottom KPI bar
    d.rounded_rectangle([34, 314, W-34, 404], radius=16, fill=(255, 255, 255), outline=(203, 213, 225), width=2)
    kpis = [
        ("~21 horas / dia", "Inclusive no escuro", (14, 116, 144)),
        ("100 experimentos / dia", "Variações controladas", (21, 128, 61)),
        ("22 ensaios piloto", "Condições ideais via IA", (67, 56, 202)),
        ("Químico = Programador", "Sistema semiautomatizado", (180, 83, 9)),
    ]
    for i, (big, sub, col) in enumerate(kpis):
        cx = 185 + i * 303
        draw_centered(d, big, cx, 346, pil_font(21, True), col)
        draw_centered(d, sub, cx, 378, pil_font(15, False), (71, 85, 105))
    img.save(path)


def make_davinci_chart(path):
    W, H = 1120, 390
    img = Image.new("RGB", (W, H), (255, 255, 255))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([6, 6, W-6, H-6], radius=20, outline=(203, 213, 225), width=3)
    draw_centered(d, "VOLUME CIRÚRGICO EM 10 ANOS NO BRASIL — LOBO / FIOCRUZ (2018)", W/2, 42, pil_font(22, True), (15, 23, 42))

    # Da Vinci Bar
    d.text((54, 96), "Robô-Cirurgião Da Vinci (atuando no Brasil desde 2008)", font=pil_font(20, True), fill=(21, 128, 61))
    d.rounded_rectangle([54, 134, 834, 198], radius=14, fill=(21, 128, 61))
    d.text((78, 152), "Menos invasivo • 2,5× maior escala cirúrgica em 10 anos", font=pil_font(18, True), fill=(255, 255, 255))
    d.text((854, 150), "+5.000 cirurgias", font=pil_font(24, True), fill=(21, 128, 61))

    # Human Bar
    d.text((54, 232), "Média de um Profissional Humano (~200 cirurgias / ano)", font=pil_font(20, True), fill=(67, 56, 202))
    d.rounded_rectangle([54, 270, 366, 334], radius=14, fill=(67, 56, 202))
    d.text((388, 286), "~2.000 cirurgias (em 10 anos)", font=pil_font(24, True), fill=(67, 56, 202))
    img.save(path)


def make_paradigms_chart(path):
    W, H = 1240, 420
    img = Image.new("RGB", (W, H), (255, 255, 255))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([6, 6, W-6, H-6], radius=20, outline=(203, 213, 225), width=3)
    draw_centered(d, "OS 4 PARADIGMAS DA EVOLUÇÃO CIENTÍFICA (ÁLVAREZ-BORROTO ET AL., 2017)", W/2, 38, pil_font(21, True), (15, 23, 42))

    bars = [
        (46, 238, 265, 152, (241, 245, 249), (100, 116, 139), "1º PARADIGMA", "Empírico-Experimental", "Observação e prática\nde bancada"),
        (340, 184, 265, 206, (224, 242, 254), (2, 132, 199), "2º PARADIGMA (1600+)", "Ciência Teórica", "Leis da física, mecânica\ne termodinâmica"),
        (634, 128, 265, 262, (238, 242, 255), (67, 56, 202), "3º PARADIGMA (1950+)", "Ciência Computacional", "Simulações, modelagem\ne dinâmica molecular"),
        (928, 72, 266, 318, (236, 253, 245), (21, 128, 61), "4º PARADIGMA (2000+)", "Ciência dos Dados", "e-Science, IA,\naprendizagem estatística\ne mineração de dados"),
    ]
    for x, y, w, h, bg, col, k, t, desc in bars:
        d.rounded_rectangle([x, y, x+w, y+h], radius=16, fill=bg, outline=col, width=4)
        draw_centered(d, k, x+w/2, y+28, pil_font(16, True), col)
        draw_centered(d, t, x+w/2, y+58, pil_font(18.5, True), (11, 18, 32))
        for li, ln in enumerate(desc.split("\n")):
            draw_centered(d, ln, x+w/2, y+96 + li*25, pil_font(15, False), (51, 65, 85))
    img.save(path)


def make_tecnossomo_chart(path):
    W, H = 1200, 420
    img = Image.new("RGB", (W, H), (255, 255, 255))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([6, 6, W-6, H-6], radius=20, outline=(203, 213, 225), width=3)
    draw_centered(d, "CICLO DE RETROALIMENTAÇÃO: CAPITAL, UPGRADE E TECNOSSOMO (SIBILIA)", W/2, 38, pil_font(21, True), (15, 23, 42))

    boxes = [
        (40, 82, 330, 114, (238, 242, 255), (67, 56, 202), "1. Capital & Neoliberalismo", "Financia tecnologias aceleradas"),
        (830, 82, 330, 114, (254, 243, 199), (180, 83, 9), "2. Corpo Obsoleto (Upgrade)", "Atualização tecnológica permanente"),
        (830, 268, 330, 114, (255, 241, 242), (190, 18, 60), '3. Ajuste ao "Tecnossomo"', "Estética, ética e desejo moldados"),
        (40, 268, 330, 114, (236, 254, 255), (14, 116, 144), "4. Império dos Algoritmos", "Dados capturam escolhas e poder"),
    ]
    for x, y, w, h, bg, col, t, sub in boxes:
        d.rounded_rectangle([x, y, x+w, y+h], radius=16, fill=bg, outline=col, width=3)
        draw_centered(d, t, x+w/2, y+40, pil_font(19, True), col)
        draw_centered(d, sub, x+w/2, y+78, pil_font(16, False), (30, 41, 59))

    # Center question box
    d.rounded_rectangle([420, 162, 780, 304], radius=18, fill=(236, 253, 245), outline=(21, 128, 61), width=4)
    draw_centered(d, "HUMANO FRENTE À MÁQUINA:", 600, 198, pil_font(17, True), (20, 83, 45))
    draw_centered(d, "Subserviência, sobrevivência", 600, 236, pil_font(21, True), (21, 128, 61))
    draw_centered(d, "ou potência?", 600, 268, pil_font(21, True), (21, 128, 61))

    # Arrows
    ac = (100, 116, 139)
    d.line([(374, 132), (820, 132)], fill=ac, width=5); d.polygon([(816, 122), (830, 132), (816, 142)], fill=ac)
    d.line([(995, 198), (995, 258)], fill=ac, width=5); d.polygon([(985, 254), (995, 268), (1005, 254)], fill=ac)
    d.line([(826, 330), (380, 330)], fill=ac, width=5); d.polygon([(384, 320), (370, 330), (384, 340)], fill=ac)
    d.line([(205, 264), (205, 206)], fill=ac, width=5); d.polygon([(195, 210), (205, 196), (215, 210)], fill=ac)
    img.save(path)


# ============================================================================
# PPTX LAYOUT HELPERS (100% TAHOMA + LIGHT DAYLIGHT CRISP)
# ============================================================================
def set_slide_bg(slide, color=C_BG):
    bg = slide.background
    fill = bg.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_rect(slide, x, y, w, h, fill_color, border_color=None, border_pt=1.2, rounded=True):
    shape_type = MSO_SHAPE.ROUNDED_RECTANGLE if rounded else MSO_SHAPE.RECTANGLE
    shp = slide.shapes.add_shape(shape_type, Inches(x), Inches(y), Inches(w), Inches(h))
    if rounded:
        try:
            shp.adjustments[0] = 0.06
        except Exception:
            pass
    shp.fill.solid()
    shp.fill.fore_color.rgb = fill_color
    if border_color:
        shp.line.color.rgb = border_color
        shp.line.width = Pt(border_pt)
    else:
        shp.line.fill.background()
    return shp


def add_text_box(slide, x, y, w, h, text, size=16, bold=False, italic=False, color=C_INK, align=PP_ALIGN.LEFT):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.05)
    tf.margin_right = Inches(0.05)
    tf.margin_top = Inches(0.03)
    tf.margin_bottom = Inches(0.03)
    for idx, line in enumerate(text.split("\n")):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.alignment = align
        r = p.add_run()
        r.text = line
        r.font.name = FONT_NAME
        r.font.size = Pt(size)
        r.font.bold = bold
        r.font.italic = italic
        r.font.color.rgb = color
    return tb


def add_notes(slide, text):
    notes = slide.notes_slide
    notes.notes_text_frame.text = text


def add_standard_chrome(slide, slide_num, descriptor, speaker, title, subtitle):
    set_slide_bg(slide, C_BG)
    # Top white header strip
    add_rect(slide, 0, 0, 13.333, 0.56, C_WHITE, C_BORDER, 0.75, rounded=False)
    # Progress bar along header bottom
    add_rect(slide, 0, 0.54, 13.333 * (slide_num / 20.0), 0.05, C_EMERALD, None, rounded=False)
    # Descriptor pill
    pill = add_rect(slide, 0.45, 0.11, 2.95, 0.34, C_EMER_BG, C_EMERALD, 1.0, rounded=True)
    p_tf = pill.text_frame
    p_tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p_p = p_tf.paragraphs[0]
    p_p.alignment = PP_ALIGN.CENTER
    p_r = p_p.add_run()
    p_r.text = descriptor.upper()
    p_r.font.name = FONT_NAME
    p_r.font.size = Pt(10.5)
    p_r.font.bold = True
    p_r.font.color.rgb = C_EMERALD

    add_text_box(slide, 3.55, 0.13, 6.4, 0.3, "IFSULDEMINAS Poços de Caldas • Química Teórica — Química In Silico", size=10.5, bold=True, color=C_MUTED, align=PP_ALIGN.CENTER)
    add_text_box(slide, 10.1, 0.13, 2.8, 0.3, f"{speaker}  |  SLIDE {slide_num:02d}/20", size=10.5, bold=True, color=C_INDIGO, align=PP_ALIGN.RIGHT)

    # Slide title + subtitle (auto-sized so no title ever wraps over subtitle)
    title_sz = 25 if len(title) <= 55 else (22 if len(title) <= 66 else 20)
    add_text_box(slide, 0.5, 0.70, 12.33, 0.56, title, size=title_sz, bold=True, color=C_INK)
    add_text_box(slide, 0.5, 1.28, 12.33, 0.38, subtitle, size=13.5, italic=False, color=C_MUTED)


def add_card(slide, x, y, w, h, badge, title, bullets, accent=C_EMERALD, badge_bg=C_EMER_BG, font_sz=14.5):
    add_rect(slide, x, y, w, h, C_WHITE, C_BORDER, 1.2, rounded=True)
    # Top accent stripe
    add_rect(slide, x + 0.08, y + 0.02, w - 0.16, 0.08, accent, None, rounded=False)
    # Badge
    if badge:
        add_text_box(slide, x + 0.18, y + 0.16, w - 0.36, 0.28, badge.upper(), size=10.5, bold=True, color=accent)
        title_y = y + 0.44
    else:
        title_y = y + 0.18
    # Estimate if card title wraps to 2 lines based on width
    chars_per_line = max(14, int((w - 0.36) * 5.6))
    title_lines = 2 if len(title) > chars_per_line else 1
    title_h = 0.72 if title_lines == 2 else 0.46
    add_text_box(slide, x + 0.18, title_y, w - 0.36, title_h, title, size=16.5 if w < 3.4 else 17, bold=True, color=C_INK)

    # Bullets
    bul_y = title_y + (0.76 if title_lines == 2 else 0.50)
    tb = slide.shapes.add_textbox(Inches(x + 0.18), Inches(bul_y), Inches(w - 0.36), Inches(h - (bul_y - y) - 0.12))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.02)
    tf.margin_right = Inches(0.02)
    for idx, item in enumerate(bullets):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.space_after = Pt(7)
        p.line_spacing = 1.18
        if isinstance(item, tuple):
            lead, rest = item
            r0 = p.add_run(); r0.text = "▸ "; r0.font.name = FONT_NAME; r0.font.size = Pt(font_sz); r0.font.bold = True; r0.font.color.rgb = accent
            r1 = p.add_run(); r1.text = lead + " "; r1.font.name = FONT_NAME; r1.font.size = Pt(font_sz); r1.font.bold = True; r1.font.color.rgb = C_INK
            r2 = p.add_run(); r2.text = rest; r2.font.name = FONT_NAME; r2.font.size = Pt(font_sz); r2.font.color.rgb = C_SUB
        else:
            r0 = p.add_run(); r0.text = "▸ "; r0.font.name = FONT_NAME; r0.font.size = Pt(font_sz); r0.font.bold = True; r0.font.color.rgb = accent
            r1 = p.add_run(); r1.text = item; r1.font.name = FONT_NAME; r1.font.size = Pt(font_sz); r1.font.color.rgb = C_SUB


def add_callout(slide, tag, text, y=6.55):
    add_rect(slide, 0.5, y, 12.33, 0.68, C_EMER_BG, C_EMERALD, 1.3, rounded=True)
    badge = add_rect(slide, 0.66, y + 0.14, 2.15, 0.4, C_EMERALD, None, rounded=True)
    btf = badge.text_frame
    btf.vertical_anchor = MSO_ANCHOR.MIDDLE
    bp = btf.paragraphs[0]
    bp.alignment = PP_ALIGN.CENTER
    br = bp.add_run()
    br.text = tag.upper()
    br.font.name = FONT_NAME
    br.font.size = Pt(11)
    br.font.bold = True
    br.font.color.rgb = C_WHITE
    add_text_box(slide, 2.96, y + 0.12, 9.72, 0.46, text, size=13.5, bold=True, color=C_INK)


def style_cell(cell, text, size=12, bold=False, color=C_SUB, bg=None):
    if bg:
        cell.fill.solid()
        cell.fill.fore_color.rgb = bg
    cell.vertical_anchor = MSO_ANCHOR.MIDDLE
    tf = cell.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.08)
    tf.margin_right = Inches(0.08)
    tf.margin_top = Inches(0.05)
    tf.margin_bottom = Inches(0.05)
    p = tf.paragraphs[0]
    r = p.add_run()
    r.text = text
    r.font.name = FONT_NAME
    r.font.size = Pt(size)
    r.font.bold = bold
    r.font.color.rgb = color


def build_presentation():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank = prs.slide_layouts[6]

    tmp_dir = tempfile.mkdtemp(prefix="quimica_charts_")
    p_scielo = os.path.join(tmp_dir, "scielo.png")
    p_fig12 = os.path.join(tmp_dir, "fig12.png")
    p_robo = os.path.join(tmp_dir, "robo.png")
    p_davinci = os.path.join(tmp_dir, "davinci.png")
    p_parad = os.path.join(tmp_dir, "paradigmas.png")
    p_tecno = os.path.join(tmp_dir, "tecnossomo.png")

    make_scielo_chart(p_scielo)
    make_fig1_fig2_chart(p_fig12)
    make_robo_chart(p_robo)
    make_davinci_chart(p_davinci)
    make_paradigms_chart(p_parad)
    make_tecnossomo_chart(p_tecno)

    # =========================================================================
    # SLIDE 01 — CAPA OFICIAL (MODELO IFSULDEMINAS CAMPUS POÇOS DE CALDAS)
    # =========================================================================
    s1 = prs.slides.add_slide(blank)
    set_slide_bg(s1, C_WHITE)
    # Accent institutional top ribbon
    add_rect(s1, 0, 0, 3.0, 0.12, C_IF_RED, None, rounded=False)
    add_rect(s1, 3.0, 0, 4.5, 0.12, C_IF_GREEN, None, rounded=False)
    add_rect(s1, 7.5, 0, 5.833, 0.12, C_INDIGO, None, rounded=False)

    # Logo IFSULDEMINAS (top-left matching professor's template)
    s1.shapes.add_picture(LOGO_PATH, Inches(0.85), Inches(0.55), width=Inches(2.35))

    # Course Headings (top-center/right matching professor's template)
    add_text_box(s1, 4.0, 0.72, 8.2, 0.55, "Bacharelado", size=28, bold=True, color=C_INK, align=PP_ALIGN.CENTER)
    add_text_box(s1, 4.0, 1.32, 8.2, 0.55, "Engenharia da Computação", size=28, bold=True, color=C_INK, align=PP_ALIGN.CENTER)
    add_text_box(s1, 4.0, 1.92, 8.2, 0.55, "Química Teórica", size=26, bold=True, color=C_EMERALD, align=PP_ALIGN.CENTER)

    # Center Article Title Card
    add_rect(s1, 0.85, 3.55, 11.63, 2.2, C_SURF2, C_BORDER, 1.5, rounded=True)
    add_rect(s1, 0.85, 3.55, 0.14, 2.2, C_EMERALD, None, rounded=False)
    add_text_box(s1, 1.25, 3.74, 10.9, 1.15, "Haverá Espaço para o Humano na Era da Química In Silico?", size=33, bold=True, color=C_INK, align=PP_ALIGN.CENTER)
    add_text_box(s1, 1.25, 4.92, 10.9, 0.65, "Jorge G. de Candido e Rochele de Q. Loguercio  •  Química Nova, Vol. 46, Nº 10, pp. 1031–1039 (2023) — UFRGS", size=14.5, color=C_MUTED, align=PP_ALIGN.CENTER)

    # Bottom Members (bottom-right matching professor's template)
    add_text_box(s1, 0.85, 6.30, 5.1, 0.65, "Seminário de Artigo Científico  •  Indústria 4.0, Biopolítica e Educação em Ciências", size=11.5, bold=True, color=C_CYAN)
    add_text_box(s1, 5.95, 6.08, 6.50, 0.32, "INTEGRANTES DO GRUPO", size=11, bold=True, color=C_EMERALD, align=PP_ALIGN.RIGHT)
    add_text_box(s1, 5.95, 6.42, 6.50, 0.50, "Amando Luiz da Cruz   •   Gabriel De Mello", size=19, bold=True, color=C_INK, align=PP_ALIGN.RIGHT)
    add_notes(s1, "Gabriel (30s): Cumprimentar o professor e a turma. Apresentar a dupla (Amando Luiz da Cruz e Gabriel De Mello), o artigo publicado em Química Nova (2023) por Candido & Loguercio (UFRGS) e a pergunta central do título.")

    # =========================================================================
    # SLIDE 02 — INTRODUÇÃO DO ASSUNTO
    # =========================================================================
    s2 = prs.slides.add_slide(blank)
    add_standard_chrome(s2, 2, "Introdução do Assunto", "Gabriel De Mello",
                        "A Inteligência Artificial na Química e na Sociedade",
                        "Do ponto de dispersão da IUPAC às possibilidades e tensões de uma vida in silico")
    add_card(s2, 0.5, 1.82, 3.9, 4.48, "PONTO DE DISPERSÃO", "Publicação da IUPAC", [
        ("Top 10 Tecnologias Emergentes:", "lista da IUPAC (2019–2020) dispara a investigação."),
        ("IA na Química:", "reconhecimento formal da IA entre as tecnologias capazes de mudar o mundo."),
        ("Revisão crítica:", "examina a relação entre tecnologia atual, ciência e sujeito humano.")
    ], accent=C_EMERALD)
    add_card(s2, 4.71, 1.82, 3.9, 4.48, "TRANSVERSALIDADE", "Espaços do Saber Atingidos", [
        ("Química & Indústria:", "automação de processos, modelagem e síntese assistida."),
        ("Medicina & Saúde:", "diagnósticos, telemedicina, vacinas e robôs cirúrgicos."),
        ("Educação & Subjetividade:", "transforma modos de ensinar, aprender e existir.")
    ], accent=C_INDIGO)
    add_card(s2, 8.92, 1.82, 3.9, 4.48, "HORIZONTE CRÍTICO", "Pontos de Inflexão", [
        ("Vida in silico:", "o que significa deslocar práticas humanas para o virtual/computacional."),
        ("Educação em Ciências:", "efeitos sobre a formação de futuros cientistas e engenheiros."),
        ("Construção do saber:", "como o próprio ato humano de pensar é reconfigurado.")
    ], accent=C_CYAN)
    add_callout(s2, "EIXO INICIAL", "Tecnologias inteligentes emergem no cotidiano, nos estudos, no trabalho profissional e na construção do conhecimento científico.")
    add_notes(s2, "Gabriel (40s): Explicar que o artigo parte das Top 10 Tecnologias Emergentes da IUPAC para investigar a entrada da IA na Química, medicina, educação e subjetividade humana.")

    # =========================================================================
    # SLIDE 03 — OBJETIVO DO TRABALHO
    # =========================================================================
    s3 = prs.slides.add_slide(blank)
    add_standard_chrome(s3, 3, "Objetivo do Trabalho", "Gabriel De Mello",
                        "Problematizar o Impacto da IA sobre os Sujeitos da Ciência",
                        "O propósito central do ensaio teórico-analítico e a inversão histórica (2007 → 2023)")
    add_card(s3, 0.5, 1.82, 6.0, 4.48, "OBJETIVO EXPLÍCITO", "O Propósito dos Autores", [
        ("Revisar publicações:", "mapear discursos sobre IA, automação e Química in silico."),
        ("Problematizar a Indústria 4.0:", "analisar os movimentos da Química e seus sujeitos na 4ª Revolução Industrial."),
        ("Três inflexões centrais:", "avaliar efeitos quando a IA dobra sujeitos, espaços, sociedade e o pensar científico."),
        ("Olhar ético-crítico:", "contrapor o ufanismo tecnológico a questões sociais, políticas e educacionais.")
    ], accent=C_EMERALD)
    add_card(s3, 6.83, 1.82, 6.0, 4.48, "INVERSÃO HISTÓRICA", "De 2007 a 2023: O Especialista em Xeque", [
        ("Visão em 2007 (Stefani et al.):", '“Dificilmente o software irá substituir a inteligência do especialista.”'),
        ("Percepção de época:", "software visto apenas como apoio passivo para prever estruturas."),
        ("Inversão em 2023:", "redes neurais, retrossíntese autônoma e robôs móveis reduzem a intervenção humana."),
        ("Questão central:", "haverá espaço para o humano na era da Química in silico?")
    ], accent=C_ROSE)
    add_callout(s3, "PERGUNTA CENTRAL", "Quais efeitos a Indústria 4.0 e a Química In Silico produzem sobre nossa sociedade, ciência e subjetividade?")
    add_notes(s3, "Gabriel (30s): Enfatizar o objetivo explícito do ensaio e contrastar a frase de 2007 com a inversão observada em 2023.")

    # =========================================================================
    # SLIDE 04 — METODOLOGIA I (SCIELO + FUNIL PNG)
    # =========================================================================
    s4 = prs.slides.add_slide(blank)
    add_standard_chrome(s4, 4, "Metodologia (1/2)", "Gabriel De Mello",
                        "1º Movimento: Pesquisa Exploratória na Plataforma SciELO",
                        "Busca com descritores em inglês revela a escassez crítica e a naturalização da IA na Química")
    s4.shapes.add_picture(p_scielo, Inches(0.5), Inches(1.78), width=Inches(8.35))
    add_card(s4, 9.05, 1.78, 3.78, 4.54, "POR QUE A IA 'SOME'?", "Invisibilidade na Química", [
        ("Naturalização:", "tecnologias robotizadas estão dispersas e integradas sem questionamento."),
        ("Nome do software:", "artigos citam o programa ou equipamento diretamente."),
        ("Sem rótulo de IA:", "não aparecem como processo computer-assisted."),
        ("Conclusão da busca:", "faltava literatura crítica consolidada na área.")
    ], accent=C_AMBER, font_sz=13.5)
    add_callout(s4, "PRÓXIMO PASSO", "A escassez de análises críticas na SciELO levou os autores a um 2º movimento metodológico: a arquivização foucaultiana.")
    add_notes(s4, "Gabriel (45s): Destacar os números exatos do funil SciELO: IA+Chemistry = 1 artigo (2007); só IA = 934 -> 139 em C&T -> apenas 4 críticos (3 de Quaresma, 1 de Pereira & Botelho).")

    # =========================================================================
    # SLIDE 05 — METODOLOGIA II (ARQUIVIZAÇÃO FOUCAULTIANA)
    # =========================================================================
    s5 = prs.slides.add_slide(blank)
    add_standard_chrome(s5, 5, "Metodologia (2/2)", "Gabriel De Mello",
                        "2º Movimento: Arquivização Foucaultiana & Marco Teórico",
                        "Ampliação das fontes heterogêneas para revelar tensões, paradigmas e jogos de poder")
    add_card(s5, 0.5, 1.82, 3.9, 4.48, "ANÁLISE DO DISCURSO", "Enunciado = 'Átomo'", [
        ("Michel Foucault:", "em A Arqueologia do Saber, compara enunciado ao átomo na Química."),
        ("Função em rede:", "o enunciado só ganha sentido associado num campo enunciativo."),
        ("Fontes alargadas:", "sites de tecnologia, editais, notícias, relatórios da IUPAC e periódicos.")
    ], accent=C_INDIGO)
    add_card(s5, 4.71, 1.82, 3.9, 4.48, "ARQUIVIZAÇÃO (AQUINO)", "Serial ⇄ Acontecimental", [
        ("Montagem de quebra-cabeça:", "reordena documentos heterogêneos em torno de problemas concretos."),
        ("Investigação serial:", "somatória de documentos num recorte temporal."),
        ("Investigação acontecimental:", "marcos, revoluções, tratados e disputas que orientam cortes.")
    ], accent=C_CYAN)
    add_card(s5, 8.92, 1.82, 3.9, 4.48, "MARCO TEÓRICO-ANALÍTICO", "Diálogo de Lentes", [
        ("Novo paradigma técnico:", "Gasteiger, Álvarez-Borroto, MIT e Universidade de Liverpool."),
        ("Crítica ética e social:", "Paula Sibilia (subjetividade), Foucault (disciplina/biopolítica) e Deleuze (controle)."),
        ("Olhar UNESCO:", "questionamentos ético-econômicos de Luiz Antônio Cruz Caruso.")
    ], accent=C_EMERALD)
    add_callout(s5, "CORPUS DE PESQUISA", "A justaposição de ditos sobre tecnologia em fontes científicas, midiáticas e estatais traça os discursos atuais sobre a IA.")
    add_notes(s5, "Gabriel (45s): Explicar a metáfora química de Foucault (enunciado = átomo do discurso), a arquivização de Aquino (serial vs acontecimental) e o marco teórico.")

    # =========================================================================
    # SLIDE 06 — RESULTADOS (1/4): IUPAC QUADRO 1 & PORTARIA MCTI 5109
    # =========================================================================
    s6 = prs.slides.add_slide(blank)
    add_standard_chrome(s6, 6, "Resultados (1/4)", "Gabriel De Mello",
                        "Alvorecer da Indústria 4.0: IUPAC & Portaria MCTI nº 5109",
                        "Consonância entre a Química global (Quadro 1) e as prioridades de fomento do Brasil")

    # Native Table recreating Quadro 1 (IUPAC 2019 & 2020)
    tbl_shape = s6.shapes.add_table(3, 2, Inches(0.5), Inches(1.82), Inches(7.7), Inches(4.45))
    tbl = tbl_shape.table
    tbl.columns[0].width = Inches(1.50)
    tbl.columns[1].width = Inches(6.20)
    style_cell(tbl.cell(0, 0), "ANO", 13, True, C_WHITE, C_EMERALD)
    style_cell(tbl.cell(0, 1), "QUADRO 1 — TOP 10 TECNOLOGIAS EMERGENTES NA QUÍMICA (IUPAC)", 13, True, C_WHITE, C_EMERALD)
    style_cell(tbl.cell(1, 0), "2019\n(100 anos)", 13, True, C_CYAN, C_CYAN_BG)
    style_cell(tbl.cell(1, 1), "Nanopesticidas; organocatálise enantiosseletiva; baterias em estado sólido; reações em fluxo; extrusão reativa; estruturas metal-orgânicas (MOFs); evolução direcionada de enzimas; plásticos em monômeros; polimerização radicalar reversível; bioimpressão 3D.", 12.5, False, C_SUB, C_WHITE)
    style_cell(tbl.cell(2, 0), "2020\n(Finalistas)", 13, True, C_EMERALD, C_EMER_BG)
    style_cell(tbl.cell(2, 1), "★ INTELIGÊNCIA ARTIFICIAL APLICADA À QUÍMICA; emissão induzida em estado agregado; baterias dual-íon; química inorgânica de alta pressão; portão de líquidos; macrômeros p/ reciclagem; microbioma e bioativos; nanossensores; diagnóstico rápido; vacinas de RNA.", 12.5, True, C_INK, C_EMER_BG)

    add_card(s6, 8.45, 1.82, 4.38, 4.45, "BRASIL • 16/08/2021", "Portaria MCTI nº 5109", [
        ("Prioridades 2021–2023:", "incentivo a produtos intensivos em conhecimento científico e tecnológico."),
        ("5 Tecnologias Habilitadoras:", "(i) Inteligência Artificial; (ii) Internet das Coisas (IoT); (iii) Materiais Avançados; (iv) Biotecnologia; (v) Nanotecnologia."),
        ("Papel na Indústria 4.0:", "elementos prévios que aceleram a digitalização industrial.")
    ], accent=C_INDIGO, font_sz=13.5)
    add_callout(s6, "CONSONÂNCIA", "IUPAC (Garcia-Martinez / Gomollón-Bel) e MCTI alinham-se ao convocar a Química via IA para a Indústria 4.0.")
    add_notes(s6, "Gabriel (45s): Apresentar o Quadro 1 da IUPAC (centenário 2019 e finalistas 2020 destacando IA na Química) em paralelo às 5 Tecnologias Habilitadoras da Portaria MCTI 5109.")

    # =========================================================================
    # SLIDE 07 — RESULTADOS (2/4): TURING, MCCARTHY & DENDRAL
    # =========================================================================
    s7 = prs.slides.add_slide(blank)
    add_standard_chrome(s7, 7, "Resultados (2/4)", "Gabriel De Mello",
                        "Raízes Históricas: Turing (1950), McCarthy (1956) e DENDRAL (1965)",
                        "A Inteligência Artificial aplicada à Química tem raízes pioneiras de quase seis décadas")
    add_card(s7, 0.5, 1.82, 3.85, 4.48, "1950 • ORIGEM CONCEITUAL", "Alan Turing", [
        ("Publicação marco:", "“As Máquinas Podem Pensar?” (1950)."),
        ("Aprendizagem:", "apresenta capacidade de aprendizado por imitação."),
        ("Alcance intelectual:", "vislumbra máquinas atuando em campos puramente intelectuais.")
    ], accent=C_CYAN)
    add_card(s7, 4.74, 1.82, 3.85, 4.48, "1956 • BATISMO DO CAMPO", "John McCarthy (Dartmouth)", [
        ("Simpósio de Dartmouth:", "encontro interdisciplinar em Hanover (matemática, neurofisiologia, economia, psicologia)."),
        ("Cunha o termo 'IA':", "reduzir processos investigativos a simulações em máquina."),
        ("Além de algoritmos:", "identificar padrões e extrair conhecimentos.")
    ], accent=C_INDIGO)
    add_card(s7, 8.98, 1.82, 3.85, 4.48, "1965 • PIONEIRO NA QUÍMICA", "Projeto DENDRAL (Stanford)", [
        ("1ª IA na Química:", "elucidação de estruturas de moléculas orgânicas desconhecidas."),
        ("1 equipamento vs. arsenal:", "usava dados apenas de espectrometria de massa."),
        ("Legado (Gasteiger):", "gerou programas derivados como suporte a problemas práticos.")
    ], accent=C_EMERALD)
    add_callout(s7, "PIERCE & HOHNE", "A tecnologia de Inteligência Artificial “desceu das torres de marfim” para transformar as práticas científicas cotidianas.")
    add_notes(s7, "Gabriel (40s): Conectar Turing (1950) e McCarthy (1956) ao pioneiro Projeto DENDRAL de Stanford (1965), que substituiu um arsenal inteiro de técnicas por dados de um espectrômetro de massa.")

    # =========================================================================
    # SLIDE 08 — RESULTADOS (3/4): CIÊNCIA DOS DADOS (FIGURAS 1 E 2)
    # =========================================================================
    s8 = prs.slides.add_slide(blank)
    add_standard_chrome(s8, 8, "Resultados (3/4)", "Gabriel De Mello",
                        "Ciência dos Dados: IA, Machine Learning, Deep Learning, IoT & Big Data",
                        "Reprodução estruturada das Figuras 1 e 2 do artigo (p. 1033) e salto linear vs. exponencial")
    s8.shapes.add_picture(p_fig12, Inches(0.5), Inches(1.76), width=Inches(12.33))
    add_callout(s8, "ROUHIAINEN & THRUN", "ML: Supervisionada, Não Supervisionada e por Reforço. Deep Learning simula sinapses. Humano lineariza; IA escala exponencialmente!")
    add_notes(s8, "Gabriel (55s): Explicar Figura 1 (Química + Computação + Mat/Estatística = Ciência dos Dados, termo sugerido por Sebastian Thrun) e Figura 2 (IoT + Big Data 5Vs + ML 3 tipos + Deep Learning / 4,5 bi traduções/dia no Facebook).")

    # =========================================================================
    # SLIDE 09 — RESULTADOS (4/4): COVID-19 & QUÍMICA IN SILICO
    # =========================================================================
    s9 = prs.slides.add_slide(blank)
    add_standard_chrome(s9, 9, "Resultados (4/4)", "Gabriel De Mello",
                        "O Emblemático Ano de 2019: COVID-19 e Química In Silico",
                        "Da corrida global por vacinas à consolidação da Quimioinformática, QSAR e Retrossíntese")
    add_card(s9, 0.5, 1.82, 6.0, 4.48, "PANDEMIA SARS-COV-2 (2019+)", "Mobilização Científica & IA", [
        ("Gravidade global:", ">3 milhões de mortes (3.694.050 na Johns Hopkins até jun/2020)."),
        ("Dados em rede:", "compartilhamento maciço de códigos genéticos e modelagem de proteínas."),
        ("Vacinologia + IA:", "ensaios in silico aceleraram múltiplas vacinas, diagnóstico e terapias."),
        ("Tríade experimental:", "In vivo (no corpo) • In vitro (fora do corpo/lab) • In silico (computacional/virtual).")
    ], accent=C_ROSE)
    add_card(s9, 6.83, 1.82, 6.0, 4.48, "NOVO CAMPO INTERDISCIPLINAR", "Quimioinformática no Brasil", [
        ("Definição:", "interface da Química com Computação e Estatística para síntese e análise in silico."),
        ("Disciplinas no Brasil:", "quimiometria, química computacional, dinâmica molecular e espectroscopia."),
        ("Estudos QSAR:", "predição matemática de propriedades físico-químicas, toxicológicas e ecotoxicológicas."),
        ("Retrossíntese por IA:", "sistemas inteligentes planejando rotas sintéticas orgânicas — antes tarefa intelectual exclusiva do químico.")
    ], accent=C_EMERALD)
    add_callout(s9, "PONTE LABORATORIAL", "Da simulação virtual in silico, a IA avançou para a automação física autônoma dentro do laboratório químico.")
    add_notes(s9, "Gabriel (45s): Definir precisamente in vivo, in vitro e in silico; explicar o papel da COVID-19, da Bioinformática/Quimioinformática, QSAR e retrossíntese.")

    # =========================================================================
    # SLIDE 10 — DISCUSSÃO (1/6): ROBÔ-QUÍMICO LIVERPOOL & MIT
    # =========================================================================
    s10 = prs.slides.add_slide(blank)
    add_standard_chrome(s10, 10, "Discussão (1/6)", "Gabriel De Mello",
                        "Automação Laboratorial: Robô-Químico de Liverpool & MIT",
                        "O alcance físico da IA no fazer diário do químico e o novo papel humano como programador")
    s10.shapes.add_picture(p_robo, Inches(0.5), Inches(1.80), width=Inches(12.33))
    add_callout(s10, "TRANSIÇÃO → AMANDO", "Também no MIT braços robóticos executam sínteses. O químico torna-se programador — e o debate agora amplia-se para outros setores e a ética!")
    add_notes(s10, "Gabriel (45s): Descrever o ciclo do Robô-Químico de Liverpool (Nature, 2020): 21h/dia, opera no escuro (UV), 100 exp/dia, 22 ensaios multivariados até condição ideal. Citar MIT e passar a palavra para Amando!")

    # =========================================================================
    # SLIDE 11 — DISCUSSÃO (2/6): SUSTENTABILIDADE, AGRICULTURA & MEDICINA
    # =========================================================================
    s11 = prs.slides.add_slide(blank)
    add_standard_chrome(s11, 11, "Discussão (2/6)", "Amando Luiz da Cruz",
                        "IA na Sustentabilidade, Agricultura e Medicina Pública (Da Vinci)",
                        "Processos mais limpos, os 3 eixos agrícolas de Russo (2020) e o impacto na saúde (Lobo / Fiocruz)")
    add_card(s11, 0.5, 1.74, 5.95, 2.66, "QUÍMICA VERDE & AGRICULTURA (LEONARD; RUSSO)", "Sustentabilidade em 3 Eixos", [
        ("Química limpa:", "otimizar rotas com IA reduz resíduos intrinsecamente."),
        ("Eixo Ambiental & Social:", "menos agrotóxicos/poluição + apoio técnico ao agricultor."),
        ("Eixo Econômico:", "gestão de dados, burocracia e lucro produtivo.")
    ], accent=C_EMERALD, font_sz=12.0)
    add_card(s11, 6.72, 1.74, 6.11, 2.66, "MEDICINA PÚBLICA (LUIZ LOBO — FIOCRUZ)", "Consultas, Desinformação & Big Data", [
        ("Tempo de consulta:", "médicos perdem tempo desmistificando buscas na web."),
        ("IA na saúde:", "teleatendimento, análise de imagens e cirurgia robótica."),
        ("Currículos:", "urgência de capacitar médicos no uso de Big Data.")
    ], accent=C_INDIGO, font_sz=12.0)
    s11.shapes.add_picture(p_davinci, Inches(2.55), Inches(4.52), width=Inches(8.2))
    add_notes(s11, "Amando (45s): Abrir o Bloco 2 conectando Química Verde (Leonard), Agricultura em 3 eixos (Russo, 2020) e Medicina (Lobo/Fiocruz) com o comparativo do Robô Da Vinci (>5.000 cirurgias vs ~2.000 de um humano em 10 anos).")

    # =========================================================================
    # SLIDE 12 — DISCUSSÃO (3/6): 4 PARADIGMAS & ENGENHARIA QUÍMICA
    # =========================================================================
    s12 = prs.slides.add_slide(blank)
    add_standard_chrome(s12, 12, "Discussão (3/6)", "Amando Luiz da Cruz",
                        "Os 4 Paradigmas da Ciência & 3 Momentos da Engenharia Química",
                        "Química e IA compartilham o aprendizado indutivo — inaugurando a Ciberindústria 4.0")
    s12.shapes.add_picture(p_parad, Inches(0.5), Inches(1.74), width=Inches(12.33))
    add_rect(s12, 0.5, 5.88, 6.1, 1.35, C_WHITE, C_CYAN, 1.5, rounded=True)
    add_text_box(s12, 0.68, 5.96, 5.75, 0.28, "3 MOMENTOS DA ENGENHARIA QUÍMICA", size=11, bold=True, color=C_CYAN)
    add_text_box(s12, 0.68, 6.24, 5.75, 0.92, "1) Pré-científico  →  2) Operações Unitárias (combustíveis & biomateriais)  →  3) Ciberindústria 4.0: ensino precisa priorizar linguagens de programação e instrumentação.", size=12.5, color=C_SUB)

    add_rect(s12, 6.78, 5.88, 6.05, 1.35, C_INDI_BG, C_INDIGO, 1.8, rounded=True)
    add_text_box(s12, 6.96, 5.96, 5.7, 0.28, "MÁXIMA DA COMPUTAÇÃO (MEREDIG, 2019)", size=11, bold=True, color=C_INDIGO)
    add_text_box(s12, 6.96, 6.24, 5.7, 0.92, "“Machine learning não vai deslocar os cientistas, mas os cientistas que usam machine learning irão deslocar aqueles que não a usam.”", size=13, bold=True, italic=True, color=C_INK)
    add_notes(s12, "Amando (45s): Explicar que Química e IA partem de dados (aprendizado indutivo), percorrer os 4 paradigmas, os 3 momentos da Engenharia Química até a Ciberindústria e ler a máxima de Meredig (2019).")

    # =========================================================================
    # SLIDE 13 — DISCUSSÃO (4/6): MARCO ÉTICO & UNESCO
    # =========================================================================
    s13 = prs.slides.add_slide(blank)
    add_standard_chrome(s13, 13, "Discussão (4/6)", "Amando Luiz da Cruz",
                        "Marco Ético, UNESCO e o Desafio da “Divisão Digital”",
                        "A virada crítica do artigo: colocar o sujeito humano no centro do avanço da IA")
    add_card(s13, 0.5, 1.82, 3.9, 4.48, "MARLOVA NOLETO (UNESCO)", "Divisão Digital", [
        ("Urgência ética:", "pensar a IA sob um marco ético centrado no sujeito."),
        ("Acesso desigual:", "falta de equipamentos e internet exposta pela pandemia de COVID-19."),
        ("(An)alfabetização digital:", "desigualdade no uso e domínio efetivo de aplicativos e plataformas.")
    ], accent=C_ROSE)
    add_card(s13, 4.71, 1.82, 3.9, 4.48, "LUIZ A. C. CARUSO (2021)", "Descarte de Profissões", [
        ("Reconfiguração do trabalho:", "algumas profissões perdem relevância e outras entram em descarte."),
        ("Alvo vulnerável:", "cursos técnicos, profissionalizantes e atividades manuais."),
        ("Nova polarização:", "incentivo concentrado apenas nas ocupações de alta tecnologia.")
    ], accent=C_AMBER)
    add_card(s13, 8.92, 1.82, 3.9, 4.48, "AGENDA EDUCACIONAL", "Reciclagem & Cooperação", [
        ("Formação contínua:", "integrar o ensino das novas tecnologias na formação inicial e continuada."),
        ("Reingresso produtivo:", "reciclagem de trabalhadores deslocados pela automação."),
        ("Meta UNESCO:", "cooperação que reduza desigualdades sociais e prime pela sustentabilidade.")
    ], accent=C_EMERALD)
    add_callout(s13, "PONTO DE INFLEXÃO", "A narrativa otimista de que a IA apenas “facilita” dificulta enxergar o impacto sócio-epistêmico sobre o sujeito cientista.")
    add_notes(s13, "Amando (40s): Introduzir a segunda grande metade crítica do texto a partir da UNESCO (Marlova Noleto), da divisão digital e da prospecção de Caruso (2021).")

    # =========================================================================
    # SLIDE 14 — DISCUSSÃO (5/6): 4 REVOLUÇÕES & BÔNUS VS ÔNUS
    # =========================================================================
    s14 = prs.slides.add_slide(blank)
    add_standard_chrome(s14, 14, "Discussão (5/6)", "Amando Luiz da Cruz",
                        "Das 4 Revoluções Industriais ao Mundo Pós-Humano: Bônus vs. Ônus",
                        "Quando a tecnologia, antes entendida a serviço do humano, torna-se sua senhoria")
    add_card(s14, 0.5, 1.82, 6.0, 4.48, "LINHA HISTÓRICA INDUSTRIAL", "As 4 Viradas Tecnológicas", [
        ("1ª Revolução (Vapor):", "maquinização; origina indústrias química e elétrica."),
        ("2ª Revolução (Eletricidade):", "industrialização em massa e expansão produtiva."),
        ("3ª Revolução (Computador):", "Era da Informação; robôs automatizam, mas humanos mantêm o controle."),
        ("4ª Revolução (Indústria 4.0):", "redução acelerada do humano; máquinas potencialmente autônomas.")
    ], accent=C_INDIGO)
    add_card(s14, 6.83, 1.82, 6.0, 4.48, "CONTRADIÇÃO CAPITALISTA", "Bônus Ecológico vs. Ônus Social", [
        ("Bônus (Redução de danos):", "trabalhos perigosos, captura de CO₂, reciclagem de efluentes, economia de água e materiais biodegradáveis."),
        ("Ônus histórico:", "intoxicação atmosférica/hídrica/terrestre, desemprego e adoecimento populacional."),
        ("Efeito pós-humano:", "tecnologias paliativas marginalizam e autoexcluem humanos; tecnologia passa de serva a senhoria.")
    ], accent=C_ROSE)
    add_callout(s14, "ADMIRÁVEL MUNDO NOVO", "Contra a promessa salvacionista de cada revolução (Aldous Huxley), o artigo destaca 3 pontos de inflexão para a educação em ciências.")
    add_notes(s14, "Amando (45s): Percorrer as 4 Revoluções Industriais, contrastar o bônus ambiental com o ônus social histórico e introduzir os 3 Pontos de Inflexão.")

    # =========================================================================
    # SLIDE 15 — DISCUSSÃO (6/6): INFLEXÃO 1 — SUBJETIVIDADES & TECNOSSOMO
    # =========================================================================
    s15 = prs.slides.add_slide(blank)
    add_standard_chrome(s15, 15, "Discussão — Inflexão 1", "Amando Luiz da Cruz",
                        "Ponto de Inflexão 1: Subjetividades, Upgrade e o “Tecnossomo”",
                        "Paula Sibilia, Latour, Stengers, Serres e Bernardi & Barbieri frente ao império dos algoritmos")
    s15.shapes.add_picture(p_tecno, Inches(0.66), Inches(1.74), width=Inches(12.0))
    add_callout(s15, "BERNARDI & BARBIERI", "O não uso das tecnologias nos torna obsoletos; o uso indiscriminado captura tempo, desejo e relações intersubjetivas.")
    add_notes(s15, "Amando (45s): Explicar o ciclo de retroalimentação de Paula Sibilia: corpo obsoleto exigindo upgrade constante, conceito de tecnossomo (substituindo cromossomo) e captura do desejo pelos algoritmos.")

    # =========================================================================
    # SLIDE 16 — DISCUSSÃO: INFLEXÃO 2 — SOCIEDADES (FOUCAULT & DELEUZE)
    # =========================================================================
    s16 = prs.slides.add_slide(blank)
    add_standard_chrome(s16, 16, "Discussão — Inflexão 2", "Amando Luiz da Cruz",
                        "Ponto de Inflexão 2: Sociedade Disciplinar vs. Sociedade de Controle",
                        "Mudanças de epistemes (Foucault) e o diagnóstico pós-2ª Guerra de Gilles Deleuze")

    t16 = s16.shapes.add_table(4, 4, Inches(0.5), Inches(1.82), Inches(12.33), Inches(3.25)).table
    t16.columns[0].width = Inches(2.5)
    t16.columns[1].width = Inches(3.2)
    t16.columns[2].width = Inches(3.63)
    t16.columns[3].width = Inches(3.0)
    headers = ["REGIME SOCIAL", "MECANISMO DOMINANTE", "ESPAÇOS E FORMA", "MÁQUINA ASSOCIADA"]
    for ci, h in enumerate(headers):
        style_cell(t16.cell(0, ci), h, 12.5, True, C_WHITE, C_INDIGO)
    rows = [
        ("Soberania", "Poder soberano tradicional", "Território / dominação direta", "Máquinas simples ou dinâmicas", C_WHITE),
        ("Disciplinar\n(séc. XVIII–XX)", "Confinamento e vigilância espacial", "Prisão, hospital, fábrica, escola, família (em crise pós-2ª Guerra)", "Máquinas energéticas", C_SURF2),
        ("Controle\n(Contemporânea)", "Controle contínuo e comunicação instantânea", "Hospitais/universidades abertas, empresas (“uma alma, um gás”)", "Cibernéticas e computadores", C_INDI_BG),
    ]
    for ri, (c0, c1, c2, c3, bg) in enumerate(rows, start=1):
        is_last = ri == 3
        style_cell(t16.cell(ri, 0), c0, 13, True, C_INDIGO if is_last else C_INK, bg)
        style_cell(t16.cell(ri, 1), c1, 13, is_last, C_INK if is_last else C_SUB, bg)
        style_cell(t16.cell(ri, 2), c2, 13, False, C_INK if is_last else C_SUB, bg)
        style_cell(t16.cell(ri, 3), c3, 13, is_last, C_EMERALD if is_last else C_SUB, bg)

    add_rect(s16, 0.5, 5.30, 12.33, 1.08, C_WHITE, C_INDIGO, 1.5, rounded=True)
    add_text_box(s16, 0.72, 5.42, 11.9, 0.86, "“Não se deve perguntar qual é o regime mais duro, ou mais tolerável, pois é em cada um deles que se enfrentam as liberações e as sujeições.”  — Gilles Deleuze (Conversações, 1992)", size=14.5, bold=True, italic=True, color=C_INK)
    add_callout(s16, "AGENCIAMENTOS", "As máquinas sozinhas não explicam tudo: é indispensável analisar os agenciamentos coletivos dos quais elas fazem parte.")
    add_notes(s16, "Amando (45s): Contrastar a Sociedade Disciplinar (confinamento em muros, máquinas energéticas) com a Sociedade de Controle (controle contínuo 'como um gás', computadores/cibernética) segundo Deleuze.")

    # =========================================================================
    # SLIDE 17 — DISCUSSÃO: INFLEXÃO 3 — CONHECIMENTOS E NECRODOCÊNCIA
    # =========================================================================
    s17 = prs.slides.add_slide(blank)
    add_standard_chrome(s17, 17, "Discussão — Inflexão 3", "Amando Luiz da Cruz",
                        "Ponto de Inflexão 3: Conhecimentos, (Des)informação e “Necrodocência”",
                        "Efeitos da racionalidade neoliberal e da robotização do ensino sobre o papel docente")
    add_card(s17, 0.5, 1.82, 3.9, 4.48, "RACIONALIDADE NEOLIBERAL", "Escola Pública Desestruturada", [
        ("Atravessamento econômico:", "políticas públicas, currículos e mídia subordinam o saber ao mercado."),
        ("Impacto na Educação Básica:", "desestruturação sistemática visível nas práticas cotidianas."),
        ("Fragmentação:", "administração e políticas cortam os sujeitos num eixo puramente econômico.")
    ], accent=C_AMBER)
    add_card(s17, 4.71, 1.82, 3.9, 4.48, "INTRUSÃO ALGORÍTMICA", "Robotização ≠ Mediação", [
        ("Papel distorcido:", "em vez de atuar como suporte mediador, a IA toma a posição do professor."),
        ("Perda intersubjetiva:", "enfraquece o vínculo humano na construção do conhecimento."),
        ("Conhecimento autonomizado:", "exclusão do sujeito como produtor crítico de saber.")
    ], accent=C_ROSE)
    add_card(s17, 8.92, 1.82, 3.9, 4.48, "SILVA & LOGUERCIO (2021)", "Política de “Necrodocência”", [
        ("Pressão por desempenho:", "meritocracia e autorresponsabilização geram conflito e precarização."),
        ("Era da (des)informação:", "sociedade e educação sistematicamente vulneráveis à desinformação."),
        ("Deslocamento docente:", "o professor é empurrado como produtor de saber para as margens.")
    ], accent=C_VIOLET, font_sz=13.5)
    add_callout(s17, "REPENSAR A IA", "Debater IA na educação exige enfrentar as políticas de captura e exclusão do sujeito produtor de conhecimento.")
    add_notes(s17, "Amando (45s): Explicar o 3º ponto de inflexão: a diferença entre IA como mediadora vs substituta, a precarização da escola pública e o conceito de 'necrodocência' (Silva & Loguercio, 2021).")

    # =========================================================================
    # SLIDE 18 — SÍNTESE DOS RESULTADOS
    # =========================================================================
    s18 = prs.slides.add_slide(blank)
    add_standard_chrome(s18, 18, "Síntese dos Resultados", "Amando Luiz da Cruz",
                        "O Que a Revisão e a Arquivização Evidenciam?",
                        "Consolidação dos quatro achados empírico-teóricos centrais de Candido e Loguercio (2023)")
    cards18 = [
        ("ACHADO 01", "Lacuna Crítica na Química", [
            ("SciELO:", "apenas 1 artigo (IA+Química) e só 4 críticos em 139."),
            ("Diagnóstico:", "naturalização silenciosa da IA nos laboratórios.")
        ], C_CYAN),
        ("ACHADO 02", "Química In Silico Real", [
            ("Consolidação:", "DENDRAL (1965) → vacinas COVID-19 → QSAR e retrossíntese."),
            ("Automação:", "Robô de Liverpool (100 exp/dia) e braços do MIT.")
        ], C_EMERALD),
        ("ACHADO 03", "Assimetria & Divisão", [
            ("Ganhos reais:", "produtividade e química verde/sustentável."),
            ("Tensão social:", "divisão digital (UNESCO) e descarte profissional.")
        ], C_AMBER),
        ("ACHADO 04", "3 Inflexões Humanas", [
            ("Eixos críticos:", "Subjetividades (Tecnossomo), Sociedades (Controle) e Educação (Necrodocência)."),
            ("Alerta:", "expropriação do sujeito.")
        ], C_ROSE),
    ]
    for i, (b, t, bul, acc) in enumerate(cards18):
        add_card(s18, 0.5 + i * 3.13, 1.82, 2.94, 4.48, b, t, bul, accent=acc, font_sz=13.5)
    add_callout(s18, "SÍNTESE GERAL", "A Química afirma-se como campo profícuo da Indústria 4.0 — mas sua legitimidade exige debate ético, educacional e regulatório.")
    add_notes(s18, "Amando (40s): Consolidar os 4 grandes achados da revisão para criar a ponte direta rumo às Considerações Finais.")

    # =========================================================================
    # SLIDE 19 — CONCLUSÃO E CONSIDERAÇÕES FINAIS
    # =========================================================================
    s19 = prs.slides.add_slide(blank)
    add_standard_chrome(s19, 19, "Conclusão", "Amando Luiz da Cruz",
                        "Considerações Finais: Que Ciência e Que Lugar para o Humano?",
                        "Do aliciamento in silico à urgência de amplificar o debate e legislar a Inteligência Artificial")
    add_card(s19, 0.5, 1.82, 6.0, 4.48, "TRANSIÇÃO IN VITRO → IN SILICO", "Rever a Subjetividade Científica", [
        ("Fora da ficção científica:", "IA e robôs constituem hoje grande parte de nossos modos contemporâneos de existência."),
        ("Expropriação gradual:", "passagem dos modos manuais/artesanais (in vitro) para nuvens e sistemas automatizados (in silico)."),
        ("Química na Indústria 4.0:", "legitimada pela demanda por produtividade e sustentabilidade planetária."),
        ("Questão urgente:", "qual o lugar do humano na indústria, na academia e na ciência — e que ciência será essa?")
    ], accent=C_EMERALD)
    add_card(s19, 6.83, 1.82, 6.0, 4.48, "CAMINHOS & RESPONSABILIDADE", "Debate Crítico & Pausa Regulatória", [
        ("Velocidade tecnológica:", "até grandes corporações sentem-se compelidas a respostas rápidas sem reflexão suficiente."),
        ("Comunicação & Educação:", "áreas-chave para amplificar debates e respostas temporais."),
        ("Teoria Crítica (Ricardo Antunes):", "necessidade de novos projetos político-econômicos contra o adoecimento social capitalista."),
        ("Pausa Reflexiva (Elon Musk et al., 2023):", "pedido de tempo para pensar, criar legislação/regulamentação da IA e reavaliar suas ações.")
    ], accent=C_INDIGO)
    add_callout(s19, "CONCLUSÃO CENTRAL", "Antes de acelerar sem freios, é urgente pausar para debater, educar e legislar — preservando o espaço do humano na ciência.")
    add_notes(s19, "Amando (45s): Fechar o conteúdo conceitual respondendo à pergunta do título: transição in vitro -> in silico, risco de expropriação, diálogo com Ricardo Antunes e carta de pausa/legislação de 2023 (Elon Musk).")

    # =========================================================================
    # SLIDE 20 — FONTES BIBLIOGRÁFICAS & AGRADECIMENTOS
    # =========================================================================
    s20 = prs.slides.add_slide(blank)
    add_standard_chrome(s20, 20, "Fontes Bibliográficas", "Amando Luiz da Cruz",
                        "Fontes Bibliográficas & Espaço para Perguntas",
                        "Referência base do seminário e fontes científicas estruturantes citadas (Regra g)")

    add_rect(s20, 0.5, 1.80, 8.35, 5.38, C_WHITE, C_BORDER, 1.2, rounded=True)
    add_rect(s20, 0.58, 1.82, 8.19, 0.08, C_EMERALD, None, rounded=False)
    refs = [
        "CANDIDO, J. G.; LOGUERCIO, R. Q. Haverá espaço para o humano na era da química in silico? Química Nova, v. 46, n. 10, p. 1031–1039, 2023. DOI: 10.21577/0100-4042.20230081.",
        "IUPAC. Top Ten Emerging Technologies in Chemistry (2019–2020). Disponível em: https://iupac.org/what-we-do/top-ten/.",
        "BRASIL. Ministério da Ciência, Tecnologia e Inovações (MCTI). Portaria nº 5.109, de 16 de agosto de 2021 (Prioridades de incentivo 2021–2023).",
        "BURGER, B. et al. A mobile robotic chemist. Nature, v. 583, p. 237–241, 2020.",
        "GASTEIGER, J. Chemistry in Times of Artificial Intelligence. ChemPhysChem, v. 21, p. 2233, 2020.",
        "SCHLEDER, G. R.; FAZZIO, A. Ciência dos dados como disciplina. Rev. Bras. Ensino Fís., v. 43, e20200407, 2021.",
        "ÁLVAREZ-BORROTO, R. et al. Educación Química, v. 28, p. 196, 2017; MEREDIG, B. Chem. Mater., v. 31, p. 9579, 2019.",
        "FOUCAULT, M. A Arqueologia do Saber (2014); DELEUZE, G. Conversações (1992); SIBILIA, P. O Homem Pós-Orgânico (2015); AQUINO, J. G. (2019).",
        "CARUSO, L. A. C. UNESCO (2021); LOBO, L. C. Rev. Bras. Educ. Méd., v. 42, 2018; RUSSO, I. F. D. ULisboa (2020); SILVA, J. O.; LOGUERCIO, R. Q. ENPEC (2021); ANTUNES, R. (2018)."
    ]
    tb = s20.shapes.add_textbox(Inches(0.68), Inches(2.0), Inches(8.0), Inches(5.05))
    tf = tb.text_frame
    tf.word_wrap = True
    for idx, rf in enumerate(refs):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.space_after = Pt(5.5)
        p.line_spacing = 1.12
        r = p.add_run()
        r.text = f"• {rf}"
        r.font.name = FONT_NAME
        r.font.size = Pt(11.2)
        r.font.bold = (idx == 0)
        r.font.color.rgb = C_INK if idx == 0 else C_SUB

    # Right Thank-You & Q&A Card
    add_rect(s20, 9.1, 1.80, 3.73, 5.38, C_EMER_BG, C_EMERALD, 1.6, rounded=True)
    s20.shapes.add_picture(ICON_PATH, Inches(10.35), Inches(2.05), width=Inches(1.22))
    add_text_box(s20, 9.24, 3.44, 3.45, 0.48, "Obrigado pela atenção!", size=19, bold=True, color=C_EMERALD, align=PP_ALIGN.CENTER)
    add_text_box(s20, 9.28, 3.98, 3.38, 0.85, "Espaço aberto para perguntas e debate com a turma e o professor.", size=13, color=C_SUB, align=PP_ALIGN.CENTER)
    add_rect(s20, 9.32, 5.04, 3.28, 1.88, C_WHITE, C_BORDER, 1.0, rounded=True)
    add_text_box(s20, 9.42, 5.18, 3.08, 0.34, "IFSULDEMINAS — Poços de Caldas", size=11, bold=True, color=C_EMERALD, align=PP_ALIGN.CENTER)
    add_text_box(s20, 9.42, 5.56, 3.08, 0.62, "Amando Luiz da Cruz\nGabriel De Mello", size=14, bold=True, color=C_INK, align=PP_ALIGN.CENTER)
    add_text_box(s20, 9.42, 6.26, 3.08, 0.52, "Engenharia da Computação\nQuímica Teórica", size=11, color=C_MUTED, align=PP_ALIGN.CENTER)
    add_notes(s20, "Amando (25s + 4 min Q&A): Apresentar as fontes bibliográficas (Regra g), agradecer ao professor e à turma e abrir espaço para perguntas (consultar o Banco de 8 Q&As na aba Roteiro do App Android).")

    prs.save(OUT_PPTX)
    print(f"✓ PPTX OFICIAL GERADO COM SUCESSO: {OUT_PPTX} ({len(prs.slides)} slides, 100% Tahoma)")


if __name__ == "__main__":
    build_presentation()
