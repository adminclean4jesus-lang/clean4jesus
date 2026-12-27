Warning: truncated output (original token count: 34994)
Total output lines: 801

# Directivas Clean4Jesus

## Onboarding de límites iOS y registro de notificaciones — 27 de diciembre de 2026

- En el onboarding iOS, después de elegir apps en FamilyActivityPicker, abrir el editor nativo de límite para cada app recién seleccionada. Exigir una elección antes de guardar; ofrecer bloquear o 15–180 minutos en saltos de 15. No heredar silenciosamente los 30 minutos del valor legacy.
- Apple no permite a Clean4Jesus interceptar Ajustes, revocación de Family Controls ni desinstalación para exigir el PIN de la app. Mantener la verificación de PIN dentro de la app, detectar al volver al primer plano que el permiso se revocó y mostrar estado pausado con recuperación explícita. No prometer que el PIN impide cambios del sistema.
- La función remota `general-push-subscription` está desplegada y activa. Supabase reporta `verify_jwt=true`; una invocación de prueba con cliente anónimo y cuerpo vacío llegó a la función y respondió `400 unsupported_action`, así que el endpoint no está ausente. El cliente conserva la credencial secreta aleatoria por instalación y no debe registrar tokens en logs. La respuesta real de activación aún requiere QA con un token de dispositivo; clasificar en la app los fallos de autenticación, validación y servicio, sin revelar tokens.
- Una función desplegada no demuestra que APNs entregue notificaciones. Probar el registro y una notificación de extremo a extremo en un iPhone TestFlight con consentimiento; validar credenciales push de Expo y los registros en Supabase.
- Una regla heredada/sintetizada de 30 minutos no cuenta como elección de la persona. En primer uso, pedir un valor por app (bloquear o 15–180 minutos en saltos de 15) y guardar el marcador de configuración solo después de completar el editor. Al añadir apps luego, pedirles duración sin cambiar límites existentes.
- La ruta de primer límite que deriva a crear un PIN debe devolver `false` después de presentar el alta; `undefined` se comporta igual al evaluar el flujo pero falla `tsc --noEmit`. Ejecutar chequeo de tipos antes de mantener una IPA candidata. La build 1.4.5 (49) se canceló antes de compilar su IPA por este hallazgo y se reemplaza con 1.4.6 (50).
- En activación push, mostrar el error seguro correspondiente a permiso, configuración EAS/proyecto, registro de token o servicio remoto; no descartar la causa antes de construir el mensaje y no registrar tokens ni secretos. La aprobación del permiso y el alta en Supabase no prueban entrega APNs: confirmar extremo a extremo en TestFlight.
- Para iOS, el permiso de notificaciones de usuario solo cambia en Ajustes; no tratar `provisional` como autorización completa si el producto requiere banners/alertas visibles. El alta remota sigue requiriendo un dispositivo con credenciales APNs de producción configuradas.
- La carga de iOS 1.4.4 (48), runtime `ios-1.4.4-48`, se confirmó en App Store Connect como `Procesando`; no se considera lista para instalar hasta que Apple finalice. La candidata actual con selector obligatorio por app, mitigación de revocación y errores de registro push específicos es iOS 1.4.6 (50), runtime `ios-1.4.6-50`; la build 1.4.5 (49) fue cancelada antes de compilar una IPA tras detectar el error de tipos. No incluir cambios Android ajenos en esta candidata.

## Feedback TestFlight: Comunidad y racha — 23 de diciembre de 2026

- En el feedback inspeccionado de TestFlight para iOS 1.4.1 (43), un tester reportó un crash al salir de Comunidad. Invalidar las solicitudes del feed en el blur/desmontaje y descartar respuestas tardías. Aplicar el mismo cuidado a formularios y gates con operaciones asíncronas.
- Si el formulario presenta el título de testimonio como opcional, permitir publicar solo el relato: derivar un título breve del primer enunciado y conservar las validaciones del cuerpo. Evitar dobles envíos y errores visibles después de cerrar el formulario.
- Mostrar la racha diaria de manera prominente en Refugio. No duplicarla en Palabra ni Comunidad; mantener Comunidad y el acceso al acompañamiento uno a uno.
- El reporte del titular menciona también un crash durante configuración y una captura de TestFlight que no estaba disponible entre los comentarios inspeccionados. No declarar diagnosticado ese crash hasta obtener la imagen o el crash log y reproducir el flujo en iOS.
- Cada cambio de la candidata requiere una nueva IPA: aumentar juntos `ios.buildNumber` y `ios.runtimeVersion`. No afirmar que está en TestFlight ni lista para producción hasta verificar la carga y ejecutar QA en dispositivo.

## Rechazo App Store Guideline 4.8 — Sign in with Apple

- Si iOS ofrece acceso de terceros (por ejemplo, Google), mostrar también el botón nativo oficial de Sign in with Apple en el mismo flujo de alta/acceso, con visibilidad comparable. Mantener el botón solo en iOS si el módulo nativo no soporta Android.
- Integrar el identity token Apple con Supabase mediante `signInWithIdToken`; usar nonce aleatorio de un solo uso, enviar su SHA-256 a Apple y el nonce original a Supabase. No registrar tokens ni datos de identidad en logs.
- El nombre completo solo suele venir en la autorización inicial: guardarlo si Apple lo entrega, tolerar que correo/nombre sean nulos en inicios posteriores y respetar el correo privado relay. No vincular cuentas existentes automáticamente solo por coincidencia de correo.
- Verificar `ios.usesAppleSignIn`, capability y provisioning del bundle principal en una build firmada. Confirmar en Supabase que Apple esté habilitado y revisar el flujo en dispositivo real. App Review requiere instrucciones concretas en inglés para localizar y probar el botón.
- Para la compilación de App Store, el runner macOS del workflow vigente también sube el IPA a TestFlight. No dispararlo si el alcance es generar un artefacto sin carga; separar compilación y entrega o dejar explícito ese efecto.
- El workflow #39 generó el artefacto IPA 1.4.1 (43) desde código que ya incluye el botón Apple y el intercambio de ID token; la carga a TestFlight se omitió. La comprobación remota posterior encontró Supabase Apple deshabilitado, por lo que habilitamos solo el proveedor nativo con `com.clean4jesus.app` como audiencia permitida (sin secret web). Para una nueva IPA tras un build 43 ya generado, subir a 44 y cambiar runtime a `ios-1.4.1-44`; mantener apagado `submit_to_testflight` mientras el objetivo sea recuperar el artefacto para ASC.

## Family Controls Distribution concedido — 14 de diciembre de 2026

- El titular confirmó que Apple concedió el acceso solicitado (Request ID `XMD2L4KT4W`). En Apple Developer se verificó visualmente `Family Controls (Distribution)` habilitado en los cinco App IDs efectivos del release: `com.clean4jesus.app`, `.device-activity-monitor`, `.DeviceActivityReport`, `.shield-action` y `.shield-config`. El permiso también aparece habilitado en el ID principal y en cada ID efectivo de extensión.
- El gate `familyControlsDistributionApproved` de `config/ios-release-readiness.json` queda en `true` por esa verificación directa. Los IDs históricos con mayúsculas de Monitor/Shield no sustituyen los cuatro Bundle IDs efectivos de `targets/*/expo-target.config.js`.
- Esta concesión no repara las builds ya subidas: iOS 1.4.1 (41) fue rechazada y la candidata 1.4.2 (42) se compiló antes de verificar esta concesión. Antes de una nueva IPA hay que regenerar/sincronizar perfiles de distribución para los cinco targets y comprobar los entitlements dentro del archive firmado. El nuevo build no se envía a App Review hasta que el titular lo autorice.
- El titular autorizó continuar con la recuperación del envío público 1.4.1. La nueva candidata queda como iOS 1.4.1 (43), runtime `ios-1.4.1-43`, exclusiva para iPhone. Mantener Android en 1.4.0 (80). La carga automática del workflow es únicamente a TestFlight; no ejecutar “Añadir a revisión” ni publicar sin autorización expresa.
- La skill `clean4jesus-executive-team` requerida por AGENTS.md no está disponible en las rutas locales revisadas. Registrar esa limitación; no inventar recomendaciones atribuidas a dicha skill.

## Rechazo Family Controls Distribution — 14 de diciembre de 2026

- App Store Connect rechazó iOS 1.4.1 (41) bajo Guideline 2.5.1: Apple detectó Screen Time APIs y reportó que el envío no incluía el entitlement Family Controls. Este resultado invalida cualquier gate local anterior que figure como aprobado; `config/ios-release-readiness.json` debe permanecer en `false` hasta verificar autorización y firma.
- La presencia de `com.apple.developer.family-controls: true` en `app.json` y en `targets/*/expo-target.config.js` solo describe la configuración solicitada. No concede el entitlement de distribución ni demuestra que los provisioning profiles o el IPA firmado lo contengan.
- Para App Store, solicitar Family Controls Distribution para la app y las cuatro extensiones Screen Time mediante https://developer.apple.com/contact/request/family-controls-distribution. La página exige que el propósito principal sea supervisión parental o gestión individual de uso/productividad. No afirmar control parental si el producto es de autorresponsabilidad individual.
- No reconstruir ni enviar otra IPA hasta que Apple otorgue la capacidad, aparezca como **Assigned** con soporte App Store para los cinco App IDs efectivos y se regenere/sincronice la firma de cada target. Después, inspeccionar el archive/IPA y hacer un nuevo envío.
- Expo SDK 56 documenta `ios.entitlements` como valores copiados al archivo de entitlements, sin validación de Apple; para targets de extensión se declaran y firman por separado. Esta limitación explica por qué pasar el preflight local no sustituye la aprobación del portal.
- La skill `clean4jesus-executive-team` solicitada en `../.agents/skills/clean4jesus-executive-team/` no existe en las rutas locales visibles; no inventar su contenido. Aplicar la evidencia de Apple y conservar esta discrepancia como lección de release.

## Nuevo plan devocional — 12 de diciembre de 2026

- Los planes se pueden publicar desde el catálogo remoto de Supabase sin una actualización de tienda; la app consulta RPCs y conserva una caché local. Mantener el contenido editorial en español como fuente revisada y no presentar las notas del autor como lecturas finales.
- El contrato actual de planes solo modela título, subtítulo, descripción, icono y lecturas; no tiene campos separados de autor ni portada. Un crédito puede ir en la descripción existente. Una ilustración nueva no aparecerá dentro de la app hasta que haya soporte de portada en el cliente y el catálogo.
- Antes de publicar un manuscrito, separar propuestas/comentarios de las lecturas finales, evitar incluir bloques extensos de traducciones bíblicas modernas sin permiso verificado y completar la revisión editorial humana. La versión aprobada de Josue Daniel López se publicó el 12 de diciembre; conservar borrador, payload y portada en `outputs/content-review/caminar-en-libertad-josue-daniel-lopez/` junto con la evidencia de publicación.

