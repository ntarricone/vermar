#!/usr/bin/env python3
"""Tarjetas de negocio Vermar (protagonista) / GNPT (reverso discreto).

85 x 55 mm a 300 dpi. Genera PNG individuales y PDF A4 con 10 por hoja
(frente en página 1, reverso en página 2; imprimir a doble cara volteando
por el borde largo y cortar por las marcas).
Requiere: Pillow, segno, reportlab  (pip install pillow segno reportlab)
"""
import io, math, os
import segno
from PIL import Image, ImageDraw, ImageFont
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas

OUT = os.path.dirname(os.path.abspath(__file__))
W, H = 1004, 650  # 85x55 mm @300dpi
DARK = (4, 47, 46)       # #042f2e marca Vermar
TEAL = (6, 78, 102)      # #064e66
MINT = (45, 212, 191)
PALE = (153, 246, 228)
INK = (16, 42, 46)
GREY = (90, 112, 116)
GOLD = (232, 168, 18)
WHITE = (255, 255, 255)
FONTS = "/usr/share/fonts/truetype/noto/NotoSans-{}.ttf"

def font(weight, size):
    return ImageFont.truetype(FONTS.format(weight), size)

def qr(url, px):
    buf = io.BytesIO()
    segno.make(url, error="m").save(buf, kind="png", scale=10, border=1,
                                     dark="#042f2e", light="white")
    buf.seek(0)
    return Image.open(buf).convert("RGB").resize((px, px), Image.NEAREST)

def waves(d, x, y, width, amp=16, gap=44, thick=13):
    for row, color in enumerate((MINT, PALE)):
        pts = [(x + i, y + row * gap + amp * math.sin(i / width * math.pi * 1.15 - 0.4))
               for i in range(0, width, 4)]
        d.line(pts, fill=color, width=thick, joint="curve")

def front_shell():
    img = Image.new("RGB", (W, H), WHITE)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, 348, H], fill=DARK)
    waves(d, 42, 92, 264)
    d.text((42, 196), "Vermar", font=font("Bold", 76), fill=WHITE)
    d.text((44, 292), "¿Cómo está la\nplaya ahora?", font=font("Medium", 35),
           fill=PALE, spacing=6)
    d.text((44, 556), "COSTA TROPICAL", font=font("SemiBold", 24), fill=MINT)
    return img, d

def paste_qr(img, d, url, x, y, px, label):
    img.paste(qr(url, px), (x, y))
    tw = d.textlength(label, font=font("Regular", 21))
    d.text((x + (px - tw) / 2, y + px + 8), label, font=font("Regular", 21), fill=GREY)

def nahuel_front():
    img, d = front_shell()
    x = 398
    d.text((x, 74), "Nahuel Tarricone", font=font("Bold", 47), fill=INK)
    d.text((x, 140), "Fundador", font=font("Medium", 33), fill=TEAL)
    d.rectangle([x, 204, x + 64, 210], fill=GOLD)
    d.text((x, 252), "WHATSAPP", font=font("SemiBold", 22), fill=GREY)
    d.text((x, 284), "+34 652 238 918", font=font("Bold", 37), fill=INK)
    d.text((x, 366), "WEB", font=font("SemiBold", 22), fill=GREY)
    d.text((x, 398), "vermar.live", font=font("Medium", 31), fill=TEAL)
    d.text((x, 560), "La Herradura · Almuñécar", font=font("Regular", 25), fill=GREY)
    paste_qr(img, d, "https://vermar.live/?utm_source=tarjeta",
             772, 248, 188, "Mira tu playa")
    return img

def affiliate_front():
    img, d = front_shell()
    x = 398
    d.text((x, 66), "Representante", font=font("Bold", 47), fill=INK)
    d.text((x, 126), "Vermar en tu zona", font=font("Medium", 33), fill=TEAL)
    d.rectangle([x, 188, x + 64, 194], fill=GOLD)
    y = 238
    for label in ("Nombre", "Zona", "WhatsApp"):
        d.text((x, y), label, font=font("SemiBold", 23), fill=GREY)
        d.line([x, y + 58, x + 330, y + 58], fill=(190, 205, 208), width=3)
        y += 104
    d.text((x, 560), "vermar.live", font=font("Medium", 27), fill=TEAL)
    paste_qr(img, d, "https://vermar.live/patrocinio.html?utm_source=tarjeta-afiliado",
             772, 248, 188, "Patrocina tu playa")
    return img

