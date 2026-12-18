// Notas de "Novedades": se muestran una vez después de actualizar. Van dentro de la app (funcionan sin internet).
// Cada versión: puntos cortos en español y en inglés, lo más importante primero.
export const CHANGES = [
  { v: '1.8.0', es: [
    'Conecta una pestaña con tu canal de YouTube (clic derecho en la pestaña → «Conectar con un canal de YouTube…»): elige si trae videos, Shorts o directos.',
    'Kuadro agrega al final los que todavía no estén en la pestaña, con título, miniatura, enlace, fecha de publicación y el estado «Publicado». Los que ya pusiste a mano no se duplican.',
    'Se revisa sola cada 30 minutos o cada hora mientras estás en la pestaña (y al entrar a ella), o con el botón «Actualizar» de la barra de YouTube.',
    'Un video que ya se trajo no vuelve a aparecer aunque borres su fila, y si varias personas tienen Kuadro abierto, no se duplica.',
  ], en: [
    'Connect a tab to your YouTube channel (right-click the tab → “Connect a YouTube channel…”) and choose whether it brings in videos, Shorts or live streams.',
    'Kuadro adds the ones the tab doesn’t have yet to the end, with title, thumbnail, link, publish date and the “Published” status. The ones you added by hand aren’t duplicated.',
    'It checks on its own every 30 minutes or every hour while you’re on the tab (and when you open it), or with the “Refresh” button on the YouTube bar.',
    'A video that was already brought in doesn’t come back even if you delete its row, and nothing is duplicated when several people have Kuadro open.',
  ] },
  { v: '1.7.4', es: [
    'Vista previa de YouTube → «Datos»: escribe a mano el nombre del canal, las vistas, la fecha, la duración o la foto del canal.',
    'Si el video ya está publicado, pega su enlace y se traen las vistas, la fecha, la duración, el título actual y la miniatura reales (se actualizan solos al abrir la página).',
    'Vincula el canal del proyecto con su enlace o @usuario: su nombre y foto aparecen en todas las vistas previas del equipo.',
  ], en: [
    'YouTube preview → “Details”: type the channel name, views, date, duration or channel picture yourself.',
    'If the video is already published, paste its link to pull its real views, date, duration, current title and thumbnail (they refresh when you open the page).',
    'Link the project channel with its link or @handle: its name and picture show in every preview for the whole team.',
  ] },
  { v: '1.7.3', es: [
    'Vista previa de YouTube: las imágenes que subes a las notas ahora se pueden elegir como miniatura (también puedes subir o pegar otra).',
    'Probar títulos: escribe o pega varios títulos (uno por línea) y compáralos lado a lado en Portada, Celular, Búsqueda o Shorts, cada uno con su miniatura.',
    '«Usar esta» pasa el título elegido al Sheet; «Usar como miniatura oficial» guarda la imagen en la columna de miniatura.',
    'La barra del editor usa íconos para listas y tareas.',
  ], en: [
    'YouTube preview: images you upload to the notes can now be picked as the thumbnail (you can also upload or paste another one).',
    'Test titles: type or paste several titles (one per line) and compare them side by side on Home, Mobile, Search or Shorts, each with its own thumbnail.',
    '“Use this one” puts the chosen title in the Sheet; “Use as the official thumbnail” saves the image in the thumbnail column.',
    'The editor toolbar uses icons for lists and tasks.',
  ] },
  { v: '1.7.2', es: [
    'Nuevo inicio: tus proyectos ordenados por el último que abriste y acceso rápido a conectar un Sheet.',
    'Diseño más limpio: color morado de Kuadro, botones e íconos iguales en toda la app, casillas e interruptores propios.',
    'Menú de clic derecho con íconos y agrupado; Ajustes → Usuarios más claro; la demo ahora trae portadas de ejemplo.',
    'Tablas grandes (cientos o miles de filas) mucho más rápidas: abrir una página o cambiar de vista ya no se traba.',
    'Si varias personas tienen Kuadro abierto, los avisos por fecha ya no llegan repetidos.',
    'Arreglos: etiquetas de mes en el Panel, checklists en Ajustes, tema claro y textos sin traducir.',
  ], en: [
    'New home screen: your projects sorted by the last one you opened, and a quick way to connect a Sheet.',
    'Cleaner design: Kuadro purple, the same buttons and icons everywhere, custom checkboxes and switches.',
    'Right-click menu with icons and groups; a clearer Settings → Users; the demo now has sample thumbnails.',
    'Big tables (hundreds or thousands of rows) are much faster: opening a page or switching views no longer lags.',
    'If several people have Kuadro open, date reminders no longer arrive twice.',
    'Fixes: month labels on the Dashboard, checklists in Settings, light theme and untranslated text.',
  ] },
];