## Compatibilidad de iPad para el release iOS — 12 de diciembre de 2026

- El titular seleccionó distribución en iPhone y iPad, excluyendo Mac con Apple silicon y Apple Vision Pro. Verificar `ios.supportsTablet` contra esa decisión antes de generar IPA; en la candidata 1.4.2 (42) se habilita iPad. Es un cambio nativo/de ficha, no se puede entregar por OTA.
- Android conserva `1.4.0 (80)` y su canal `closed-beta`; los cambios de versión iOS deben quedarse bajo `ios.version`, `ios.buildNumber`, `ios.runtimeVersion` y `config/ios-release-readiness.json`.
- Habilitar iPad exige probar la app en iPad real antes de cerrar QA y enviar a revisión; incluir capturas para iPad si App Store Connect las requiere para la familia distribuida.

## Preparación de producción iOS — 12 de diciembre de 2026

### Actualización verificada del build iOS 41 — 12 de diciembre de 2026, 18:46 GMT-5

La build candidata iOS 1.4.1 (41), commit `56e3a5827c8a4547e863578eba3a0eae62dcaedd`, terminó con éxito en GitHub Actions #33, intento 2. A las 18:46 GMT-5 el procesamiento de Apple aún estaba pendiente; la reauditoría posterior de las 19:30 GMT-5 confirmó que ya está procesada y **Lista para enviar** en TestFlight, asignada al borrador público 1.4.1, sin envío a revisión pública. Android conserva su versión separada 1.4.0 (80). Ver [preparación App Store](IOS-APP-STORE-PREPARATION.md) para el estado y los bloqueos verificados.

### Reauditoría de preparación pública — 12 de diciembre de 2026, 19:30 GMT-5

- App Store Connect confirma que `1.4.1 (41)` sigue en borrador público, con la build asociada y publicación manual. La revisión pública no ha comenzado; la presencia del botón «Añadir a revisión» no certifica que falten cero requisitos.
- La ficha `Español (México)` muestra 0/10 capturas iPhone y 0/3 vistas previas. No usar imágenes promocionales antiguas ni capturas Android como representación del binario iOS actual. Las capturas deben obtenerse de `1.4.1 (41)` en iPhone.
- La ficha pide inicio de sesión y los campos de cuenta demo y contacto de App Review están vacíos. Completar los datos reales directamente en App Store Connect; no guardar contraseñas en Git, informes o chats.
- La declaración publicada incluye cinco tipos de datos; el código también registra tokens push y un UUID persistente de instalación. Resolver la correspondencia exacta con privacidad/legal antes de volver a confirmar o modificar App Privacy.
- La build 40 pendiente en TestFlight externo es una revisión beta separada; no es requisito previo para enviar la versión pública. La aprobación de App Store es posterior al envío, y el release manual exige una acción del titular después de aprobarse.
- La reauditoría está documentada en `docs/IOS-APP-STORE-PREPARATION.md`. No marcar producción lista hasta cerrar QA real de la build 41, capturas, cuenta/contacto, privacidad/retención y export compliance; requisitos de China dependen de territorios efectivamente habilitados.


- Mantener una fuente de release iOS separada de Android. Nunca copiar `android.versionCode` ni su versión para “resolver” el número de build iOS; confirmar `expo.version`, `ios.buildNumber`, commit y corrida GitHub contra App Store Connect antes de compilar.
- Estado actualizado el 12 de diciembre de 2026: App Store Connect muestra `1.4.1 (41)` como procesada y **Lista para enviar** en TestFlight; está asignada al grupo interno `Team (Expo)`. La build 40 sigue **Pendiente de revisión** externa. La corrida GitHub exitosa #33 construyó el commit `56e3a5827c8a4547e863578eba3a0eae62dcaedd` en `codex/ios-production-readiness-41` y confirmó IPA y carga. La build 41 se asoció y guardó en el borrador público 1.4.1; todavía no se envió a revisión de App Store ni está publicada.
- TestFlight no equivale a publicación de App Store. Registrar como público únicamente un estado visible de App Store Connect que demuestre aprobación y distribución pública.
- Mantener `config/ios-release-readiness.json` y `npm run test:ios:readiness` como preflight iOS. Cada gate solo se marca con evidencia verificable de App Store Connect, Apple Developer o dispositivo; el preflight estático no debe declarar por sí solo una release lista.
- Antes de un envío público, verificar en App Store Connect la ficha, privacidad, clasificación, export compliance, soporte, capturas, cuenta de revisión si aplica, eliminación de cuenta, autorización de Family Controls, extensiones/perfiles firmados y canal OTA público. No inferir cumplimiento ni aceptación de Apple a partir de configuración local.
- En esta auditoría se confirmó en documentación oficial de Expo SDK 56 que la compilación de release es necesaria para comprobar capacidades nativas y que la configuración de notificaciones/APNs forma parte del firmado iOS. Este repo declara Expo SDK 57; las futuras instrucciones de código deben consultar la documentación versionada correspondiente a la versión real del paquete, manteniendo además el requisito de AGENTS.md para SDK 56 hasta corregirlo.
- El iPhone mostró al guardar límites `InvalidArgsNumberException: Received 2 arguments, but 1 was expected`. La interfaz JS y el binario nativo pueden quedar desalineados por OTA; revisar runtime/channel y reproducir en una IPA nueva antes de producción. No declarar validada la protección de límites hasta que guardar, reducir y aumentar con PIN funcione en hardware real.
- Candidata local de producción iOS: `1.4.1 (41)`, runtime `ios-1.4.1-41`, perfil/canal `ios-production`; Android conserva `1.4.0 (80)` y el canal `closed-beta`. `app.config.js` debe mantener también la exclusión de `@bacons/apple-targets` cuando `CLEAN4JESUS_PLATFORM=android`. El workflow macOS compila y sube automáticamente a TestFlight; no despacharlo como si fuera una compilación local inocua.
- El preflight `npm run test:ios:readiness` confirma configuración estática y enumera gates manuales sin marcarlos cumplidos. Privacidad/metadatos, cuenta de revisión, eliminación, QA en iPhone y revisión pública requieren evidencia externa real.
- Registro histórico del 12 de diciembre: el preflight pasó 14 controles estáticos y la build 41 procesó en TestFlight. La aprobación Family Controls Distribution anotada entonces quedó invalidada por el rechazo explícito de Apple del 14 de diciembre; no considerar cerrado ese gate.
- En el build de iOS 1.4.1 (41), el primer intento de GitHub Actions falló antes de producir IPA porque el perfil del target `ExpoWidgetsTarget` (`com.clean4jesus.app.ExpoWidgetsTarget`) no tenía asignado el App Group `group.com.clean4jesus.app`. El build 40 exitoso no incluía ese target; el intento fallido no produjo una IPA.
- El 12 de diciembre de 2026 se habilitó `group.com.clean4jesus.app` en el App ID `com.clean4jesus.app.ExpoWidgetsTarget`, se creó el perfil App Store `Clean4Jesus Widgets App Store 2026-12 AppGroup` (vence 2027-07-26) y se reemplazó en EAS. El perfil subido a EAS figura válido y contiene el bundle ID del widget y el App Group esperado. GitHub Actions #33 terminó correctamente: archive firmado, artefacto IPA y carga a App Store Connect confirmados; Apple ya procesó la carga y TestFlight muestra build 41 “Lista para enviar”.
- Apple exige aprobar Family Controls Distribution para la app y cada extensión Screen Time que use esos frameworks. Verificar los cinco IDs reales de `config/ios-release-readiness.json` (app principal, DeviceActivityMonitor, DeviceActivityReport, ShieldAction y ShieldConfiguration); la aprobación solo para la app principal no basta. La anotación del 12 de diciembre de que el gate estaba satisfecho fue refutada por el rechazo del 14 de diciembre; mantenerlo pendiente hasta la evidencia indicada arriba.
- El log de EAS/GitHub Actions del intento 1.4.1 (41) mostró los Bundle ID efectivos generados desde `targets/*/expo-target.config.js`: `com.clean4jesus.app.device-activity-monitor`, `com.clean4jesus.app.DeviceActivityReport`, `com.clean4jesus.app.shield-action` y `com.clean4jesus.app.shield-config`, además de la app principal. No reconstruirlos a partir de nombres Swift/Xcode; mantener la lista del gate alineada con `type`/`bundleIdentifier` de cada target y comprobarlo con `npm run test:ios:readiness`.
- El portal Apple Developer también contiene IDs antiguos con mayúsculas (`.DeviceActivityMonitor`, `.ShieldAction`, `.ShieldConfiguration`) junto con los IDs efectivos en minúsculas emitidos por los targets. No eliminar IDs antiguos durante el release sin comprobar referencias; verificar aprobación Family Controls Distribution para los cinco IDs efectivos de la build, no solo que existan perfiles de firma válidos.
- Inspeccionar el estado de la versión pública y TestFlight por separado: App Store Connect puede mostrar una versión `1.0` aún “En preparación” aunque TestFlight ya contenga una versión 1.4.x. Antes de enviar, asociar una IPA procesada y completar ficha, capturas actuales y credenciales de demostración directamente en App Store Connect. Las imágenes promocionales/versionadas viejas del sitio no son capturas verificables de la build actual.
- En App Store Connect, el borrador público iOS `1.4.1` tiene texto y URLs, la build 41 ya está asociada y la publicación está en modo manual. Siguen vacíos el encabezado de producto y las capturas iPhone; está marcado que se requiere inicio de sesión mientras faltan usuario/contraseña demo y contacto de revisión. Completar con materiales actuales y datos operativos verificados; nunca inventar credenciales/contacto.
- El 12 de diciembre por la noche, App Store Connect mostró 0 de 10 capturas para iPhone; la build 41 seguía con cero instalaciones y cero sesiones en el grupo interno `Team (Expo)`. No afirmar QA en hardware hasta instalar y ejecutar los casos de `docs/IOS-DEVICE-QA-MATRIX.md`. El encabezado creativo (0/1) es promocional y no sustituye las capturas requeridas.
- El 12 de diciembre de 2026 se cambió y guardó el borrador de publicación de `automática tras aprobación` a `manual`. La build 41 procesada quedó asociada al borrador 1.4.1. No se envió a revisión ni se publicó. Mantener el control manual hasta que el propietario decida publicar una versión aprobada.
- No completar por inferencia los formularios de distribución regional. La evaluación de seguridad/AIGC de China continental y los datos del comerciante para DSA dependen de los territorios seleccionados y la situación real del titular; confirmar antes de responder. La información de accesibilidad de App Store es opcional y solo se declara si está verificada en el binario.
- Las páginas legales públicas son compartidas por plataformas, pero las capacidades difieren: los términos actuales describen VPN/Accesibilidad de Android y omiten Screen Time/Family Controls de iOS. Preparar el texto iOS con Producto/Legal y aprobarlo antes de desplegar cambios; no presentar términos Android como descripción completa del producto iOS.
- Al editar App Store Connect, alinear el campo de versión del borrador con la versión iOS candidata y verificar el guardado en la propia página. Este cambio de metadatos no implica que exista IPA, que haya un build asociado ni que la app se haya enviado a revisión; mantener cada estado independiente.
- Antes del envío público, reconciliar los tokens push e identificadores aleatorios de instalación enviados a Supabase con la etiqueta App Privacy. Revisar por separado el opt-in de push general y el token de la persona de confianza; no asumir que la declaración actual de cinco categorías los cubre ni cambiarla sin confirmar propósito, vínculo e implementación con Privacidad/Legal.
- La eliminación de cuenta también debe probarse con una cuenta moderadora: `false_positive_review_actions.actor_user_id ON DELETE RESTRICT` puede impedir `auth.admin.deleteUser`, y `community_moderation_cases` guarda snapshots de texto/autor sin una tarea de retención visible aunque el aviso diga hasta 24 meses. Resolver con Seguridad/Privacidad y probar la política de retención antes de producción.

