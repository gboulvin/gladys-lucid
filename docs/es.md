# Lucid

Lucid Air y Gravity: batería, autonomía, carga y cierre de puertas de sus vehículos Lucid, mediante la nube de Lucid.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Lucid** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor.

## Configuración

Abra la pestaña **Configuración** e introduzca el correo y la contraseña de su cuenta de la app de Lucid, y la región de la cuenta. Haga clic en **Probar la conexión** y guarde. El intervalo de actualización (mínimo 60 s) define cada cuánto se leen los vehículos; cada lectura puede despertar el vehículo. Sus credenciales solo se envían a la nube de Lucid.

## Uso

Abra la pestaña **Descubrimiento**: cada vehículo de la cuenta aparece como un dispositivo. Añádalo para obtener su nivel de batería, autonomía estimada, estado de carga, conexión, cuentakilómetros y cierre de puertas (puede bloquear y desbloquear desde Gladys).

## Escenas y paneles

- **Disparadores**: _Carga iniciada_ y _Carga detenida_, filtrables por vehículo; la escena recibe el vehículo y su nivel de batería.
- **Acciones**: _Actualizar un vehículo_ (devuelve el nivel de batería y el estado de carga) y _Bloquear un vehículo_.
- **Widget**: _Estado del vehículo_ muestra batería, autonomía, carga y puertas de un vehículo, con un botón de actualización.

## Limitaciones

Lucid no publica ninguna API: la integración necesita el protocolo gRPC de la app móvil, obtenido por ingeniería inversa. Esa capa de red (`src/lucid-api.js`) **aún no está implementada**: hasta entonces la prueba de conexión falla y no se encuentra ningún vehículo. Todo lo demás (dispositivos, escenas, widget) está listo y probado.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-lucid/issues).
