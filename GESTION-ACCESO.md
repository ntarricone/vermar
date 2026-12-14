# Acceso al panel admin (gestion.html)

El panel es solo para Nahuel, con login de Google usando la cuenta
**hola.vermar.live@gmail.com**. Falta un único paso que solo puede hacer
Nahuel (crear la credencial en Google Cloud, ~2 minutos). Hasta entonces,
gestion.html muestra la pantalla de acceso y una vista demo con datos
ficticios; no hay ningún dato real detrás.

## El paso único (Nahuel)

1. Entra en https://console.cloud.google.com con **hola.vermar.live@gmail.com**.
2. Crea un proyecto llamado `Vermar` (o usa uno existente).
3. Menú **APIs y servicios → Pantalla de consentimiento de OAuth**:
   tipo **Externo**, nombre de la app `Vermar`, tu correo de contacto.
   Guarda. No hace falta publicar ni verificar: en modo prueba basta con
   añadir **hola.vermar.live@gmail.com** como usuario de prueba.
4. Menú **APIs y servicios → Credenciales → Crear credenciales →
   ID de cliente de OAuth**. Tipo de aplicación: **Aplicación web**.
   Nombre: `Vermar admin`.
5. En **Orígenes de JavaScript autorizados** añade:
   - `https://vermar.live`
   - `https://www.vermar.live`
   - `http://localhost:8000` (solo si quieres probarlo en local)
6. Pulsa **Crear** y copia el **ID de cliente** (termina en
   `.apps.googleusercontent.com`). No es una contraseña: es público y va
   en el código. El «secreto de cliente» no se usa ni se comparte.
7. Pásale el ID a Muse, o pégalo tú en `gestion.html`, en la línea
   `const GOOGLE_CLIENT_ID = "";` al principio del script. Commit y push:
   Render despliega solo.

Al pegar el ID, la vista demo desaparece y solo entra
hola.vermar.live@gmail.com; cualquier otra cuenta de Google ve
«Esa cuenta no tiene acceso».

## Honestidad técnica

- Hoy el panel es una página estática sin servidor: la comprobación de la
  cuenta se hace en el navegador y todos los datos son de ejemplo.
  Sirve como puerta visual, no como seguridad real.
- Cuando exista el servidor central de cámaras, el servidor debe verificar
  el token de Google (firma, audiencia y correo) antes de entregar
  cualquier dato real. Hasta entonces no cargar datos reales en el panel.
- Alta/baja de cámaras y derivación de leads en la demo solo viven en el
  navegador de quien la abre; no se guarda nada en ningún servidor.