## Confirmación de correo en registro — 22 de noviembre de 2026

- La pantalla de reenvío debe mostrar el error de autenticación categorizado (límite de frecuencia, proveedor de correo o red). No afirmar que el usuario debe revisar su conexión si el error no confirma una falla de red.
- Un `signUp` exitoso solo confirma que Supabase aceptó la solicitud; no demuestra que el mensaje llegó a la bandeja. El proveedor de correo predeterminado de Supabase tiene límites bajos y entrega de mejor esfuerzo; beta externa requiere validar SMTP de producción, registros Auth y entregabilidad antes de atribuirlo al cliente iOS.
- Si Supabase Auth tiene CAPTCHA habilitado, cada operación protegida necesita su propio token vigente. El reenvío de confirmación usa `/auth/v1/resend` y debe abrir Turnstile y enviar `options.captchaToken`; un `signUp` exitoso no garantiza que un reenvío posterior funcione. Confirmado en producción: los POST de reenvío respondían 400 `captcha protection: request disallowed (no captcha_token found)` mientras el registro daba 200.

## Compatibilidad bancaria en Android

- NU (`com.nu.production`) y Nequi (`com.nequi.MobileApp`) deben evitar el puente que desactiva Accesibilidad. Mantener ambas apps excluidas del análisis de contenido; la excepción afecta solo el handoff bancario, no debe activar escaneo ni bloquear su uso.
- Si se agrega otra app financiera a esta excepción, identificar su package ID oficial y usar una exclusión exacta antes de la clasificación financiera general. No depender solo de coincidencias de nombre ni modificar iOS.

## Consentimiento de Accesibilidad Android y datos de la app — 28 de noviembre de 2026

- Android puede conservar el permiso de Accesibilidad del sistema aunque la persona borre los datos de Clean4Jesus. Ese permiso no demuestra que la divulgación vigente haya sido leída y aceptada.
- Android Auto Backup puede restaurar datos de la app después de borrar/reinstalar; para volver a pedir aceptación tras cambiar la divulgación, incrementar su versión explícita. No depender de borrar datos como método de prueba.
- Antes de marcar la configuración de Accesibilidad como completa o entrar al Refugio, comprobar el consentimiento local para la versión actual de la divulgación. Si falta, volver a mostrarla y solicitar aceptación explícita; no inferir aceptación del permiso nativo activo.
- Si el permiso del sistema sigue activo tras borrar los datos, permitir que la persona vuelva a revisar y aceptar la divulgación sin forzar a desactivar y reactivar el permiso.
- Borrar los datos de Android también borra la OTA descargada. Si `expo.modules.updates.EXPO_UPDATES_LAUNCH_WAIT_MS` es `0`, el arranque usa el bundle integrado antiguo mientras busca una OTA; la OTA puede aplicarse solo al siguiente arranque. Mantener la divulgación de Accesibilidad en el bundle integrado del binario y alinear el tiempo de espera de Updates entre `app.json` y `AndroidManifest.xml`.
- El binario Android 77 usa `android:allowBackup="false"`; no atribuir el consentimiento restaurado a Android Auto Backup sin evidencia. Para que la divulgación aparezca tras borrar datos en una instalación limpia, distribuir un binario cuyo bundle integrado ya la incluya.
- Android 1.4.0 (28 de noviembre de 2026): Google Play indicó que el código 78 ya estaba usado; no volver a distribuirlo. Se incrementó solo `versionCode` a 79 y se regeneró localmente `C:\Users\millo\Desktop\Clean4Jesus\artifacts\play\Clean4Jesus-1.4.0-79-release.aab`; `versionName 1.4.0`, runtime compatible `1.3.64`, divulgación de Accesibilidad y espera inicial de 15 s. SHA-1 de firma verificado contra Play `61:CC:BC:5F:AB:79:15:8F:B2:78:EF:95:C7:18:D8:D7:A8:BA:A0:1A`; SHA-256 `423E4F84ABC2B46EEFC879C5F3F7A536EB50C43A0C5DFDAF0E9C81FCBB0C8C5D`. Build local completado; no implica que se haya subido a Play Console.

## Ficha de Google Play Android — 28 de noviembre de 2026

- La ficha debe describir explícitamente que Clean4Jesus ayuda a bloquear pornografía y contenido para adultos; evitar prometer cobertura total o un bloqueo perfecto y explicar que la detección varía según app, permisos, dispositivo y configuración.
- No usar para Play Store capturas de la landing que representen versiones antiguas de la interfaz. Las capturas de tienda deben ser actuales, reales y de Android; no sustituirlas con mockups o imágenes generadas.
- Guardar la ficha como borrador hasta revisar textos y recursos. Para completar la ficha predeterminada hacen falta el icono oficial de 512 × 512, el gráfico de funciones de 1024 × 500 y al menos dos capturas de teléfono actuales.

## Expo Updates y compilación local Android — 28 de noviembre de 2026

- El canal OTA Android de beta es `closed-beta`, el proyecto Expo es `11080973-79ad-4aa0-8a81-2a8148d732c4` y la URL es `https://u.expo.dev/11080973-79ad-4aa0-8a81-2a8148d732c4`.
- Los AAB locales con carpetas nativas deben llevar `expo.modules.updates.ENABLED=true`, URL, runtime version y `UPDATES_CONFIGURATION_REQUEST_HEADERS_KEY` en `AndroidManifest.xml`; también `expo_runtime_version` en `strings.xml`. `updates.requestHeaders` en `app.json` no modifica el manifiesto bare por sí solo.
- Android usa runtime version explícito `1.3.64` para el AAB 1.3.64 (77): este checkout mantiene código nativo/bare y EAS Update no admite aquí el objeto de política `appVersion`. Al preparar OTA, conservar el runtime que ya está dentro del binario instalado; cambios nativos requieren nuevo binario/runtime. La primera instalación de `expo-updates` requiere un binario nuevo; los APK/AAB previos no reciben OTA.
- El AAB Android de beta generado en esta fecha usa versión `1.3.64` / `versionCode 77`. Compilar localmente con la clave Play Upload existente; conservar la huella SHA-1 esperada `61:CC:BC:5F:AB:79:15:8F:B2:78:EF:95:C7:18:D8:D7:A8:BA:A0:1A`.

## Compartir devocionales y widget de inicio — 25 de noviembre de 2026

- Compartir un plan debe enviar la tarjeta PNG y un texto predeterminado con el enlace `https://clean4jesus.com` en la misma hoja nativa. El destino decide si conserva el texto al publicar en Estado; no prometer que WhatsApp publica automáticamente.
- El widget «Palabra de hoy» se alimenta de la fecha y el contenido devocional que ya usa la app y de `HabitState` local; no duplicar ni inventar una segunda fuente de racha. Mostrar cero si la última lectura fue hace más de un día.
- El widget solo se ofrece en tamaños de pantalla de inicio; no agregar familias de pantalla bloqueada ni mostrar notas privadas, preguntas o planes activos. En iOS WidgetKit decide la frecuencia de actualización; al abrir la app y al completar una lectura, publicar una instantánea nueva.
- Expo SDK 57 `expo-widgets` genera Android AppWidget con Glance cuyo proveedor base solo muestra el identificador del widget; para Android, reemplazar ese proveedor con el `RemoteViews` propio y conservar el nombre/metadata generado por el plugin. Mantener ese reemplazo en `plugins/withDevotionalAndroidWidget.js` porque prebuild regenera los archivos nativos.
- Cambios de `expo-widgets`, `react-native-share` o el puente de widget requieren nuevos binarios Android/iOS y dispositivo real. El contenido del widget puede tardar en renovarse en iOS aunque el snapshot ya se haya enviado.

## Compartir devocionales y animación de cierre — 25 de noviembre de 2026

- Al completar por primera vez un día, guardar el progreso antes de mostrar una celebración breve; no volver a celebrarlo al reabrir un día ya completado. Respetar «Reducir movimiento» y permitir continuar, volver al plan o compartir sin perder el progreso.
- La tarjeta compartible debe tener vista previa, usar el logo oficial y mostrar solo el plan, día, frase editorial propia y referencia bíblica. No incluir notas, preguntas privadas ni progreso personal; no reproducir texto bíblico con licencia sin verificar derechos.
- Compartir la imagen mediante el menú nativo. WhatsApp Estado depende de que WhatsApp esté instalado y ofrezca ese destino; no afirmar publicación directa ni forzar una aplicación externa.
- Las nuevas dependencias `expo-sharing` y `react-native-view-shot` requieren builds nativas nuevas; Expo Go no basta para validar la captura de imagen en todos los dispositivos.

## Preferencia general de notificaciones — 25 de noviembre de 2026

- El interruptor general es una acción explícita e informada de la persona; el permiso concedido en iOS/Android por sí solo no crea una suscripción remota ni permite inferir consentimiento de instalaciones antiguas.
- Mantener la tabla y el endpoint de difusión general separados de los tokens de acompañamiento. Revocar en el servidor al desactivar; si no hay conexión, conservar una baja pendiente para el siguiente primer plano.
- El endpoint y la migración de suscripciones son código preparado; no hay campaña habilitada hasta aplicar la migración y desplegar la Edge Function. No anunciar ni enviar una difusión hasta revisión legal de la política y del tratamiento de tokens por Expo.
- La compilación requiere actualización de binarios Android/iOS por los módulos de compartir. El destino Estado de WhatsApp siempre lo elige la persona desde el menú nativo.
- El wrapper `scripts/hermesc-wsl.cmd` es exclusivo de compilaciones locales de Windows. Condicionar `hermesCommand` por sistema operativo; en EAS/Linux, dejar que React Native 0.86 elija el compilador Hermes con detección nativa del SO. EAS falló cuando Gradle intentó ejecutar la ruta `.cmd` como proceso Linux.

