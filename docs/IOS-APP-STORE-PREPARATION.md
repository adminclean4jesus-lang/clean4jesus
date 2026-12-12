# Preparación de App Store y TestFlight

## Estado actual — 12 de diciembre de 2026, 18:46 GMT-5

- La candidata **iOS 1.4.1 (build 41)** se compiló y firmó correctamente desde el commit `56e3a5827c8a4547e863578eba3a0eae62dcaedd` en el intento 2 del workflow [iOS local build #33](https://github.com/adminclean4jesus-lang/clean4jesus/actions/runs/49038055451). runtime: `ios-1.4.1-41`.
- GitHub generó el artifact `clean4jesus-ios-ipa-v1.4.1-build-41` (27,299,159 bytes) y el paso de carga confirmó: “Your binary has been successfully uploaded to App Store Connect!”. La carga a TestFlight está aceptada por Apple; App Store Connect aún no muestra la build 41 en la lista (última observación: 40 y 39), por lo que **el procesamiento de Apple y su estado de TestFlight siguen pendientes de verificación**.
- Esto no envió la versión pública a App Review ni a producción. Android sigue independiente en `1.4.0 (versionCode 80)`.
- No actualizar `productionBuildProcessed` ni marcar la candidata como lista hasta verla procesada en App Store Connect. Después, hacer QA en iPhone con el build 41 real y asociarlo al borrador público 1.4.1.
- Siguen pendientes para una revisión pública: capturas actuales de iPhone; cuenta demo funcional (la app requiere iniciar sesión); contacto alcanzable para App Review; revisar privacidad frente a tokens/UUID de instalación usados por push, borrado/retención comunitaria y declaraciones legales; verificar Family Controls Distribution de los cinco bundle IDs; completar export compliance y cualquier dato aplicable de DSA. Los requisitos de China aplican solo si se mantiene distribución en China continental. No inventar esos datos.
- Publicación automática tras aprobación está seleccionada; confirmar intención antes de enviar a App Review. No pulsar “Añadir a revisión” hasta que los campos y revisiones anteriores estén resueltos.


Base histórica: 13 de septiembre de 2026. Auditoría más reciente: 12 de diciembre de 2026. Este documento guía a la persona titular; las respuestas legales, de privacidad y clasificación se confirman en App Store Connect.

## Auditoría de producción — 12 de diciembre de 2026

La información histórica de abajo no describe el estado actual. En esta auditoría se observó:

- App Store Connect muestra `1.4.1 (40)` en el grupo externo de TestFlight `test clean4jesus`, con estado **Pendiente de revisión**. La tabla de compilaciones registra nueve invitaciones, seis instalaciones, siete sesiones en los últimos siete días y ningún error reportado; la build todavía no está aprobada para pruebas externas. El grupo interno `Team (Expo)` también está asignado.
- GitHub tiene una corrida iOS exitosa el 30 de noviembre de 2026 desde `codex/ios-limit-save-fix-ios-build-40`, commit `99e6ea2957480b7836493298145f28b84631a994`: [workflow](https://github.com/adminclean4jesus-lang/clean4jesus/actions/runs/46330366485). Esa rama registra `expo.version=1.4.1` y `ios.buildNumber=40`.
- El checkout coordinador `codex/cloud-backup-2026-12-10` registra `expo.version=1.4.0`, `ios.buildNumber=40` y `android.versionCode=80`. La rama `main` está mucho más atrasada (`1.3.37`, iOS build `27`). Ninguna de estas fuentes se debe compilar como candidata de producción sin reconciliar cambios con la fuente que generó el build 40.
- **No se ha verificado una versión de App Store enviada a revisión pública ni una versión publicada.** Un build de TestFlight o una revisión de TestFlight no significa aprobación de App Store.
- En esta auditoría faltaba `config/ios-release-readiness.json` y el comando `test:ios:readiness`; se restauraron como manifiesto de candidata y verificador de configuración estática. El manifiesto separa los controles técnicos locales de las aprobaciones y pruebas manuales; no certifica por sí solo el lanzamiento.
- Se reportó en iPhone `InvalidArgsNumberException: Received 2 arguments, but 1 was expected`. El código JS, sus tipos y Swift aceptan ahora los dos argumentos; el usuario también reportó el fallo con un build anterior. La causa no queda probada. Se fija un runtime exclusivo para iOS y una IPA nueva para evitar que ese JS nativo se actualice sobre un binario con contrato anterior; aún hay que verificar guardar límites en dispositivo.
- Se integraron selectivamente cambios iOS del historial probado: límites de 15 minutos a 4 horas, bloqueos inmediatos consistentes y ajuste de teclado para el campo de persona de confianza. El teclado se habilita solo en esa pantalla iOS.
- La candidata local queda separada como iOS `1.4.1 (41)`, runtime `ios-1.4.1-41`, perfil/canal EAS `ios-production`. Android permanece `1.4.0 (versionCode 80)` y en `closed-beta`. No se ha compilado ni cargado todavía la candidata iOS.

### Resultado del intento de build 41 — 12 de diciembre de 2026

- GitHub Actions run [49022607704](https://github.com/adminclean4jesus-lang/clean4jesus/actions/runs/49022607704) verificó el commit `b4c86f25e67cce562c7442ad1582241b04173e34`, instaló dependencias y confirmó `1.4.1-build-41`, pero el build firmado falló antes de crear la IPA. Los pasos de artifact y carga a TestFlight se omitieron; por tanto no existe una build 41 en TestFlight.
- El log completó la preparación de cinco targets, pero falló configurando credenciales para el nuevo `ExpoWidgetsTarget` (`com.clean4jesus.app.ExpoWidgetsTarget`): `Credentials are not set up. Run this command again in interactive mode.` El build exitoso 40 no registró este target. Causa operativa confirmada: falta asociar/provisionar las credenciales de distribución para el target del widget; no es un fallo de compilación Swift ni de la lógica de límites.
- No repetir el workflow no interactivo hasta resolver el provisioning del widget desde EAS/Apple Developer con la persona titular. Luego ejecutar build y verificar que el artifact y el paso TestFlight terminan con éxito. Build 41 puede reutilizarse porque no llegó a generarse ni subirse.
- PR borrador #26 contiene la candidata y permanece sin merge. Android no se modificó.

### Provisioning del target del widget — 12 de diciembre de 2026

- Se verificó en Apple Developer que el App ID explícito `com.clean4jesus.app.ExpoWidgetsTarget` ya existe en el equipo `Z7NA7KP494`.
- Se creó en Apple Developer el perfil de distribución App Store `Clean4Jesus Widgets App Store 2026-12`, asociado a ese App ID y al certificado de distribución existente; vence el 26 de julio de 2027. Esto no revocó ni reemplazó el certificado existente.
- Apple muestra el enlace de descarga del perfil, pero Chrome bloqueó la descarga al abrirlo (`ERR_BLOCKED_BY_CLIENT`). El archivo `.mobileprovision` aún no está importado a EAS. Por eso el bloqueo para el build 41 sigue abierto y no se debe reintentar el workflow todavía.
- Próximo paso: descargar manualmente ese perfil desde Apple Developer y cargarlo en el wizard de credenciales iOS de EAS para `com.clean4jesus.app.ExpoWidgetsTarget`, usando el certificado de distribución ya guardado. Confirmar en Expo que ambos quedaron asociados como perfil App Store; después se puede reintentar el workflow GitHub iOS y comprobar IPA y subida a TestFlight.

### Entitlement de distribución Family Controls — todos los targets Screen Time

- Apple exige que el Account Holder solicite permiso de distribución Family Controls antes de distribuir la app. Si incluye extensiones Screen Time API, la misma solicitud debe cubrir cada extensión; la aprobación de la app principal por sí sola no es suficiente. Apple indica verificar estado **Assigned** y que el provisioning admita el método de distribución deseado: [Requesting the Family Controls entitlement](https://developer.apple.com/documentation/familycontrols/requesting-the-family-controls-entitlement).
- Esta candidata tiene cinco targets con el entitlement: `com.clean4jesus.app`, `com.clean4jesus.app.DeviceActivityMonitor`, `com.clean4jesus.app.DeviceActivityReport`, `com.clean4jesus.app.ShieldAction` y `com.clean4jesus.app.ShieldConfiguration`. `config/ios-release-readiness.json` los enumera expresamente. El target Expo Widgets no es una extensión Screen Time API y no declara este entitlement.
- Mantener `familyControlsDistributionApproved` pendiente hasta que Apple Developer muestre aprobación/estado Assigned para los cinco bundle IDs requeridos y sus perfiles App Store incluyan la capacidad administrada. La presencia del entitlement en los archivos locales o de un perfil de desarrollo no demuestra aprobación de distribución.

### Inspección de App Store Connect — 12 de diciembre de 2026

- El borrador de la versión iOS muestra `1.4.1`, estado **En preparación para el envío**. No tiene compilación asociada; la candidata `1.4.1 (41)` tampoco existe como IPA. No pulsar “Añadir a revisión” hasta asociar una IPA procesada y completar los datos del equipo revisor.
- El 12 de diciembre de 2026 se actualizó y guardó el campo Versión del borrador de App Store Connect de `1.0` a `1.4.1`. Esto solo alinea los metadatos con la candidata; no asocia un build ni envía la app a revisión.
- La ficha en español México tiene texto promocional, descripción, palabras clave y URLs de soporte/marketing; versión declarada `1.4.1` en el borrador guardado. El encabezado de producto muestra `0 de 1 componentes`. La pestaña de vistas previas/capturas aún debe completarse con capturas actuales del binario de producción. Los `assets/landing-app-*.png` son imágenes promocionales antiguas (una muestra explícitamente V1.3.13 y estado de protección parcial), por tanto no sirven como capturas fieles de la app candidata.
- “Información para el equipo de revisión”: inicio de sesión requerido está activado; nombre de usuario, contraseña y contacto siguen vacíos. Las notas de revisión se completaron con los pasos iOS de navegación y configuración de Screen Time/Family Controls, y se verificaron tras recargar App Store Connect. Proporcionar una cuenta de demostración funcional y contacto de revisión directamente en App Store Connect; nunca guardar su contraseña en el repo o en este documento.
- Publicación está configurada como automática después de aprobación. Confirmar si esa es la preferencia deliberada antes del envío; no cambiarla durante la preparación.
- Cumplimiento muestra “Falta información” para evaluación de seguridad y contenido AIGC en China continental. Decidir territorios de distribución y completar solo la declaración que corresponda a la disponibilidad real; no responder por inferencia. DSA tiene el enlace de configuración visible: confirmar/verificar la información del comerciante si aplica a la distribución en la UE.
- La sección “Accesibilidad de la app” aún ofrece “Comenzar”; es información promocional opcional. Declarar solo prestaciones comprobadas en la versión publicada.
- Privacidad de la app ya está publicada desde hace cinco meses y declara nombre, fotos/vídeos, correo, ID de usuario y otro contenido generado por usuarios vinculados a identidad. Comparar cada tipo con los SDKs y el comportamiento actual antes de modificarla; no asumir que el rótulo está completo o correcto por aparecer publicado.
- Discrepancia potencial a resolver en la etiqueta de privacidad: el registro explícito de push almacena en Supabase el Expo push token, un UUID persistente de instalación, plataforma, idioma y fecha/versión de consentimiento (`src/features/notifications/generalPushSubscriptionService.ts`, `supabase/migrations/20261124133000_general_push_subscription_v1.sql`). El flujo de persona de confianza también registra un Expo push token asociado a una relación (`src/features/accountability/accountabilityService.ts`, `accountability_guardian_push_tokens`). La ficha publicada solo enumera cinco categorías (nombre, fotos/vídeos, correo, ID de usuario y otro contenido de usuario) y no muestra Device ID. Apple define Device ID como un identificador a nivel del dispositivo y describe el token de notificaciones como único para app/dispositivo; revisar con Privacidad/Legal la clasificación, propósito y vinculación para ambos flujos antes de declarar la ficha completa: [App privacy details](https://developer.apple.com/app-store/app-privacy-details/) y [Registering your app with APNs](https://developer.apple.com/documentation/usernotifications/registering-your-app-with-apns). No modificar la declaración basándose solo en esta señal estática.
- Auditoría estática de eliminación/retención: `delete-account` borra el usuario Auth y las tablas principales usan cascada; sin embargo `private.false_positive_review_actions.actor_user_id` tiene FK `ON DELETE RESTRICT` (migración `20260723210926_false_positive_review_console_v1.sql`), así que la eliminación puede fallar para una cuenta moderadora que haya hecho acciones de revisión todavía retenidas. Además `community_moderation_cases` conserva `content_snapshot` y `author_id_snapshot`; la política dice hasta 24 meses, pero no encontré una tarea/migración que purgue casos de moderación comunitaria. Antes de producción, corregir el bloqueo de borrado preservando auditoría sin identidad innecesaria y hacer cumplir la retención anunciada; verificar borrado con cuentas normales y moderadoras. Requiere revisión de Seguridad/Privacidad, no inferirlo solo del flujo de UI.
- Las URLs públicas de soporte, privacidad y términos cargan en el navegador. El aviso de privacidad publicado es v1.1 y los términos v1.0 (ambos con vigencia 23 de julio de 2026). La sección de permisos de los términos explica Android VPN/Accesibilidad, pero no el flujo nativo de iOS con Screen Time/Family Controls. Antes de producción, pedir revisión de Producto/Legal y añadir una explicación iOS precisa en el próximo cambio legal; no modificar ni desplegar páginas legales automáticamente durante esta auditoría.
- Estados comprobados en App Store Connect el 12 de diciembre de 2026: TestFlight `1.4.1 (40)` sigue **Pendiente de revisión** externa y `1.4.1 (39)` está **Lista para enviar**; el borrador público muestra `1.4.1` y no tiene build asociado. Se guardaron las notas de revisión iOS; no se asoció un build ni se inició la revisión pública.

### Bloqueos para declarar lista una candidata pública

1. La configuración estática de la candidata está separada por plataforma; ejecutar `npm run test:ios:readiness` y revisar la evidencia que lista antes de compilar. Build 41 no se consumió: el workflow falló antes de producir IPA por credenciales no configuradas del `ExpoWidgetsTarget`. Provisionar ese target en EAS/Apple Developer antes de volver a ejecutar.
2. Cerrar la revisión pendiente de TestFlight y ejecutar la matriz en un iPhone con el binario realmente procesado; registrar resultados para Family Controls, selección, límites, PIN, escudo, reporte de uso, revocación, autenticación, Comunidad, navegación, idioma, offline y correo.
3. Verificar en App Store Connect la ficha pública completa: nombre, descripción, palabras clave, categoría, URL de soporte, URL de privacidad, capturas actuales, clasificación por edad, declaración de privacidad, export compliance y notas/instrucciones de revisión con una cuenta demo funcional si se requiere inicio de sesión.
4. Verificar que eliminación de cuenta funciona dentro de la app y cubre datos asociados conforme al flujo de borrado; revisar las declaraciones de privacidad frente a telemetría, autenticación, comunidad, notificaciones y datos locales de Screen Time.
5. Verificar autorización y distribución de Family Controls para release junto con los entitlements, App Group, extensiones y perfiles incluidos en el archivo firmado. No inferir aprobación por tener esos valores en `app.json`.
6. La candidata ahora tiene perfil/canal OTA propio `ios-production`, mientras el canal predeterminado/Android sigue en `closed-beta`. Confirmar en el build procesado y antes de publicar cualquier OTA que App Store y TestFlight reciben únicamente updates de su runtime/canal correspondiente.
7. Generar y firmar una nueva IPA de App Store desde la fuente iOS aprobada. Confirmar el build procesado en App Store Connect, asociarlo a una versión pública, completar “Add for Review” y “Submit for Review”; la publicación solo se confirma cuando Apple aprueba y el estado público lo demuestra.

La corrida iOS de GitHub en este repo sube automáticamente la IPA resultante a TestFlight. No se debe despachar ese workflow hasta que el titular autorice la carga a TestFlight y existan credenciales/secrets válidos. La carga a TestFlight no equivale al envío público a revisión de App Store.

La documentación y los archivos locales no pueden confirmar las respuestas legales ni el estado final de los contratos, la cuenta, la ficha o la revisión de Apple. Confirmar esos datos en App Store Connect antes del envío. Apple exige metadatos completos, un build seleccionado e información suficiente para revisar; el estado `Ready for Review` aún requiere enviar la solicitud: [Submit an app](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app). Las apps con creación de cuenta deben permitir iniciar la eliminación de cuenta dentro de la app: [Account deletion](https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion/).

## Estado histórico al 13 de septiembre (no usar como estado actual)

- `1.3.35 (25)` es la última IPA que el historial registra como enviada a App Store Connect. Procesamiento final, disponibilidad en TestFlight y testers no verificados en esta sesión.
- `1.3.36 (26)` es solo una candidata de fuente. No afirmar que está en TestFlight hasta obtener artifact firmado, subida y prueba en iPhone.
- La app principal y `DeviceActivityMonitor`, `ShieldConfiguration`, `ShieldAction` y `DeviceActivityReport` requieren provisioning y Family Controls Distribution donde corresponda. Ver `IOS-APPLE-HANDOFF.md`.

## Ficha propuesta para revisión

| Campo | Propuesta |
| --- | --- |
| Nombre | Clean4Jesus |
| Bundle ID | `com.clean4jesus.app` |
| Categoría sugerida | Lifestyle; revisar clasificación final en App Store Connect |
| Soporte | `https://legal.clean4jesus.com/soporte/` |
| Privacidad | `https://legal.clean4jesus.com/privacidad/` |
| Términos | `https://legal.clean4jesus.com/terminos/` |
| Idiomas | ES, EN, FR, PT-BR; traducción editorial pendiente de aprobación humana |

Texto base en español: “Clean4Jesus reúne protección local del dispositivo mediante las capacidades de Screen Time permitidas por Apple, devocionales y una comunidad moderada para acompañar decisiones personales. Las apps elegidas y su tiempo de uso permanecen bajo el control privado de Apple en el dispositivo. La protección no garantiza bloqueo total ni reemplaza apoyo profesional o pastoral.”

Revisar con Producto, Privacidad y Legal antes de publicarlo. La propuesta histórica para los otros idiomas está en `archive/2026-07/IOS-APP-STORE-PREPARATION.md`; no copiarla a la ficha sin revisión.

## Mapa de privacidad para el formulario

| Dato | Flujo que se debe declarar y verificar |
| --- | --- |
| Correo y cuenta | Supabase Auth para registro, confirmación y recuperación. |
| Perfil y contenido de Comunidad | Se envían solo si la persona los crea/publica; moderación y retención según avisos vigentes. |
| Metadatos del modo acompañado | Consentimiento bilateral; señales y avisos genéricos, sin contenido de navegación. |
| Falsos positivos | Hash de instalación, paquete, huella de regla, idioma y versión tras PIN; sin texto, URL, PIN ni capturas. |
| Selección y uso de Screen Time | Tokens y duración quedan en el dispositivo y en las extensiones Apple; no exportarlos a React Native ni al backend. |

Antes de enviar: confirmar cuestionario de privacidad y edad, URLs, cuenta de soporte, eliminación de cuenta, licencias de contenido, capturas reales sin datos sensibles y metadatos localizados. Conservar la respuesta final de Apple como evidencia.

## Ronda de TestFlight

1. Confirmar si `1.3.35 (25)` terminó de procesarse y anotar estado, fecha y testers internos.
2. Para la nueva build `1.3.36 (26)`, esperar compilación y firma del PR de iOS; no reutilizar la IPA `25` para validar cambios nuevos.
3. Instalar en iPhone y ejecutar `IOS-DEVICE-QA-MATRIX.md`: arranque, Family Controls, edición con PIN, selección activa, límites independientes, Shield, “Uso de hoy”, permiso revocado, idiomas y offline.
4. Registrar dispositivo, iOS, build, resultado y evidencia sin PIN, nombres de apps privadas ni datos de Comunidad.