def back_shell():
    img = Image.new("RGB", (W, H), WHITE)
    d = ImageDraw.Draw(img)
    d.rectangle([0, H - 26, W, H], fill=DARK)
    waves(d, 42, 66, 180, amp=10, gap=32, thick=9)
    return img, d

def nahuel_back():
    img, d = back_shell()
    d.text((42, 168), "GNPT Solutions", font=font("Bold", 48), fill=INK)
    d.text((42, 238), "Automatización con IA\npara pymes", font=font("Regular", 33),
           fill=GREY, spacing=6)
    d.text((42, 372), "Costa Tropical", font=font("Medium", 28), fill=TEAL)
    d.text((42, 470), "WhatsApp  +34 652 238 918", font=font("Medium", 29), fill=INK)
    d.text((42, 522), "gnpt-solutions.onrender.com", font=font("Regular", 27), fill=TEAL)
    paste_qr(img, d, "https://gnpt-solutions.onrender.com/?utm_source=tarjeta",
             748, 168, 200, "GNPT Solutions")
    return img

def affiliate_back():
    img, d = back_shell()
    d.text((42, 168), "¿Representas tu zona?", font=font("Bold", 44), fill=INK)
    d.text((42, 238), "30 % recurrente sobre el\npatrocinio cobrado", font=font("Regular", 33),
           fill=GREY, spacing=6)
    d.text((42, 372), "Sin stock · sin inversión", font=font("Medium", 28), fill=TEAL)
    d.text((42, 470), "WhatsApp  +34 652 238 918", font=font("Medium", 29), fill=INK)
    d.text((42, 522), "vermar.live/afiliados.html", font=font("Regular", 26), fill=TEAL)
    paste_qr(img, d, "https://vermar.live/afiliados.html?utm_source=tarjeta-afiliado",
             748, 168, 200, "Ser afiliado")
    return img

def a4_pdf(path, front_png, back_png):
    """10 tarjetas por hoja A4 (2x5 de 85x55 mm) con marcas de corte."""
    pw, ph = A4
    cw, ch = 85 * mm, 55 * mm
    mx, my = (pw - 2 * cw) / 2, (ph - 5 * ch) / 2
    c = canvas.Canvas(path, pagesize=A4)
    c.setTitle(os.path.basename(path))
    for page, png in enumerate((front_png, back_png)):
        for r in range(5):
            for col in range(2):
                x, y = mx + col * cw, ph - my - (r + 1) * ch
                c.drawImage(png, x, y, cw, ch)
        c.setStrokeColorRGB(0.75, 0.78, 0.79); c.setLineWidth(0.4)
        for col in range(3):  # marcas verticales
            x = mx + col * cw
            c.line(x, ph - my + 4 * mm, x, ph - my + 9 * mm)
            c.line(x, my - 9 * mm, x, my - 4 * mm)
        for r in range(6):    # marcas horizontales
            y = ph - my - r * ch
            c.line(mx - 9 * mm, y, mx - 4 * mm, y)
            c.line(pw - mx + 4 * mm, y, pw - mx + 9 * mm, y)
        c.setFont("Helvetica", 7); c.setFillColorRGB(0.55, 0.58, 0.59)
        side = "FRENTE" if page == 0 else "REVERSO"
        c.drawCentredString(pw / 2, 10 * mm,
            f"{side} · 10 tarjetas 85x55 mm · imprimir a doble cara, volteo por el borde largo, escala 100 %")
        c.showPage()
    c.save()

if __name__ == "__main__":
    cards = {
        "tarjeta-nahuel-frente.png": nahuel_front(),
        "tarjeta-nahuel-reverso.png": nahuel_back(),
        "tarjeta-afiliado-frente.png": affiliate_front(),
        "tarjeta-afiliado-reverso.png": affiliate_back(),
    }
    for name, img in cards.items():
        img.save(os.path.join(OUT, name), dpi=(300, 300))
    a4_pdf(os.path.join(OUT, "tarjetas-nahuel-A4.pdf"),
           os.path.join(OUT, "tarjeta-nahuel-frente.png"),
           os.path.join(OUT, "tarjeta-nahuel-reverso.png"))
    a4_pdf(os.path.join(OUT, "tarjetas-afiliado-A4.pdf"),
           os.path.join(OUT, "tarjeta-afiliado-frente.png"),
           os.path.join(OUT, "tarjeta-afiliado-reverso.png"))
    print("OK", *cards, sep="\n")