## Campanas push de invitacion devocional — 24 de noviembre de 2026

- La app no tiene hoy un registro ni un canal de difusion push general. Los recordatorios devocionales existentes son locales y las notificaciones remotas actuales son alertas privadas de acompanamiento; no reutilizarlas para campañas.
- No enviar una invitacion devocional a todas las instalaciones ni inferir consentimiento del permiso general del sistema, de una cuenta, del uso de Palabra o del vinculo con una persona de confianza. Antes de registrar un token, obtener consentimiento separado, previo, informado, opcional y revocable para este proposito; guardar prueba versionada del consentimiento y cumplir la baja.
- El token push es un identificador persistente del dispositivo, no es anonimo. Una suscripcion a contenido devocional puede revelar convicciones religiosas. Usar minimizacion, retencion definida, acceso administrativo con MFA, despacho idempotente y texto neutro en pantalla bloqueada; no incluir contenido, progreso ni actividad espiritual en el payload.
- No activar ni desplegar una campaña de invitaciones devocionales hasta que el aviso de privacidad y el tratamiento con Expo tengan revision legal colombiana; describir en la app el proposito, datos, proveedor, retencion, opcion de baja y visibilidad del nombre/icono de la app. El consentimiento no reemplaza esta revision.
- Toda campaña debe contar solo suscripciones activas que dieron ese consentimiento especifico, procesar tokens invalidos y permitir previsualizar audiencia y copy antes del envio. La aceptacion del proveedor de push no prueba entrega al dispositivo.

## Confirmacion de correo en registro — 22 de noviembre de 2026

- La pantalla de reenvio debe mostrar el error de autenticacion categorizado (limite de frecuencia, proveedor de correo o red). No afirmar que el usuario debe revisar su conexion si el error no confirma una falla de red.
- Un `signUp` exitoso solo confirma que Supabase acepto la solicitud; no demuestra que el mensaje llego a la bandeja. El proveedor de correo predeterminado de Supabase tiene limites bajos y entrega de mejor esfuerzo; beta externa requiere validar SMTP de produccion, registros Auth y entregabilidad antes de atribuirlo al cliente iOS.
- Si Supabase Auth tiene CAPTCHA habilitado, cada operacion protegida necesita su propio token vigente. El reenvio de confirmacion usa `/auth/v1/resend` y debe abrir Turnstile y enviar `options.captchaToken`; un `signUp` exitoso no garantiza que un reenvio posterior funcione. Confirmado en produccion: los POST de reenvio respondian 400 `captcha protection: request disallowed (no captcha_token found)` mientras el registro daba 200.
- Si el estado de confirmacion de correo usa un `return` condicional propio, debe montar tambien `TurnstileChallengeModal`. No basta con cambiar `captchaVisible`: un modal que solo existe en la rama normal de acceso nunca se presenta en la pantalla de confirmacion; esto deja el boton de reenvio aparentemente inerte y no genera una llamada `/resend` en Auth.

## Checkpoint Android 1.3.60 (73) — 19 de noviembre de 2026

- Pixel 9, versión instalada desde prueba interna: el usuario confirmó acti…24994 tokens truncated…8 (código 71), confirmada en el dispositivo. El usuario informa tres pruebas satisfactorias: Nu funcionó sin bloquearse y Accesibilidad permaneció activa, incluyendo apertura desde cero. No asumir que esta evidencia cubre todos los teléfonos, bancos o versiones de Nu.
- En 71, `com.nu.production` no activa la pausa bancaria; el paquete permanece excluido del análisis, seguimiento e interrupciones. No restaurar su desactivación automática sin volver a investigar y probar. La pausa para otras apps financieras sigue vigente.
- La VPN de la versión 70 se mantuvo activa mientras el usuario navegaba y cargaba YouTube; aún se requieren pruebas prolongadas y con otras redes y dispositivos. Esta observación no es una garantía de compatibilidad completa.
- Pendiente validar Google Wallet/NFC en la versión 71, la pantalla de interrupción tras usar Nu, y el funcionamiento de Nu con otros dispositivos y actualizaciones. No afirmar que esos puntos están cerrados.
- Paquete: `artifacts/play/Clean4Jesus-1.3.58-71-release.aab`; SHA-256 `56DDD3792C8BB8AF93D47AEF8C1FC0C376404BC2CEF7CA150493A7268409803D`.

## Integración del checkpoint Android (18 de noviembre de 2026)

- Al integrar la rama principal con la candidata 71, conservar su base Expo 57 y el flujo Android probado; la rama principal contenía rutas antiguas de configuración incompatibles. Mantener la landing vigente de la rama principal y verificarla con `scripts/verify-current-landing.mjs`.
- El callback distingue recuperación y OAuth; solo un evento `PASSWORD_RECOVERY` autoriza el cambio de contraseña. Los intercambios simultáneos del mismo código comparten una operación; una sesión existente solo resuelve un intercambio fallido de OAuth, no uno de recuperación.
- La integración de código no implica que una nueva compilación haya sido probada en teléfonos. La evidencia del Pixel corresponde a la versión 71 previa a esta integración.
- El lockfile de esta candidata se generó con resolución de peers heredada; las comprobaciones iOS deben usar `npm ci --legacy-peer-deps` con el mismo modo. Esto no elimina la incompatibilidad declarada entre versiones de Expo y Worklets: conservarla visible y comprobar las compilaciones reales antes de publicar.
- La landing vigente se valida directamente; `landing:build` y `landing:deploy` no deben regenerar la plantilla anterior y sobrescribir la página publicada.
- Expo SDK 57 requiere la Nueva Arquitectura de React Native: la comprobación iOS no debe exigir la arquitectura Legacy. Esto no demuestra estabilidad en iOS; mantener la compilación Release, el simulador y las 20 aperturas como comprobaciones obligatorias antes de validar la candidata.

## Corrección de beta iOS (18 de noviembre de 2026)

- La persona usuaria confirmó que TestFlight 1.3.46 (35) no solicita el correo de la persona de confianza al comenzar y muestra un escudo antiguo. La nueva candidata debe solicitar el PIN por correo antes de configurar el refugio iOS, recuperar solicitudes existentes sin desactivar restricciones, y utilizar el archivo oficial `assets/icon.png` en la extensión de bloqueo de Apple.
- La corrección de código no modifica la build ya distribuida. No afirmar que está disponible hasta obtener una compilación firmada, procesada en TestFlight y verificada en un iPhone físico con el correo de confirmación y el escudo real.
- El usuario confirmó que la compilación más alta disponible en TestFlight era la 35; la candidata siguiente se prepara con número 36. Este número no acredita carga ni distribución.
- EAS también ejecuta `npm ci` durante la compilación; el perfil de producción debe usar `NPM_CONFIG_LEGACY_PEER_DEPS=true` para respetar el modo del lockfile. La advertencia de compatibilidad entre Expo y Worklets continúa vigente.
- El flujo de GitHub para TestFlight debe usar el perfil `production` de EAS (distribución App Store), no `preview` (instalación interna). EAS ejecuta `npm ci` dentro del build local; tanto el perfil `production` como el workflow deben conservar `NPM_CONFIG_LEGACY_PEER_DEPS=true` para respetar el lockfile creado con peers heredados.
- El workflow de entrega TestFlight debe subir el IPA App Store mediante `eas submit --platform ios --profile production --path ... --non-interactive` con `EXPO_TOKEN`, después de compilarlo; conservar el artefacto para rastreo. La ejecución de EAS Submit debe confirmarse en App Store Connect antes de decir que está en TestFlight.

## Android: batería y búsqueda de Google (19 de noviembre de 2026)

- El usuario reportó consumo excesivo en Pixel 9 con la build 71; las estadísticas del dispositivo mostraron tiempo de CPU anormalmente alto. Reducir escrituras por eventos y cálculos innecesarios no prueba por sí solo la causa ni garantiza un ahorro: comparar en dispositivo real con VPN, Accesibilidad y uso equivalentes.
- El widget abre `com.google.android.googlequicksearchbox`. Limitar el análisis a contenedores visibles de búsqueda y resultados; no leer el texto de eventos ni rastrear el uso de otras pantallas de Google. La cobertura depende de identificadores de interfaz que Google puede cambiar y requiere pruebas reales con versiones distintas.
- Ante cierre o error del descriptor de la VPN, detener el bucle, actualizar el estado y avisar; nunca girar en vacío ni informar protección activa si el túnel dejó de funcionar. Preservar el transporte DNS cifrado y la excepción de Nu de la build 71.
- La optimización histórica `ab59f55` agrupaba eventos a 250 ms y limitaba su alcance por paquete. La compatibilidad bancaria posterior retiró la lista fija para detectar apps financieras; no restaurarla sin una alternativa probada que conserve esa detección. Recuperar el agrupamiento de 250 ms y medir en Pixel el impacto y el bloqueo de búsquedas antes de distribuir.

## Navegación de protección iOS — 22 de noviembre de 2026

- En iOS, «Protección de apps» abre la configuración nativa de Family Controls/Screen Time, nunca la pantalla Android de protección.
- Ocultar la personalización de pantalla de interrupción en iOS. Usar el nombre común «Protección de apps» sin añadir «para iOS».

## Fricción de Protección iOS — 22 de noviembre de 2026

- En Screen Time, las personas pueden bajar sus límites por app sin PIN; subir el tiempo requiere validar el PIN de su persona de confianza. La vista nativa debe limitar las opciones disponibles y validar de nuevo antes de guardar, no depender solo de la interfaz React Native.
- Apple no permite a Clean4Jesus interceptar el control de autorización de Family Controls en Ajustes ni mostrar allí su propio PIN. Recomendar el código de Tiempo en pantalla administrado por una persona de confianza y detectar autorización revocada al volver a la app; mostrar protección pausada y una acción clara para volver a autorizar.
- No describir el código de Tiempo en pantalla como irremovible: Apple permite cambiarlo o restablecerlo mediante las opciones del sistema/cuenta. No prometer que impide toda revocación.
- No tratar una guía para configurar el código de Tiempo en pantalla como solución a distancia: Apple exige configurar el código en Ajustes y Clean4Jesus no lo puede imponer ni validar. No presentar esa guía como una barrera del producto.
- La autorización individual de Family Controls sigue siendo autogestionada. La autorización infantil requiere una cuenta infantil real dentro de En Familia y aprobación del tutor; no convertirla en atajo para adultos ni ampliar la audiencia sin revisión de producto y legal.

