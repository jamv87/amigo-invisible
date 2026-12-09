# Amigo invisible familiar

Web de amigo invisible gratis: la web en GitHub Pages y los datos en una hoja de cálculo de tu Google Drive (Apps Script hace de servidor).

## Archivos

- `index.html`: la web completa (crear sorteo, panel del organizador y sobre de cada persona).
- `config.js`: la dirección del servidor y la lista de la familia.
- `Code.gs`: el servidor que se pega en Apps Script.

Sin `apiUrl` en `config.js`, la web funciona en modo de prueba y guarda todo solo en el navegador.

## Instalación (unos 15 minutos)

### 1. La hoja y el servidor (Google)
1. En Google Drive, crea una hoja de cálculo nueva llamada "Amigo invisible".
2. En la hoja: menú **Extensiones > Apps Script**.
3. Borra lo que haya en `Código.gs`, pega el contenido de `Code.gs` y guarda.
4. Arriba, elige la función `setup` y pulsa **Ejecutar**. Google pedirá permisos: acepta (puede avisar de "app no verificada": pulsa *Configuración avanzada > Ir a…*). Se crean las pestañas `sorteos` y `personas`.
5. **Implementar > Nueva implementación**. Tipo: **Aplicación web**. Ejecutar como: **Yo**. Quién tiene acceso: **Cualquier usuario**. Pulsa *Implementar* y copia la URL que termina en `/exec`.

### 2. La web (GitHub Pages)
1. En GitHub crea un repositorio llamado `amigo-invisible` (público, que es lo que Pages permite gratis; el código es visible, los datos no, porque están en tu Drive).
2. Sube `index.html` y `config.js`.
3. Edita `config.js`: pega la URL `/exec` en `apiUrl` y pon en `publicUrl` `https://TU-USUARIO.github.io/amigo-invisible/`.
4. En el repositorio: **Settings > Pages > Deploy from a branch > main / (root)**. En un par de minutos la web está en esa dirección.

### 3. Prueba y sorteo de verdad
1. Haz un sorteo de prueba con 3 nombres y ábrelo desde tu móvil.
2. Después haz el sorteo real. Guarda el **enlace de organizador** que aparece al final del panel.
3. Pulsa **WhatsApp** en cada persona y elige su chat.

Si cambias `Code.gs` más adelante: *Implementar > Gestionar implementaciones > editar > Nueva versión*, para que la URL siga siendo la misma.

## Cómo protege el secreto

- El sorteo se hace en tu navegador. Cada resultado se cifra (AES-GCM) con una clave que solo existe dentro del enlace de esa persona, después de la `#`, que nunca llega al servidor.
- En la hoja solo hay texto cifrado: mirándola no se sabe quién regala a quién.
- Tú repartes los enlaces, así que podrías abrir uno ajeno. Por eso cada sobre muestra la hora de su primera apertura: si no fue su dueño, lo notará.
- Las listas de deseos no van cifradas: son para que las lea quien te regala.

## Límites gratuitos

Apps Script con cuenta Gmail: 6 minutos por ejecución y 30 ejecuciones simultáneas por usuario, de sobra para una familia. GitHub Pages es gratis para repositorios públicos.
