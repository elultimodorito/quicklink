# QuickLink

Gestor de `.AppImage` para Linux (pensado en Fedora) con interfaz retro oscura
estilo computadora vintage americana. QuickLink automatiza lo que normalmente
se hace a mano:

- Da permisos de ejecución y mueve el `.AppImage` a `~/Applications`.
- Extrae el nombre, ícono y versión embebidos en el propio AppImage.
- Crea un acceso directo (`.desktop`) en `~/.local/share/applications` para que
  aparezca en el menú de aplicaciones, con su ícono correcto.
- Genera un pequeño script de lanzamiento por app que intenta el arranque
  normal y, si falla en menos de 2 segundos (típico cuando falta la librería
  FUSE 2 en distros como Fedora), reintenta con `--appimage-extract-and-run`
  — sin necesidad de FUSE. Tanto el botón "Abrir" como el acceso directo del
  sistema usan ese mismo script, así que ambos son igual de resistentes.
- Permite actualizar la versión con un botón: reemplaza el archivo, vuelve a
  extraer el ícono/nombre y regenera el acceso directo y el script.
- Permite eliminar todo (archivo, ícono, script y acceso directo) de forma
  limpia.

## Stack

- Electron + [electron-vite](https://electron-vite.org/) + TypeScript
- Renderer en HTML/CSS/TypeScript sin frameworks
- Empaquetado con `electron-builder`, targets `AppImage` y `rpm`

## Desarrollo

```bash
npm install
npm run dev
```

## Verificación de tipos

```bash
npm run typecheck
```

## Build de distribución (AppImage + RPM)

```bash
npm run dist
```

Genera `dist/QuickLink-<version>.AppImage` y `dist/quicklink-<version>.x86_64.rpm`.

Para compilar el `.rpm` en la máquina de desarrollo hacen falta dos paquetes de
sistema (una sola vez, no son dependencias del proyecto):

```bash
sudo dnf install -y rpm-build libxcrypt-compat
```

- `rpm-build` provee `rpmbuild`, que usa `electron-builder` para armar el paquete.
- `libxcrypt-compat` provee `libcrypt.so.1`: la herramienta `fpm` (empaquetada
  como binario prebuildeado por electron-builder) la necesita, y Fedora
  moderno ya no la incluye por defecto al haber migrado a `libxcrypt`.

El `.rpm` declara como dependencias las librerías normales de Electron
(`gtk3`, `nss`, etc.) más `fuse-libs`, así que instalarlo con `dnf install`
resuelve automáticamente el problema de FUSE 2 en el sistema, no solo dentro
de QuickLink.

## Estructura

```
src/
├── shared/     # Tipos y canales IPC compartidos entre main y renderer
├── main/
│   ├── ipc/        # Un handler por dominio (ventana, apps, diálogos)
│   └── services/    # Una responsabilidad por archivo: extraer metadata del
│                     # AppImage, mover archivos, generar .desktop, generar el
│                     # script de lanzamiento, persistir el store JSON
├── preload/    # Puente contextBridge tipado
└── renderer/   # Interfaz (HTML/CSS/TS), sin Node ni acceso directo al sistema
```

Cada archivo se mantiene deliberadamente pequeño y con una sola responsabilidad
(un servicio = una tarea, un handler IPC por dominio, un archivo CSS por
componente).

## Licencia

MIT — ver [LICENSE](./LICENSE).