## iOS TestFlight 1.3.60 (37) — 22 de noviembre de 2026

- Mi perfil y Ajustes llaman «Protección de apps» a la configuración nativa de Apple; el acceso desde el perfil abre /ios-protection.
- Ocultar Pantalla de interrupción en iOS; conservarla solo en Android.

## Candidata iOS TestFlight 1.3.61 (38) — 22 de noviembre de 2026

- Las ediciones de límites permiten reducir el tiempo sin PIN; para aumentar límites se valida el PIN de confianza y el editor nativo restringe opciones y verifica los cambios antes de guardar.
- Al volver al primer plano, refrescar autorización Family Controls y mostrar estado pausado con acción para autorizar de nuevo si iOS retiró el permiso. Esto detecta la revocación; no la impide.
- La build 38 debe compilarse y cargarse en TestFlight antes de anunciar disponibilidad. No se declara QA física completada por el build exitoso.

## Versionado y ubicación del AAB Android — 25 de noviembre de 2026

- Antes de entregar un AAB nuevo, comparar su `android.versionCode` con el mayor ya guardado en `C:\Users\millo\Desktop\Clean4Jesus\artifacts\play`; incrementar el código y mantener `app.json` y `android/app/build.gradle` sincronizados. Un AAB con `versionCode` repetido será rechazado por Play Console.
- Guardar el AAB final en `artifacts/play` del checkout principal junto a las versiones anteriores; una copia en un worktree aislado no basta como entrega persistente.
- El wrapper Hermes de Windows debe resolver su raíz y el binario Linux desde la ubicación de su propio script; no fijar rutas a `Desktop\Clean4Jesus`, porque compilar un worktree podría leer y sobrescribir el bundle de otro checkout.
- Antes de entregar un AAB, consultar la huella SHA1 de `android/play-upload.jks` y verificar que coincide con el certificado de carga registrado en Play Console. EAS remoto puede conservar otra clave; no usarla para una actualización ni reemplazar/compartir claves hasta tener la autorización correspondiente.
- Candidata Android 1.3.62 (75): build EAS completado con credenciales locales autorizadas; SHA1 del AAB coincide con Play (`61:CC:BC:5F:AB:79:15:8F:B2:78:EF:95:C7:18:D8:D7:A8:BA:A0:1A`). Archivo guardado en `C:\Users\millo\Desktop\Clean4Jesus\artifacts\play\Clean4Jesus-1.3.62-75-release.aab`; SHA-256 `D2E7202E04DC6D96822CC6D5397CF0D21FB609E6B676FBE1A858B6465AA75372`. No equivale a una subida a Play Console ni a QA física.

## Android 1.3.63 (76): intento de build Windows — 25 de noviembre de 2026

- Se incrementaron en sincronía `package.json`/lockfile, `app.json` y `android/app/build.gradle` a 1.3.63 (76). El módulo Expo `clean4jesus-ios-protection` requiere `versionName` en `defaultConfig` para configurar Gradle.
- En este worktree, `:app:bundleRelease :app:assembleRelease` falla repetidamente en Ninja/CMake con `manifest 'build.ninja' still dirty after 100 tries` al compilar `react-native-reanimated` (y también `expo-modules-core`). El error persiste con `--max-workers=1` y tras regenerar únicamente los cachés CMake implicados; no entregar artefactos parciales.
- No subir el código a EAS ni a otro servicio remoto sin autorización explícita para enviar el proyecto. La revisión automática puede exigir autorización adicional para ese destino/payload. Para reanudar: resolver el ciclo CMake local o solicitar aprobación para build remoto; verificar SHA1 contra el certificado Play antes de entregar el AAB.
- Diagnóstico adicional: Ninja reporta ausente un archivo Prefab existente bajo una ruta larga; CMake también advierte del límite de longitud. Una unidad `subst` no basta: algunas dependencias resuelven de nuevo la ruta larga y Expo sigue fallando en Ninja. Además, la importación del módulo del widget se corrigió a ruta relativa y Hermes necesita traducir rutas `subst` antes de ejecutar WSL. La ruta de la clave en propiedades Java debe usar barras `/`. Estos cambios no prueban todavía un build exitoso ni una firma válida.
- El 28 de noviembre se compiló localmente 1.3.63 (76) desde una copia física de ruta corta en el Escritorio, incluyendo el módulo nativo del widget; Gradle terminó correctamente. AAB guardado en `C:\Users\millo\Desktop\Clean4Jesus\artifacts\play\Clean4Jesus-1.3.63-76-release.aab`, SHA-256 `BD5C29D57C4C54302737256B1F7B8830EB65FF0DF910F19AAA31F79864508576`. El certificado coincide con la huella de carga Play `61:CC:BC:5F:AB:79:15:8F:B2:78:EF:95:C7:18:D8:D7:A8:BA:A0:1A`. La generación no equivale a subir a Play ni a validar el funcionamiento en dispositivo.

## Android 1.3.64 (77) y Expo Updates — 28 de noviembre de 2026

- Se añadió `expo-updates` con URL del proyecto Expo `11080973-79ad-4aa0-8a81-2a8148d732c4`, canal `closed-beta` y runtime version literal `1.3.64`; el manifiesto Android debe mantener habilitado Updates, la URL, runtime version y el header de canal.
- Para la rama Android 1.3.64 (77), usar runtime version literal `1.3.64`: en el workflow bare/native, `eas update` falla con `runtime version policies are not supported` si la app config conserva `{ "policy": "appVersion" }`. Mantener runtime y binario compatibles.
- Para un cambio nativo, incrementar versión/build y distribuir primero un nuevo AAB; los updates remotos posteriores deben publicarse al canal `closed-beta` con runtime compatible. La activación de OTA no publica por sí misma ningún update.
- El build Windows terminó localmente desde `C:\Users\millo\Desktop\Clean4Jesus-build-77` con `:app:bundleRelease`. Para este árbol nativo bare, no ejecutar `expo prebuild`: borró módulos personalizados al regenerar `android`; restaurar o sincronizar cambios nativos explícitamente desde una copia íntegra.
- Candidata 1.3.64 (77): AAB firmado con SHA1 de carga Play correcto `61:CC:BC:5F:AB:79:15:8F:B2:78:EF:95:C7:18:D8:D7:A8:BA:A0:1A`; SHA-256 `7125822571F097379A170DB23CAD08F648374427904793A140FF626CE8424453`. Build correcto no significa que se haya subido a Play ni que el canal OTA haya recibido una publicación.

## Registro y reenvío de confirmación — 28 de noviembre de 2026

- Supabase puede responder 200 a un `signUp` repetido para no revelar si una dirección ya existe. Si `data.user.identities` es un arreglo vacío, no mostrar la pantalla de confirmación: guiar a ingresar con el proveedor existente o al flujo de acceso/recuperación.
- Un usuario ya confirmado mediante OAuth no necesita un correo `signup`; `/auth/v1/resend` puede responder 200 sin que se envíe una confirmación. El texto de éxito debe indicar que se aceptó la solicitud, no afirmar que se entregó el mensaje. Revisar proveedor y estado de confirmación antes de diagnosticar SMTP.
- En el panel Supabase, verificar proveedor, estado `Confirmed`, y el evento de Auth: `signup` repetido + `resend` 200 no demuestran entrega SMTP. No pedir más reenvíos para una cuenta confirmada por OAuth; indicar el método de inicio de sesión ya vinculado.
- La corrección de registro y el texto honesto de reenvío se publicaron por EAS Update para Android en `closed-beta`, runtime `1.3.64` (grupo `2d61ded1-358a-4f7d-8c45-a99565dd0454`). Para recibirla, el tester debe cerrar por completo y volver a abrir la app con internet; nunca subir este OTA como si fuera un AAB.

## Ficha de Google Play y capturas — 28 de noviembre de 2026

- La descripción pública debe expresar directamente que Clean4Jesus bloquea pornografía y contenido para adultos, con límites honestos sobre cobertura, permisos y compatibilidad; no afirmar protección total.
- Para recursos de la ficha, usar el ícono oficial y capturas actuales de la app. No reutilizar capturas de versiones antiguas ni pantallas simuladas como si fueran capturas reales.
- No publicar en la ficha capturas que revelen testimonios, nombres u otra información personal de usuarios sin permiso explícito para su divulgación pública. Preferir pantallas funcionales sin contenido identificable.
- Play Console puede exigir capturas en relación 9:16; cuando una captura real de teléfono tenga una proporción más alta, agregar márgenes neutros laterales para ajustarla sin recortar ni alterar la interfaz. Verificar la proporción y revisar visualmente antes de subir.
- Dejar la ficha en borrador hasta que los recursos obligatorios estén completos y revisados; guardar el borrador no equivale a enviar la ficha o publicar la app.

## Declaración de Accesibilidad para Google Play — 28 de noviembre de 2026

- Antes de abrir los Ajustes de Accesibilidad en Android, mostrar divulgación destacada y exigir una aceptación afirmativa sin preseleccionar. Guardar una versión de consentimiento local para poder invalidarla si cambia el uso del servicio.
- Toda entrada que abre los Ajustes de Accesibilidad debe pasar por la misma pantalla de divulgación; no basta con cubrir solo el onboarding inicial.
- Describir con precisión el análisis local del texto visible: el texto y el historial no se guardan ni se envían. Si se usa acompañamiento, explicar la señal técnica genérica asociada al dispositivo y el posible aviso genérico a la persona de confianza.
- Un OTA solo entrega JavaScript/recursos a una build con runtime compatible; no modifica manifiesto, permisos nativos ni declaraciones de Google Play. La divulgación preparada para 1.3.64 (77) no corrige el borrador 1.3.63 (76) ni lo actualiza: subir/seleccionar la build 77 para que los testers puedan recibir el runtime 1.3.64.
- Publicar OTA desde una copia limpia de la fuente usada para la build destino, incorporando solo los cambios previstos. No enviar el árbol de trabajo completo cuando contenga cambios pendientes ajenos.
- Publicación realizada para Android en el canal `closed-beta`, runtime `1.3.64`, grupo `69ddf30b-f568-4a36-a58c-f0d54b2a936c` (update `01a223e6-dc66-7b62-9acc-6b832dc86c0e`). La exportación JavaScript terminó correctamente y EAS confirmó `Published!`; esto no acredita recepción en el dispositivo ni reemplaza la declaración del servicio en Play Console.

## Nequi en Android y AAB de beta cerrada — 5 de diciembre de 2026

