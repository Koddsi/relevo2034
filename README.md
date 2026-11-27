# RELEVO 2034 — Plataforma Web Full-Stack (Next.js + MySQL)

**«El mundo llega. El futuro se queda.»**

Aplicación web full-stack responsiva (diseñada mobile-first para cualquier teléfono y escritorio) construida con **Next.js 15 (App Router + TypeScript + Tailwind CSS)** y **MySQL (`mysql2/promise`)** para el ecosistema **RELEVO 2034 — Barranquilla Limpia, RELEVO Maps, RELEVO Eco, Brújula de Legado y RELEVO Legado**.

---

## Funcionalidades implementadas

- **Autenticación responsiva móvil y escritorio (`/login` y `/registro`)**:
  - Registro abierto para usuarios **Persona** (Habitante, Turista, Estudiante, Comerciante, Reciclador de oficio) con selección de bloque en Barranquilla y **+50 EcoPuntos de bienvenida**.
  - Inicio de sesión seguro con hash `scrypt` + sesiones en cookie `HttpOnly` y tabla `sessions` en MySQL.
  - Botones de acceso rápido demo para probar Ciudadano y Administrador con 1 toque.
- **Reportes con Fotografía y Texto (`/reportar`)**:
  - Toma foto directo desde la cámara del teléfono (`capture="environment"`) o galería (JPG/PNG/WebP hasta 8 MB).
  - Selección de bloque urbano (`BQ-01` a `BQ-08`), tipo de incidente (botadero informal, arroyo con residuos, alcantarilla obstruida, acumulación, espacio público o entrega de reciclaje RELEVO Eco), gravedad, peso estimado y GPS opcional.
- **Verificación Fotográfica y EcoPuntos (`/admin` + `/dashboard`)**:
  - El **Administrador** revisa las fotografías ampliables en pantalla completa, aprueba y otorga los EcoPuntos (con transacción atómica en MySQL) o marca el incidente como resuelto/rechazado.
  - El ciudadano ve su progreso por Eco-Niveles, historial auditable de EcoPuntos y ranking ciudadano.
- **Catálogo de Canjes RELEVO Eco (`/canjear`)**:
  - Canje de EcoPuntos por descuentos en **Alojamientos Modulares RELEVO** (incluyendo el ejemplo conceptual `$150.000 - $20.000 = $130.000 COP`), restaurantes del Malecón, movilidad limpia, comercio local y siembra de árboles.
  - Generación automática de **cupón digital único** con código visual QR.
- **Dashboard Estadístico Admin + Bloques de Basura (`/admin` y `/mapa`)**:
  - KPIs en tiempo real, mapa interactivo SVG de los 8 bloques de Barranquilla con la escala oficial **RELEVO Maps** (Verde, Amarillo, Naranja, Rojo, Gris), tabla completa de bloques que tiraron basura, gráficas por volumen/categoría/tendencia semanal, gestión de usuarios, creación de recompensas y validación de cupones.
- **Brújula de Legado & Doble Vida 2034 → 2035 (`/legado`)**:
  - Simulador ponderado (30% / 25% / 20% / 15% / 10%) y comparativa visual de proyectos de infraestructura de doble vida.

---

## Cuentas de demostración (semilla inicial)

| Rol | Correo | Contraseña |
| --- | --- | --- |
| **Administrador** | `admin@relevo2034.co` | `Admin2034!` |
| **Ciudadana (Persona)** | `camila@relevo2034.co` | `Relevo2034!` |
| **Recicladora de oficio** | `luz@relevo2034.co` | `Relevo2034!` |
| **Estudiante** | `mateo@relevo2034.co` | `Relevo2034!` |

---

## Configuración de MySQL y ejecución

1. **Configura tus credenciales de MySQL** en `.env.local`:
   ```env
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=tu_password
   DB_NAME=relevo2034
   DB_MODE=auto
   ```
   > Si quieres exigir conexión estricta a MySQL (sin respaldo local de desarrollo), cambia `DB_MODE=mysql`.

2. **Crea la base de datos y tablas en MySQL**:
   ```bash
   npm run db:init
   ```
   *(También puedes importar manualmente `database/schema.sql` en phpMyAdmin o MySQL Workbench).*

3. **Inicia el servidor de desarrollo**:
   ```bash
   npm run dev
   ```
   Abre [http://localhost:3000](http://localhost:3000) (o desde tu teléfono en la misma red Wi-Fi usando tu IP local).
