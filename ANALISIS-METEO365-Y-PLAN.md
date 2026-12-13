# Vermar: copiar y mejorar meteo365 en Costa Tropical
Análisis 2026-12-13. Hechos con URL; hipótesis marcadas.

## Qué es meteo365 (hechos)
- Empresa familiar alemana en Málaga, MAWE MEDIAONLINE S.L.U. fundada 2017, Maren y Thomas. https://meteo365.es/es/info/sobre-nosotros/
- Producto principal no son cámaras: meteorología en tiempo real (radar, modelos ICON/ECMWF/GFS, satélite, rayos, terremotos, estaciones propias). Cámaras = prueba visual y hábito.
- ~40 cámaras en España, 20 Costa del Sol, 9 Málaga; lista pública https://meteo365.es/es/livecams/ . Cobertura: Málaga, Torremolinos, Benalmádena, Fuengirola, Mijas, Nerja, Marbella, Sotogrande, Ronda, Tarifa, Granada, Valencia, Benidorm, Ceuta. **Cero Costa Tropical granadina: ni La Herradura, Almuñécar, Salobreña ni Motril.** Lo más cercano: Nerja.
- Cada cámara: página propia SEO en ES/EN/DE, previsión, olas, mareas, estación propia o AEMET cercana, texto local largo. Ej. https://meteo365.es/es/livecams/nerja-balcon-europa.php
- Tecnología declarada: HLS continuo o JPEG cada pocos minutos, preview en mapa, timelapse últimas 24h, aviso automático de incidencias. https://meteo365.es/es/info/webcams/
- Socio premium exacto: hoteles, restaurantes, escuelas surf, clubes náuticos reciben cámara; meteo365 paga emisión, servidor y monitorización, enlaza web comercial del socio; socio aporta internet todo el año y electricidad; ayuda instalación en DE/EN/ES. Sin precio público: no consta que socio pague cuota; intercambio es ubicación+electricidad+internet por cámara+enlace. Derechos imagen de meteo365 según directorio externo.
- Monetización: gratis con publicidad Google AdSense/Ad Manager; cuenta gratis desbloquea webcams ilimitadas (sin cuenta 10s/día/cámara); Premium 3,65 €/mes o 36,50 €/año sin publicidad terceros ni rastreo, 100 favoritos, avisos; avisos de socios (hotel/chiringuito de webcam) se mantienen en Premium, o sea el socio es inventario publicitario permanente. https://meteo365.es/es/premium/
- App iOS lanzada nov 2026, Premium en app 3,99/39,99 €. Android pendiente según condiciones.
- SEO/idiomas: ES/EN/DE completos por cámara y noticia; audiencia alemana residente/turista es núcleo (fundadores alemanes, modelos alemanes ICON). Contenido editorial diario con eventos capturados por cámaras (rayos, tormentas) que alimenta Instagram y SEO.

## Debilidades / huecos
1. Cobertura: Costa Tropical vacía; Nerja es su frontera oriental.
2. Nicho meteorología, no playa: no responde bandera, ocupación, medusas, parking, chiringuito abierto, agua para bañarse. Usuario bañista queda mal servido.
3. Fricción: 10 segundos sin cuenta es muro que mata hábito casual y compartir por WhatsApp.
4. UX densa de portal meteo; móvil bañista quiere 1 pantalla: ¿voy o no voy?
5. Estacionalidad invertida: su audiencia mira tormentas en invierno; playa vende en verano y puentes.
6. Sin capa local comercial: no vende reservas, actividades, retreat, gestores; socio solo recibe enlace.
7. Dependencia Google Ads: CPM bajo, necesita volumen enorme; Premium 36,50 € exige miles suscriptores.

## Qué copiar tal cual
- Trato socio: cámara gratis instalada, socio pone tejado/wifi/electricidad, Vermar derechos imagen, logo socio en overlay y enlace. Acuerdo escrito 1 página.
- Página SEO por playa en ES/EN/DE con texto local propio, previsión y olas.
- Preview + estado en vivo/caída honesto, timelapse 24h cuando haya cámaras.
- Estación/datos junto a imagen, aunque al principio sea AEMET/Open-Meteo.
- Contenido de eventos: amanecer, temporal, luna, capturas para Instagram/WhatsApp.