- Normalizar el package ID antes de clasificar apps financieras. `com.nequi.MobileApp` (normalizado a `com.nequi.mobileapp`) debe omitir el handoff bancario que apaga Accesibilidad, igual que Nu; ambas apps permanecen fuera del análisis de contenido.
- El código 79 (1.4.0) era la versión Android reportada como vigente para la beta cerrada. Para esta actualización se dejó `versionCode 80` sincronizado en `app.json` y `android/app/build.gradle`; se conservó el nombre Android 1.4.0 y no se cambió el build iOS.
- En el checkout de ruta larga, Ninja falló con `manifest 'build.ninja' still dirty after 100 tries`. Una copia completa nueva y sin cachés nativas en `C:\c4j80` compiló con `:app:bundleRelease` exitosamente; no borrar ni reutilizar staging previos para evitar mezclar árboles.
- AAB generado y firmado: `C:\Users\millo\Desktop\Clean4Jesus\artifacts\play\Clean4Jesus-1.4.0-80-release.aab`; SHA-256 `1349E59370856ED8846D75451793FEC285C53F14727B995F321BD5715F092747`; SHA1 del certificado `61:CC:BC:5F:AB:79:15:8F:B2:78:EF:95:C7:18:D8:D7:A8:BA:A0:1A`, coincidente con el certificado de carga de Play.
- Generar el AAB no lo carga a Play Console ni lo publica en la prueba cerrada. Verificar el archivo final y cargarlo manualmente en la pista cerrada; no presentarlo como ya distribuido ni como probado físicamente en Nequi.

## Sincronización entre equipos y archivos locales — 10 de diciembre de 2026

- Antes de sincronizar desde un equipo nuevo, consultar la cabeza real de la rama remota; las referencias `origin/*` locales pueden estar obsoletas. Si el checkout tiene cambios sin commit y una base atrasada, conservarlos en una rama de respaldo separada y basada en la última cabeza de GitHub; no sobrescribir una rama remota a la fuerza.
- Mantener fuera del repositorio `.codex-attachments/`, los fotogramas `.codex-video-*.png` y todos los resultados `**/build/`; son datos de sesión o cachés de compilación, no fuente compartible. Los binarios de tienda y las claves de firma se conservan en su almacenamiento de artefactos/credenciales, no como cambios de código.
- Android `versionCode` e iOS `buildNumber` son contadores independientes. Al sincronizar código compartido, verificar cada valor por plataforma y no inferir que un commit o build local haya sido enviado a una tienda.

## Preparación iOS para App Store — 12 de diciembre de 2026

- Una build “disponible” en TestFlight no significa que la versión pública de App Store esté enviada, aprobada o publicada. Verificar por separado TestFlight, borrador público, envío a revisión, aprobación y liberación manual.
- Antes de marcar iOS listo para producción, verificar en App Store Connect los recursos obligatorios reales, la cuenta demo y contacto de revisión, la privacidad declarada, export compliance y las plataformas/territorios habilitados. No completar declaraciones legales o regionales por inferencia.
- Confirmar disponibilidad territorial en el selector de países antes de asumir el alcance de avisos de cumplimiento. En la auditoría del 12 de diciembre de 2026 estaban seleccionados los 175 territorios, incluida China continental; también estaban activadas las opciones para Mac con Apple silicon y Apple Vision Pro.
- La build iOS candidata 1.4.1 (41) pasa sus verificaciones estáticas, pero eso no sustituye QA en dispositivo, capturas actuales ni el envío/revisión de App Store. Mantener la publicación manual hasta que el titular decida liberarla después de aprobación.
- App Privacy debe reflejar datos que se envían/retienen para funcionalidad, aunque no se usen para analytics o publicidad. Auditar el UUID persistente de instalación y los tokens push general y vinculados a acompañamiento; confirmar clasificación Device ID, propósito y vínculo antes de guardar la declaración. No declarar funciones de medición que no están instrumentadas en la build.
- La prueba estática de configuración no acredita que la eliminación y retención de datos funcionen en backend. Revisar las FKs y triggers junto al job real; una rutina de borrado no satisface la retención si un trigger de inmutabilidad también bloquea el `DELETE` autorizado.
- Revisión Core Dev de diciembre de 2026: referencias de moderación entre reportes, acciones y casos no todas tienen FKs; los snapshots y notas pueden conservar identificadores aun después de anular columnas de usuario. Mantener casos abiertos y resolver con Privacidad/Legal el inicio de los 24 meses, acciones ligadas a casos, excepciones de investigación y datos que deben desidentificarse antes de cambiar el purge. No tratar un GUC de sesión como privilegio seguro. La FK `false_positive_review_actions.actor_user_id ON DELETE RESTRICT` puede bloquear el borrado de moderadores; cualquier arreglo debe conservar el registro y pasar pruebas de borrado de cuenta, RLS, inmutabilidad y purge.
- Alcance público iOS decidido por el titular y guardado en App Store Connect: 174 países/regiones, China continental excluida y sin adhesión automática a futuras regiones; iPhone/iPad únicamente, con compatibilidad Mac Apple silicon y Vision Pro desactivada. Verificar la persistencia en el panel antes de enviar cada versión.
- Comparar siempre la política legal desplegada en su URL con la versión del checkout. Un archivo más reciente en GitHub no significa que el sitio público lo haya publicado; la App Store debe enlazar a la política realmente vigente y sus plazos deben coincidir con la purga efectiva.
- En la revalidación del 13 de diciembre, GitHub Actions confirmó los pasos de build firmado y carga a TestFlight para la IPA 1.4.1 (41), pero el grupo externo todavía mostraba solo 1.4.1 (40). Diferenciar “IPA cargada en App Store Connect” de “build procesada, aprobada y asignada al grupo externo”; usar el estado visible del grupo antes de decir que los testers ya la tienen.
- El workflow sube automáticamente la IPA a TestFlight; no confundir ese paso con “Añadir a revisión” para distribución pública. La página de la versión puede tener el build 41 asociado y seguir “En preparación para el envío”.
- Una discrepancia runtime como `InvalidArgsNumberException` requiere verificar la build instalada y reproducir el flujo. No reducir argumentos de PIN ni relajar la regla de aumentar límites sin determinar la causa, porque podría cambiar la autorización funcional.
- No reutilizar como capturas de App Store recursos web/landing de versiones antiguas ni contenido comunitario de muestra; verificar la versión que muestran y capturar la build candidata real en iPhone.
- Si App Store Connect no carga una vista con datos completos, no asumir que la declaración está contestada ni cambiarla por inferencia. Para datos de acceso, la cuenta demo y su contraseña se introducen directamente en la sección de revisión; no solicitar que se envíen por chat.

- Para capturas públicas de App Store, comprobar las dimensiones aceptadas en el grupo de dispositivo seleccionado en App Store Connect: no asumir que una captura válida para un iPhone antiguo será aceptada en el grupo actual. Mantener originales del titular y generar copias redimensionadas a las dimensiones exactas cuando haga falta, sin retocar la interfaz ni simular funciones.
- Revisar cada captura antes de subirla: excluir nombres visibles, contenido personal o sensible, controles nativos de permisos de Apple y referencias a TestFlight; priorizar pantallas propias de la app que expliquen funciones reales. Las capturas de iPhone no sustituyen una comprobación de recursos de iPad cuando la app es universal.
- Al cambiar la versión candidata, reiniciar como pendientes los gates que dependen de ese binario, incluso si el build anterior ya fue procesado. Solo marcar `productionBuildProcessed` cuando el `buildNumber` actual esté procesado en App Store Connect.


- La revalidación del 13 de diciembre confirmó China continental en «No disponible» (174 regiones disponibles) y Mac/Vision Pro desactivados, aunque los avisos chinos aún aparecían en la ficha pública.
- En esa misma fecha, build 41 aparecía «En pruebas» en el grupo interno `Team (Expo)`; el grupo externo conservaba solo build 40 «Pendiente de revisión». Verificar cada grupo antes de indicar disponibilidad a testers.

## Reconciliación de lanzamiento iOS y DSA — 13 de diciembre de 2026

- La prioridad pública vigente del titular vuelve a ser **iPhone** y **iOS 1.4.1 (41)**. Mantener esa versión de App Store Connect separada de la candidata iOS 1.4.2 (42) que sí terminó su propio workflow y se cargó a TestFlight; no describir 42 como el build público elegido. Android continúa en 1.4.0 (80).
- Revisión de fuentes en el commit `56e3a58`: el editor nativo de límites permite bloquear y 15–240 minutos en saltos de 15; no ofrece 5 minutos. Una captura muestra solo bloquear/15/30 pero no identifica la build instalada. Antes de producción, no asumir que 41 cubre la opción de 5 minutos ni que la captura es la interfaz definitiva; validar build, configuración y comportamiento en el iPhone.
- Las capturas `IMG_0088` y `IMG_0090` incluyen el breadcrumb de TestFlight. No subirlas a App Store Connect como capturas de producto; obtener reemplazos limpios para mantener el límite de diez sin contenido de launcher/beta. Verificar también temas emocionales del contenido antes de incluirlo en material promocional.
- Para DSA, no inferir el estado de comerciante por el nombre de la app o por ser una cuenta individual. Confirmar si la app se ofrece en conexión con una actividad comercial/profesional. La casilla «no comerciante o sin intención de distribución en la UE» permite declarar no comerciante mientras se distribuye en la UE; la segunda condición no obliga a retirar la UE si la primera es verdadera. Si se declara comerciante, la dirección, teléfono y correo de contacto se mostrarán en la ficha de la UE.
- Que la app esté en TestFlight, la versión tenga un build asociado o el botón «Añadir a revisión» esté visible no significa que la ficha esté lista ni que se haya publicado. Los campos de demo/contacto, declaraciones legales, capturas válidas, revisión de datos y QA del build público son gates independientes.

## Publicación remota de devocionales — 12 de diciembre de 2026

- El plan aprobado «Caminar en libertad con Jesús», de Josue Daniel López, quedó publicado en Supabase el 12 de diciembre (hora de Bogotá), con siete días en español y el ID `caminar-en-libertad-jesus`. La verificación directa confirmó `status = published`, `published_at` y siete traducciones de día; el contenido se entrega por el catálogo remoto sin actualizar la app.
- La función RPC de detalle no se pudo invocar desde la conexión SQL de administración de solo lectura por falta de permiso `EXECUTE`; los datos de origen y el estado publicado sí se verificaron. Confirmar visualmente en la app con una sesión cliente y refrescar/reabrir el catálogo.
- El paquete editorial conserva la portada generada, pero el modelo de catálogo que consume la app no tiene campo de portada ni de autor separado. El autor está visible al final de la descripción; no afirmar que la portada aparece dentro de la app hasta añadir y desplegar soporte de imagen.
- Mantener el archivo de migración junto al cambio de base para trazabilidad y réplica de entornos: `supabase/migrations/20261212190000_publish_caminar_en_libertad_josue_v1.sql`.


