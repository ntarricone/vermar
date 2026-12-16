# Vermar — emisor RTSP (Tapo C320WS) -> YouTube Live, para Windows (PowerShell).
# Uso: en esta carpeta, con .env.local creado (RTSP_URL y YOUTUBE_STREAM_KEY):
#   powershell -ExecutionPolicy Bypass -File .\emitir.ps1
# Ctrl+C para parar. Sin audio de la camara: pista muda, que YouTube exige.
# Ojo: cada emision nueva en YouTube trae "Permitir insercion" desactivado;
# hay que activarlo en Studio una vez por emision para que se vea en vermar.live.
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

if (Test-Path .env.local) {
  Get-Content .env.local | ForEach-Object {
    if ($_ -match '^\s*([^#=]+)=(.*)$') {
      $nombre = $matches[1].Trim()
      $valor = $matches[2].Trim().Trim('"').Trim("'")
      Set-Item -Path "Env:$nombre" -Value $valor
    }
  }
}
if (-not $env:RTSP_URL) { throw "Falta RTSP_URL en .env.local" }
if ($env:RTSP_URL -notmatch '^rtsp://[^/@]+:[^/@]+@[^/]+/') {
  throw "RTSP_URL no tiene el formato rtsp://USUARIO:CLAVE@IP:554/stream1 (revisa .env.local: una sola linea, entre comillas, sin espacios)"
}
if (-not $env:YOUTUBE_STREAM_KEY) { throw "Falta YOUTUBE_STREAM_KEY en .env.local" }
if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
  throw "Instala ffmpeg primero: winget install Gyan.FFmpeg (y reabre la terminal)"
}

$host_yt = if ($env:YOUTUBE_RTMP_HOST) { $env:YOUTUBE_RTMP_HOST } else { "x.rtmp.youtube.com" }
$destino = "rtmp://$host_yt/live2/$($env:YOUTUBE_STREAM_KEY)"

Write-Host "Vermar: emitiendo 1280x720 a 3500k (Ctrl+C para parar). Sin audio de camara."
Write-Host "Recuerda: activa 'Permitir insercion' en esta emision en YouTube Studio."
$espera = 5
while ($true) {
  $inicio = Get-Date
  ffmpeg -hide_banner -loglevel warning `
    -rtsp_transport tcp -timeout 10000000 -i $env:RTSP_URL `
    -f lavfi -i anullsrc=channel_layout=stereo:sample_rate=44100 `
    -map 0:v -map 1:a `
    -vf "scale=1280:720:flags=lanczos,fps=15,format=yuv420p" `
    -c:v libx264 -preset superfast -b:v 3500k -maxrate 3500k -bufsize 7000k `
    -g 30 -keyint_min 30 -sc_threshold 0 `
    -c:a aac -b:a 128k -ar 44100 `
    -f flv $destino
  if (((Get-Date) - $inicio).TotalSeconds -gt 120) { $espera = 5 }
  Write-Host "Vermar: la emision se corto, reintentando en $espera s..."
  Start-Sleep -Seconds $espera
  $espera = [Math]::Min($espera * 2, 60)
}
