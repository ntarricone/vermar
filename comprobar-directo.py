#!/usr/bin/env python3
"""Vermar — comprobación EXTERNA del directo (corre fuera de la PC que emite).

Pensado para correr en un sitio que no sea la máquina emisora (Muse, un
servidor futuro o cualquier cron): si la PC/puente muere, esto lo nota igual.
No usa screenshots ni thumbnails (pueden quedar viejos): lee el estado
isLive que YouTube publica para el canal y que vermar.live responda con el
reproductor del directo actual. El día que el destino sea servidor propio,
solo cambia la URL de salida a comprobar; la lógica de estados queda igual.

Salida: una línea JSON. Exit 0 = en vivo, 1 = caído, 2 = no se pudo saber
(red/parseo: NO es una caída, no hay que alarmar por esto).

Con --estado ARCHIVO guarda el último estado confirmado y solo marca
"cambio": true tras 2 comprobaciones seguidas en el estado nuevo
(anti falsas alarmas por un corte de red de un minuto).
"""
import argparse, gzip, json, re, sys, urllib.request

CANAL = "UCk_oscCflWT1CwcPzZAyt0w"
URL_YT = f"https://www.youtube.com/channel/{CANAL}/live"
URL_WEB = "https://vermar.live/playa/la-herradura"
URL_APPJS = "https://vermar.live/app.js"


def bajar(url):
    req = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (Vermar monitor)",
        "Accept-Encoding": "gzip",
    })
    with urllib.request.urlopen(req, timeout=20) as r:
        datos = r.read()
        if r.headers.get("Content-Encoding") == "gzip":
            datos = gzip.decompress(datos)
        return r.status, datos.decode("utf-8", "ignore")


def comprobar(canal=CANAL):
    detalle = {}
    try:
        estado, html = bajar(f"https://www.youtube.com/channel/{canal}/live")
        detalle["youtube_http"] = estado
        # Verificado 2026-12-15: un canal SIN directo no trae isLive en absoluto,
        # así que "sin isLive" solo es caída si la página es de verdad la del
        # canal (trae su ID y ytInitialData); si no, es muro de bots/consent.
        if canal not in html or "ytInitialData" not in html:
            return "desconocido", {**detalle, "motivo": "la página no es la del canal"}
        vivos = re.findall(r'"isLive":(true|false)', html)
        ids = re.findall(r'"videoId":"([A-Za-z0-9_-]{11})"', html)
        detalle["video_id"] = ids[0] if ids and "true" in vivos else None
        en_vivo = "true" in vivos
    except Exception as e:  # red caída del comprobador != cámara caída
        return "desconocido", {"motivo": f"{type(e).__name__}: {e}"}
    try:
        estado_web, _ = bajar(URL_WEB)
        _, appjs = bajar(URL_APPJS)
        detalle["web_http"] = estado_web
        detalle["web_apunta_al_directo"] = f"live_stream?channel={CANAL}" in appjs
    except Exception as e:
        detalle["web_error"] = f"{type(e).__name__}: {e}"
    return ("vivo" if en_vivo else "caido"), detalle


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--estado", help="archivo de estado para detectar cambios")
    p.add_argument("--confirmaciones", type=int, default=2)
    p.add_argument("--canal", default=CANAL, help="solo para probar con otro canal")
    a = p.parse_args()

    estado, detalle = comprobar(a.canal)
    salida = {"estado": estado, **detalle, "cambio": False}

    if a.estado and estado != "desconocido":
        try:
            previo = json.load(open(a.estado))
        except Exception:
            previo = {"confirmado": None, "candidato": None, "veces": 0}
        if estado == previo.get("confirmado"):
            previo.update(candidato=None, veces=0)
        else:
            veces = previo.get("veces", 0) + 1 if previo.get("candidato") == estado else 1
            previo.update(candidato=estado, veces=veces)
            if veces >= a.confirmaciones or previo.get("confirmado") is None:
                salida["cambio"] = previo.get("confirmado") is not None
                salida["antes"] = previo.get("confirmado")
                previo.update(confirmado=estado, candidato=None, veces=0)
        salida["confirmado"] = previo.get("confirmado")
        with open(a.estado, "w") as f:
            json.dump(previo, f)

    print(json.dumps(salida, ensure_ascii=False))
    sys.exit({"vivo": 0, "caido": 1}.get(estado, 2))


if __name__ == "__main__":
    main()