- Corrección del contenido de «DEVOCIONAL 7 DÍAS – Clean4Jesus»: el titular observó que la edición anterior reescribió demasiado la voz del autor. El 13 de diciembre se reemplazó por el manuscrito original completo, conservando la introducción, los siete bloques diarios (incluidas sus notas de desarrollo) y la sección final; Supabase confirma `status = published`, `content_version = 3` y siete días en español. Si se edita de nuevo, usar `outputs/content-review/caminar-en-libertad-josue-daniel-lopez/publication-payload-original.json` como fuente, no el borrador editorial reescrito.
- El lector actual requiere pregunta, oración y paso concreto no vacíos. El manuscrito fuente no aporta una oración guiada diaria completa; para que los clientes actuales acepten el detalle remoto se conservan esos campos estructurados de la edición previa además del texto íntegro del autor en la reflexión. No atribuir esos campos auxiliares al autor; hacerlos opcionales en una versión futura si se necesita publicación literal sin agregados.
- La migración de restauración vigente y trazable es `supabase/migrations/20261213053000_restore_original_caminar_en_libertad_v3.sql`.
# Auditoría App Store Compliance — 13 de diciembre de 2026

- El escáner `mjmirza/app-store-compliance` v2.5.7 sirve como triaje, no como decisión de aprobación. Detectó una cobertura iOS nativa nula porque este checkout no tiene `ios/`; no presentar ese resultado como auditoría nativa de Apple. La generación aislada de iOS desde Windows no produjo fuentes en esta ejecución. Usar el preflight propio y una compilación firmada más revisión en iPhone para cerrar los gates Apple.
- Android incluye `Clean4JesusAccessibilityService` con lectura del árbol de ventanas y escaneo de texto, además de `Clean4JesusVpnService`. Para Play, declarar AccessibilityService y VpnService, mantener disclosure/consentimiento afirmativo separado y grabar los videos requeridos. La ficha debe documentar el uso VPN y el formulario VPN debe corresponder al propósito real. Confirmado en la política oficial de Play el 13-dic-2026.
- Google Play requiere cuenta de desarrollador de organización para apps aprobadas que usan `VpnService`; requiere D-U-N-S y datos del perfil de pagos que coincidan. Verificar en Play Console la aprobación VPN y el tipo/estado de cuenta antes del siguiente release Android.
- Clasificar los hallazgos automatizados manualmente: `SYSTEM_ALERT_WINDOW` tiene `tools:node="remove"`; buscarlo solo en el manifest fuente no demuestra que esté en el manifest combinado. El hallazgo de credenciales en un workflow CI y el marcador `you@example.com` como placeholder requieren validar si forman parte del artefacto/UI distribuidos. No invertir arreglos sobre falsos positivos sin inspeccionar el APK/AAB y el contexto.
- La regla R8 examinada se refiere a requisitos de optimización que entran en vigor en febrero de 2027; registrarla como trabajo futuro y comprobar alcance del requisito antes de tratarla como bloqueo actual.
- Preflights en esta auditoría: Android 1.4.0 (80) aprobó configuración; iOS 1.4.2 (42) aprobó 14 verificaciones estáticas pero conserva ocho gates externos. No confundir ese candidato local con iOS 1.4.1 (41) aprobado previamente por el titular. La suite unitaria reportó 201 aprobados, 1 test fallido por expectativa obsoleta de opciones de límites y una suite no cargó porque Vitest/Rolldown no analiza Flow en `react-native/index.js`.


## Estructura editorial de planes devocionales — 13 de diciembre de 2026

- Al convertir manuscritos en lecturas de app, conservar el título global solo si está claramente identificado por el autor; no sustituirlo por un nombre de campaña ni deducirlo de un título de día. En caso de ambigüedad, dejarlo señalado para revisión.
- Distinguir la reflexión final del autor de sus notas de planificación («enfoque», «idea», propuestas de pasajes). Presentar esas piezas como secciones visuales solo cuando el manuscrito las respalde; no reescribir su voz para llenar campos.
- El lector actual permite segmentar una reflexión en párrafos, pero no tiene un esquema general de secciones ni una portada remota. Las maquetas HTML de contenido sirven para revisar la experiencia; no implican que imagen o nuevo diseño ya estén publicados en el cliente.
- Para la prueba de Josué Daniel López, usar referencias bíblicas en la interfaz y no copiar los textos extensos NTV del manuscrito hasta confirmar permisos.

## Perfiles públicos de autores y seguimiento — 13 de diciembre de 2026

- El perfil social de cada usuario conserva visibilidad privada. Las páginas públicas de autores deben leer solo la proyección `devotional_authors` y RPCs de catálogo; nunca abrir RLS de `profiles` para publicar perfiles completos.
- El total de devocionales de un autor se calcula desde planes publicados vinculados a `author_profile_id`; no se guarda como contador editable. Los seguidores se almacenan en una relación privada y las cifras se exponen mediante la RPC de perfil.
- Seguir requiere una sesión autenticada y aceptación vigente de las reglas comunitarias. No revelar IDs estables de cuenta ni listar quién sigue a quién.
- La primera asociación confirmada es el perfil existente `Josué Daniel López` con el plan `caminar-en-libertad-jesus`. Confirmar nuevas asociaciones con el autor antes de publicarlas.
- Las migraciones `20261213170000_devotional_author_profiles_and_follows` y `20261213173000_author_follow_requires_community_consent` constan aplicadas en producción el 13-dic-2026. La página y navegación están en este checkout, pero no en una build distribuida: publicar una nueva versión de la app para que los usuarios puedan abrir perfiles y seguir autores.

## Desconexiones de VPN Android — 14 de diciembre de 2026

- El reporte del titular y el de un beta tester coinciden. En `Clean4JesusVpnService`, los errores DNS sostenidos y los errores de lectura del descriptor antes marcaban `desired_enabled=false` y llamaban `stopSelf()`, convirtiendo un fallo transitorio en una desconexión persistente. La corrección local conserva la preferencia, mantiene activo el túnel ante fallos del upstream DNS y reintenta reconstruir el túnel con espera creciente cuando se cierra el descriptor. Falta validar el comportamiento en dispositivos físicos, especialmente Honor X7b y cambios entre Wi-Fi/datos.
- Android ofrece VPN siempre activa y puede reiniciar el servicio; «Bloquear conexiones sin VPN» bloquearía el tráfico que el túnel no enruta. La VPN actual solo enruta el DNS local (`10.10.10.1/32`), no todo el tráfico IP; no recomendar activar lockdown hasta implementar y validar un túnel de tráfico completo.
- No usar Accesibilidad para bloquear Ajustes e impedir que la persona desactive la VPN en el modo de autorresponsabilidad personal. La política de Google Play restringe impedir que usuarios desactiven apps/servicios salvo controles parentales autorizados por madre/padre/tutor o administración empresarial. Preferir un aviso transparente y una elección manual; valorar VPN siempre activa sin lockdown, explicando su alcance.
- Decisión de UX del titular: no exponer en el Refugio activo nombres ni porcentaje de componentes internos. La notificación persistente de Android es obligatoria durante `VpnService`; mantenerla, pero usar texto genérico de protección y no mencionar DNS/VPN. No bloquear ni interceptar la desinstalación o la revocación de Accesibilidad en autorresponsabilidad personal; la API de Accesibilidad no puede usarse para impedir que el usuario desactive o desinstale servicios fuera de los supuestos de control parental/administración empresarial autorizados.

## Refugio, notificación Android y campañas remotas — 20 de diciembre de 2026

- La ruta inicial de la app ya no debe ser una portada de Refugio que enumere componentes. La navegación principal prioriza Planes, Comunidad y Ajustes; la salud de protección se comunica solo con un aviso genérico cuando no se confirma la recuperación. No retirar las explicaciones de consentimiento requeridas en el flujo de configuración/permisos.
- Una notificación de `VpnService` no se puede ocultar mientras el servicio está en primer plano. Mantenerla de baja importancia y silenciosa, mostrando solo el nombre `Clean4Jesus`; comunicar interrupciones mediante una alerta separada y mostrar el estado real dentro de la app.
- `START_STICKY` puede volver a iniciar el servicio con `intent == null`. Ese caso debe respetar `desired_enabled`; no reescribir la preferencia del usuario al arrancar. La notificación de activa se actualiza después de que `VpnService.Builder.establish()` entregue un descriptor.
- Las notificaciones remotas no requieren una actualización por campaña: los tokens solo se registran tras consentimiento; el despacho vive en una Edge Function protegida para `service_role`, con localización por idioma y rutas permitidas. No publicar claves de servicio en código cliente. Aceptación por Expo no equivale a entrega confirmada por APNs/FCM.
- No marcar estable la protección hasta validar reposo y recuperación con dispositivo real. `adb devices` no mostró dispositivos conectados en esta sesión; Honor X7b/Pixel y dominio benigno quedan como comprobaciones físicas pendientes.
- Estado de push: la migración base de suscripciones no estaba aplicada en Supabase, por lo que el conteo remoto al terminar fue 0. Se aplicó junto con el RPC de despacho y se desplegó `general-push-send` con `verify_jwt=true`; una llamada anónima fue rechazada con 401 y una llamada administrativa de payload inválido llegó al validador sin enviar. No se disparó campaña. Ver `docs/REMOTE-PUSH-OPERATIONS.md`.
- En Android Release de Windows, si React Native Worklets no tiene generado Prefab, construir primero `:react-native-worklets:assembleRelease` restaura los headers de CMake. En este checkout eso no basta: Reanimated y Expo Modules Core siguen fallando con `ninja: error: manifest 'build.ninja' still dirty after 100 tries`, incluso con Gradle serial y caché limpia. `:app:compileReleaseKotlin` sí pasó. No declarar producido el APK/AAB mientras falle `assembleRelease`/`bundleRelease`; usar un entorno EAS solo con autorización explícita para transferir el código.
- Para salir del bucle de Ninja, copiar la fuente actual a una ruta local corta y limpia (`C:\c4j81`), excluyendo `.git`, salidas antiguas y todos los `.cxx`/`android/build` generados; no reutilizar el staging `C:\c4j80`. El AAB Android 1.4.1 (81) compiló y firmó allí con `:app:bundleRelease`. SHA-256 `D4BBEEE4014C45593F491D55FDEE579BA03E73299F7FBE02ABDB3EAB0415A6A0`; SHA-1 de firma `61:CC:BC:5F:AB:79:15:8F:B2:78:EF:95:C7:18:D8:D7:A8:BA:A0:1A`, coincide con la carga de Play. Copia guardada en `C:\Users\millo\Desktop\Clean4Jesus\artifacts\play\Clean4Jesus-1.4.1-81-release.aab`.
- Verificación Android: `npx tsc --noEmit` y `:app:compileReleaseKotlin` pasaron. El bundle Android se generó, pero `:app:assembleRelease` falló en CMake/Ninja (`build.ninja still dirty after 100 tries`) dentro de `expo-modules-core` y `react-native-reanimated`; no presentar el APK como compilado.

