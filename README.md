# Mi primer mes — entrenamiento unificado (v2)

Una aplicación estática con tres entradas al mismo calendario e historial: Entrenamiento, Fuerza y Tai chi. Calendario de 28 días (domingo a sábado). Tai chi desactivado de inicio. Al activarlo, ocupa el día de descanso entre semana (martes si hay dos sesiones de fuerza, miércoles si hay tres), más el viernes si se desea. Sábado libre. No hay actividades superpuestas.

## Actualizar el repositorio existente
1. Extraer el ZIP.
2. En el repositorio existente, elegir Add file > Upload files.
3. Arrastrar el contenido de la carpeta entrenamiento-casa, conservando subcarpetas y reemplazando archivos existentes.
4. Pulsar Commit changes. No hace falta cambiar Settings > Pages.
5. Esperar a que GitHub Pages publique la actualización y recargar.

El archivo index.html debe estar en la raíz. Si es una publicación nueva: Settings > Pages > Build and deployment > Source > Deploy from a branch > main > /(root) > Save.

## Datos
Los tres accesos comparten el almacenamiento local del navegador. Si se actualiza en la misma dirección de GitHub Pages, la aplicación importa registros anteriores de fuerza y tai chi por fecha y actividad, sin borrar las claves antiguas. Los registros de actividades completadas que ya no coinciden con el nuevo calendario quedan en el historial. Cambiar el inicio conserva el historial por fechas. No existe sincronización entre dispositivos ni servidor. Borrar los datos del sitio elimina los registros locales.

Las fotografías son orientativas, generadas por IA. Los vídeos de tai chi son enlaces externos y requieren Internet. Tai chi es opcional y no sustituye el trabajo de fuerza.
