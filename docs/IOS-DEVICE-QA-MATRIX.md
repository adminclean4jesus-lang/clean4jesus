# Matriz de Pruebas de Calidad (QA) para iOS

- **Actualizada**: 2026-12-12
- **Objetivo**: Asegurar la estabilidad, accesibilidad y rendimiento en dispositivos iOS reales y simuladores.

## Matriz de Dispositivos y Versiones

| Dispositivo / Target | Versión iOS | Categoría | Pruebas Críticas |
| --- | --- | --- | --- |
| iPhone XS / SE (3rd Gen) | iOS 16.0 (Mínimo) | Pantalla Pequeña / Legacy | Performance, layout sin truncamiento, VoiceOver |
| iPhone 14 / 15 / 16 | iOS 17.x / 18.x | Pantalla Estándar / Actual | Dynamic Island, Safe Areas, Family Controls |
| iPhone Pro Max / Plus | iOS 17.x / 18.x | Pantalla Grande | Adaptación visual, escalado de fuentes, Dynamic Type |

## Batería de Pruebas Funcionales

## Checkpoint y candidata

La nueva candidata de iOS es `1.4.2 (42)`, runtime `ios-1.4.2-42`; habilita compatibilidad de iPad conforme a la selección del titular. Aún no se ha compilado ni procesado en App Store Connect. Android conserva su versión independiente `1.4.0 (80)`. No marcar esta matriz como aprobada hasta instalar y probar la build 42 en iPhone y iPad reales. Capturar resultados sin nombres de apps seleccionadas, contenido personal, correo ni PIN.

### Pruebas prioritarias para la build 42

- [ ] Instalar/actualizar desde TestFlight y confirmar versión `1.4.2 (42)`.
- [ ] En iPad: validar pantalla dividida/Stage Manager, orientación admitida, selector Family Controls, shield y reporte de uso; confirmar que el ancho de lectura y formularios siguen legibles.
- [ ] Autorizar Family Controls y comprobar `FamilyActivityPicker`, selección, estado activo y persistencia al reiniciar.
- [ ] Probar límites de 15 minutos a 4 horas en incrementos de 15 minutos; guardar varios límites y confirmar que no aparece `InvalidArgsNumberException`.
- [ ] Reducir un límite sin PIN; intentar aumentarlo y verificar el requisito de PIN; comprobar bloqueo inmediato y estado tras guardar.
- [ ] Verificar Shield, retorno al refugio sin interrumpir NU/Nequi, y «Ver uso de hoy» con estado con/sin datos.
- [ ] Revisar entrada de correo de persona de confianza con teclado abierto, edición y navegación atrás.
- [ ] Revisar registro, confirmación/reenvío de correo, inicio/cierre de sesión y eliminación de cuenta.
- [ ] Recorrer Palabra, finalización de un día, compartir plan/versículo, Comunidad, perfil, idioma y tema claro/oscuro.
- [ ] Probar permisos revocados/restaurados, modo sin conexión, arranque frío/caliente, Dynamic Type y VoiceOver.

Histórico: la sección de abajo conserva pruebas diseñadas para builds anteriores; el checkpoint vigente para ejecutar esta matriz es `1.4.2 (42)`. No usar los estados históricos `1.3.35 (25)`/`1.3.36 (26)` para describir disponibilidad ni validación actual.

Registrar por cada prueba: dispositivo, versión iOS, build instalada, fecha, pasos, resultado y evidencia sin exponer nombres de apps seleccionadas ni PIN.

1. **Estabilidad de Arranque**:
   - 20 aperturas continuas en frío (cold start).
   - 10 aperturas en caliente (warm start).
   - Verificación de ausencia de excepciones en `expo-font` o puentes nativos.

2. **Flujo de Protección e Interrupción**:
   - Solicitud de permiso de Family Controls.
   - Selección de aplicaciones con `FamilyActivityPicker`.
   - Visualización de la pantalla de interrupción (Shield Configuration).
   - Límite de una app sin consumir el tiempo de otra; Shield solo en la app que alcanzó el umbral.
   - Cambiar selección con protección activa: la app retirada deja de tener Shield y la nueva recibe su límite; verificar estado visible después de guardar.
   - Abrir `clean4jesus://ios-protection?editLimits=1` y `?editSelection=1` sin PIN: debe pedirlo. Tras PIN correcto, se abre únicamente el editor autorizado; repetir el enlace debe volver a pedir PIN.
   - Revocar Family Controls en Ajustes: el estado no debe seguir diciendo protección activa; al restaurarlo se necesita verificar aplicación efectiva.
   - “Uso de hoy”: comprobar datos, estado vacío, actualización manual y la latencia que impone iOS.
   - Verificación del PIN local sin capturar ni compartir su valor.

3. **Pruebas de Resiliencia y Cierre**:
   - Comportamiento tras reinicio del dispositivo.
   - Comportamiento tras revocación de permisos desde Ajustes de iOS.
   - Funcionamiento sin conexión a internet (offline).

4. **Accesibilidad e Internacionalización**:
   - Pruebas en Español, Inglés, Francés y Portugués Brasileño.
   - Compatibilidad con VoiceOver y navegación por gestos.
   - Adaptación a Dynamic Type sin superposición de texto.
   - Modo claro y modo oscuro.