## Código Android duplicado en Play — 20 de diciembre de 2026

- Google Play rechazó el AAB 1.4.1 con `versionCode 81` porque ese código ya estaba registrado, aunque el bundle local compilaba y su certificado coincidía. Consultar el código de versión usado por Play antes de crear cada release; incrementar a un código no utilizado y regenerar el AAB firmado. No intentar resolverlo editando solo el nombre de versión en Play Console.
- Android 1.4.1 (82) se reconstruyó y verificó con la misma firma de carga previamente aceptada. El 20-dic-2026 se envió a revisión de Google Play como lanzamiento completo, con disponibilidad configurada en 178 países/regiones más «Resto del mundo». Play mostró una advertencia no bloqueante: no se adjuntó archivo de desofuscación; el bundle incluye símbolos de depuración nativos. El envío está en revisión, no publicado; confirmar el estado antes de comunicar disponibilidad pública.

## Build iOS bloqueada sin asignación de runner — 22 de diciembre de 2026

- Dos ejecuciones del workflow de IPA quedaron en cola con `runner_id=0` y sin pasos; una terminó cancelada tras esperar, así que no fue un error de compilación. Si `macos-26` no recibe runner, probar la etiqueta oficial `macos-26-intel` y confirmar en los metadatos del job que se asignó una máquina antes de diagnosticar fallos de Xcode/EAS. El input `submit_to_testflight` debe permanecer desactivado al generar un IPA para revisión local; la creación del artefacto no autoriza su envío.

## Diagnóstico de publicación en Comunidad — 23 de diciembre de 2026

- En el reporte de “no deja publicar”, el build iOS 43 sí consultaba el feed, pero no había ninguna petición de inserción en `community_posts` en los registros de las últimas 24 horas. No relajar RLS ni cuotas por ese síntoma: explicar el mínimo de 10 caracteres del mensaje y el error específico de sesión/red. El título se deriva automáticamente del testimonio cuando se deja vacío. Confirmar con una publicación de prueba autorizada que la inserción llega al backend y aparece en el feed; un cambio local no modifica la versión ya instalada.


## Ajustes de Comunidad, sesión y notificaciones — 27 de diciembre de 2026

- En el modal de publicación de Comunidad, mantener el encabezado con una acción visible «Listo» cuando el teclado esté abierto; el formulario y el CTA deben vivir en un `ScrollView` con `keyboardShouldPersistTaps="handled"` para poder ocultar el teclado y publicar en pantallas pequeñas. El gesto de arrastre también puede descartarlo.
- El acceso «Ver diagnóstico de iOS» era una herramienta de QA y no debe aparecer en la pantalla de protección para usuarios. Conservar el diagnóstico interno solo si sigue siendo útil para desarrollo; no enlazarlo desde el flujo normal de la app.
- Ajustes debe volver a Perfil aunque se abra sin historial de navegación; usar un fallback explícito a `/(tabs)/perfil`.
- Cerrar sesión local no debe quedar bloqueado por la limpieza best-effort de un dispositivo de acompañamiento. Intentar esa limpieza sin esperar su respuesta antes de invalidar la sesión local.
- El interruptor de push registra permiso y token, pero no envía un ping de prueba. Entrega real necesita un token consentido en la tabla, credenciales APNs/FCM activas y aceptación del proveedor. Un toggle encendido no demuestra que llegó una campaña; verificar el ticket y la recepción en dispositivo físico.

## Verificación de Sign in with Apple — 27 de diciembre de 2026

- El titular compartió una captura de la configuración del proveedor Apple en Supabase de producción: habilitado, Client ID `com.clean4jesus.app`, «Allow users without an email» apagado. Coincide con el bundle iOS y con la capacidad configurada en `app.json`.
- El flujo móvil es nativo (`expo-apple-authentication` + `signInWithIdToken` con nonce). El campo Supabase «Secret Key (for OAuth)» es para el flujo OAuth iniciado por Supabase; que esté vacío no impide la ruta nativa con ID token. Mantenerlo vacío si no se usa el OAuth web.
- `supabase/config.toml` representa configuración local y puede dejar `auth.external.apple.enabled = false`; no usar ese valor para inferir el estado de producción. La captura del dashboard es evidencia de la activación de producción. Antes de distribución, aún probar el flujo real en iPhone con el build candidato.

## Candidata TestFlight iOS — 1.4.3 (46)

- Por instrucción del titular, usar iOS `1.4.3 (46)` y runtime `ios-1.4.3-46`, no reutilizar la versión `1.4.1`. Se conserva `buildNumber` creciente 46.
- Incluir en esta candidata los arreglos de publicación en Comunidad, cierre de sesión, regreso de Ajustes a Perfil, ocultar el enlace de diagnóstico iOS y retirar el texto explicativo de notificaciones, junto con la función nativa de Sign in with Apple ya habilitada en Supabase producción.
- La carga solicitada es a TestFlight, con `submit_to_testflight=true`; no equivale a enviar el release a revisión pública ni a publicarlo en App Store. Mantener los gates de QA manual pendientes hasta probar el binario en iPhone.

## Selector de límites iOS y estabilización de workflow — 27 de diciembre de 2026

- En el onboarding iOS, elegir apps no debe asignar silenciosamente 30 minutos. Exigir una selección explícita por app: bloquear o elegir un límite entre 15 y 180 minutos en intervalos de 15 minutos. Las modificaciones posteriores dentro de Clean4Jesus deben pedir el PIN de confianza; iOS no permite que la app impida la revocación de Screen Time desde Ajustes en un escenario de autorresponsabilidad personal.
- El registro de push depende de la Edge Function `general-push-subscription`; separar errores de permiso, configuración de proyecto, obtención del token y escritura remota. Un estado de suscripción habilitado no prueba entrega real: completar QA de extremo a extremo con un iPhone de TestFlight y un token consentido.
- El job iOS #47 quedó más de 27 minutos en `actions/setup-node@v4`, después de descargar completamente un caché npm de ~296 MB e iniciar su extracción. La API conectada rechazó la cancelación por permisos insuficientes; la solicitud desde la UI finalmente dejó el run en estado `cancelled` a las 16:22 Bogotá. Se quitó `cache: npm` del workflow para el siguiente intento y se disparó #48 desde la rama `codex/ios-production-readiness-41` con `submit_to_testflight=true`.
- Evidencia de #48 al iniciar: commit `aef14f195e244ed0b7b59d58dadb640e90d39c94`, versión de la app 1.4.4 (48); job en curso. La creación del run no demuestra compilación ni subida. Verificar etapas, artefacto IPA, resultado de `eas submit` y que App Store Connect muestre el build antes de informar disponibilidad.

## Auditoría de EAS Update y AAB Android 82 — 27 de diciembre de 2026

- Se descargó desde el explorador de paquetes de Play Console el AAB `82.aab` (86,682,881 bytes) y un APK universal derivado por Google Play para inspeccionar el manifest con `aapt2`. La versión es Android `versionCode 82`, `versionName 1.4.1`, package `com.clean4jesus.app`, target SDK 36, runtime Expo `1.3.64`, Updates URL `https://u.expo.dev/11080973-79ad-4aa0-8a81-2a8148d732c4`, header `expo-channel-name=closed-beta`, `checkOnLaunch=ALWAYS` y espera de arranque de 15,000 ms. No inferir estos valores desde un artefacto local versionCode 80.
- Play Console asocia la build `1.4.1 (82)` al envío #4 de la pista Producción; los detalles de versión visibles dicen **En revisión**, con 0.00% de base de instalaciones. El explorador de AAB indica que el artefacto está activo en la versión. No se modificó ni reemplazó ese envío, y no se publicó ninguna OTA.
- La configuración EAS resuelta para `android-beta` y `android-production` se inspeccionó con Expo CLI: ambos actualmente resuelven app version `1.4.3`, runtime `1.3.64` y `versionCode 82`; sus headers salen respectivamente como `android-beta` y `android-production`. Por tanto, antes de generar otro AAB hay que incrementar Android `versionCode` a 83 o superior. El perfil legado `production` sigue apuntando a `closed-beta`; no usarlo para builds Android nuevas. La publicación OTA no forma parte de estos perfiles de build.
- Se añadió un perfil futuro `ios-beta` que fija el canal `ios-beta`; `ios-production` conserva su canal propio. Para Android, usar solo `android-beta` durante staging y `android-production` para binarios de producción. El channel header queda embebido en el binario; el AAB 82 no se puede mover a otro canal mediante OTA.
- Los perfiles beta y producción comparten el runtime nativo actual por plataforma (`1.3.64` en Android). Eso permite probar el mismo update JS/assets en staging y producción, siempre que el runtime y la plataforma coincidan. Cambios a VPN, accesibilidad, Screen Time, permisos, servicios, módulos o dependencias nativas requieren nuevos binarios y un runtime actualizado; nunca enviar JS que dependa de una API nativa ausente.
- Flujo siguiente: (1) aumentar Android versionCode a 83+; (2) generar los binarios beta de Android/iOS con sus perfiles explícitos; (3) verificar los canales/runtime extraídos de cada binario; (4) publicar un cambio JS inocuo solo a `android-beta`/`ios-beta`; (5) confirmar en dispositivo la descarga sin reinstalar, reinicio, Refugio y notificaciones; (6) revisar crash/error/adopción; (7) promover el mismo update probado al canal de producción con rollout gradual y detener/rollback ante regresiones. No publicar ningún OTA de producción sin autorización expresa.
- Devocionales y configuración editorial seguirán sirviéndose desde Supabase cuando el contrato remoto lo permita; OTA se reserva para JS, estilos y recursos compatibles con el runtime. La política de tiendas sigue aplicando al contenido de actualizaciones; un cambio OTA no evita las reglas de revisión ni convierte cambios nativos en cambios remotos.
- `adb devices -l` no encontró teléfonos conectados; no se pudo verificar descarga OTA ni Refugio en un dispositivo Android. La skill `../.agents/skills/clean4jesus-executive-team/SKILL.md`, requerida por AGENTS.md para decisiones de arquitectura/release, no está disponible en la ruta indicada; registrar esa limitación y no atribuirle recomendaciones. La instrucción también exigió consultar Expo SDK 56; se leyó su página versionada de `expo-updates`, pero este proyecto instala Expo SDK 57. Consultar documentación versionada de SDK 57 antes de escribir código o ejecutar futuras builds.