## Qué mejorar (diferenciación Vermar)
- Posición: «¿Cómo está la playa ahora?» para bañistas, no portal meteo. Semáforo playa: bandera estimada/manual socorrista, oleaje, viento, temp agua, ocupación visual, medusas reportadas, chiringuito abierto.
- Sin muro 10s: directo abierto, compartir WhatsApp 1 toque, QR en chiringuito.
- Capa GNPT: cada cámara vende retreat pádel, alojamientos gestores, actividades Hello Costa Tropical, escuelas paddle/buceo. Audiencia alemana ya es cliente retreat.
- WhatsApp: canal/grupo difusión «playa hoy 9:00» foto+semáforo; alertas medusas/temporal opt-in. No spam diario a contactos.
- Socios con retorno medible: QR único por chiringuito, clics a su carta/reserva, informe mensual visitas. Eso justifica cobrar 30-80 €/mes temporada tras piloto gratis.
- Ocupación: conteo visual simple manual/IA plano general sin identificar personas; «tranquila/media/llena».

## Arquitectura mínima Vermar v2 (repo actual)
Repo Next.js 16/React19/Tailwind, 1.398 líneas, cámaras config con youtubeVideoId falsos lo-fi, widget OpenWeather con clave pública, ads placeholder. Reutilizar: layout, camera-card, video-player, rutas /camera/[slug]. Cambiar:
- config/cameras.ts: solo cámaras reales propias, campos socio, lat/lon, youtubeLiveId o hlsUrl, estado.
- Datos mar sin clave: Open-Meteo Marine API (olas, temp agua) + AEMET si clave; quitar NEXT_PUBLIC key.
- i18n ES/EN/DE rutas /[lang]/playa/[slug], metadata y sitemap por playa.
- Analítica privacy-friendly, UTM por socio/QR.
- Ingesta cámara: IP RTSP -> mini-PC/Raspberry ffmpeg -> YouTube Live (gratis, ancho banda) al principio; HLS propio solo si YouTube limita o se vende pre-roll. Overlay logo+hora en ffmpeg.
- Health check stream cada 5 min, aviso WhatsApp/email si cae, página muestra última captura y hora, nunca directo falso.
- Legal: plano general, sin audio, sin zoom personas, cartelería socio, política privacidad, acuerdo socio.

## Costes (hipótesis orientativas)
- Piloto casa: cámara IP exterior RTSP 90-150 €, Raspberry/mini-PC 0-120 € si ya hay equipo, dominio 12 €/año, hosting 0-7 €/mes, electricidad/internet existentes.
- Por chiringuito: cámara 90-150 € + soporte/PoE/cable 30-80 € + instalación 1-2h. 5 cámaras: 600-1.150 € hardware si se compran todas; no comprar hasta sí escrito.
- Operación: mantenimiento limpieza objetivo, reposiciones, venta local. Coste real es tiempo Guille/Nahuel.

## Plan 30 días
Semana 1 casa: verificar vista útil; instalar cámara, ffmpeg a YouTube Live 24/7, Vermar v2 una sola playa real, analítica, semáforo manual, compartir WhatsApp. Métrica: uptime >95%, visitas y compartidos.
Semana 2: con directo en móvil, visitar 5 chiringuitos/hoteles La Herradura-Almuñécar, oferta cámara gratis, logo, QR, informe visitas; objetivo 2 sí escritos.
Semana 3: instalar 2, páginas ES/EN/DE, QR en mesas, canal WhatsApp playa hoy, enlaces retreat/gestores/actividades.
Semana 4: vender primer banner/patrocinio 50 €/mes temporada a negocio no socio; informe a socios; decidir seguir si 2 cámaras estables + tráfico repetido + 1 pagador o 2 socios que renueven; si no, aparcar sin comprar más hardware.
