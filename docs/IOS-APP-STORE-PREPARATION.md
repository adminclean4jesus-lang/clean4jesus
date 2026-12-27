# Preparación de App Store y TestFlight

## Candidata iOS 1.4.4 (47) — 27 de diciembre de 2026

- La build candidata es 1.4.4 (47), runtime `ios-1.4.4-47`, posterior a 1.4.3 (46). Incluye elección obligatoria de límite por app al terminar el primer selector de Screen Time; opciones cada 15 minutos, desde 15 minutos hasta 3 horas, más la opción de bloquear.
- La barrera con PIN cubre cambios iniciados dentro de Clean4Jesus. iOS no permite interceptar Ajustes para exigir ese PIN al revocar Screen Time o desinstalar; al volver al primer plano se detecta el permiso revocado y se ofrece recuperación.
- Producción carecía de la Edge Function `general-push-subscription` requerida por el cliente. Se desplegó en Supabase y el gateway mantiene `verify_jwt=true`; una llamada de prueba sin datos reales respondió `400 invalid_subscription`, confirmando que el endpoint está alcanzable y ejecutando validación.
- Sigue pendiente una prueba de registro real y entrega APNs/Expo desde un iPhone con consentimiento. No se usaron tokens push de usuarios para el smoke test.
- No enviar a revisión pública. La carga de esta candidata a TestFlight fue solicitada por el titular y se hará mediante el workflow de GitHub con `submit_to_testflight=true`; verificar procesamiento y grupo TestFlight antes de anunciar disponibilidad.

## Guideline 4.8 — acceso con Apple para siguiente build

- Apple rechazó 1.4.1 (43) porque la pantalla de acceso ofrecía Google sin una alternativa equivalente de inicio de sesión privado. Se añadió el botón nativo de Apple en el flujo iOS; usa `expo-apple-authentication` y `supabase.auth.signInWithIdToken` con nonce SHA-256.
- El botón pide nombre/correo solo en el flujo del sistema; el perfil guarda el nombre únicamente si Apple lo entrega. Supabase recibe el identity token; no se exponen tokens a logs.
- Proveedor Apple verificado en Supabase producción el 27-dic-2026: habilitado con Client ID `com.clean4jesus.app`, coincidente con el bundle. La build 45 ya está en TestFlight; la nueva candidata es 1.4.3 (46), runtime `ios-1.4.3-46`. La build debe probarse en iPhone para alta inicial, correo privado, cancelación, reingreso y sesión persistente.
- Notas sugeridas para App Review (English): “On the sign-in screen, select ‘Continue with Apple’ next to Google. Complete the native Apple authorization sheet. The app exchanges the Apple identity token with Supabase. To test email privacy, choose Hide My Email. The full name is requested only during the first authorization and may be unavailable on later sign-ins.”
- El workflow macOS separa la creación del artefacto de su carga mediante el input `submit_to_testflight`; para esta solicitud debe ejecutarse con `true`. Eso carga el IPA a TestFlight, pero no lo envía a revisión pública.

Verificación posterior: el 27-dic-2026 el titular compartió una captura de Supabase de producción con Apple habilitado y Client ID `com.clean4jesus.app`, coincidente con el bundle. La clave vacía está etiquetada «for OAuth»; el login nativo implementado usa `signInWithIdToken` y no depende de esa clave. Falta probar el acceso en un dispositivo con el build candidato.

## Acceso Family Controls Distribution concedido — 14 de diciembre de 2026

El titular confirmó la concesión de Apple (Request ID `XMD2L4KT4W`). La revisión directa de Apple Developer mostró `Family Controls (Distribution)` activado para los cinco App IDs efectivos del candidato: app principal, `com.clean4jesus.app.device-activity-monitor`, `com.clean4jesus.app.DeviceActivityReport`, `com.clean4jesus.app.shield-action` y `com.clean4jesus.app.shield-config`. El gate correspondiente en `config/ios-release-readiness.json` queda verificado.

Esto no cambia el binario rechazado 1.4.1 (41) ni la candidata 1.4.2 (42), construida antes de verificar el permiso. Para el siguiente build se deben renovar los provisioning profiles de distribución usados por cada target, compilar una IPA nueva y comprobar que la firma contenga Family Controls donde corresponda. La compilación de GitHub Actions también la carga automáticamente a TestFlight; aún no se ha iniciado una nueva compilación ni un envío a App Review.

El titular autorizó seguir con una nueva build de la versión pública escogida. Candidata configurada: **iOS 1.4.1 (43)**, runtime `ios-1.4.1-43`, iPhone solamente. Android continúa en 1.4.0 (80). El workflow de GitHub Actions compila y sube automáticamente a TestFlight; no envía a revisión pública.

## Nueva candidata de iOS — 12 de diciembre de 2026

- Para cumplir el alcance escogido por el titular (iPhone y iPad; China continental, Mac con Apple silicon y Vision Pro excluidos), la candidata fuente se actualizó a iOS `1.4.2 (42)`, runtime `ios-1.4.2-42`, con `ios.supportsTablet: true`. Android permanece sin cambios en `1.4.0 (80)`.
- Esta candidata todavía no está compilada ni cargada a TestFlight. Build 41 es la candidata anterior; no representa la nueva compatibilidad iPad.
- La build 42 requiere QA de la experiencia en un iPhone y un iPad reales, y revisar los tamaños de captura solicitados por App Store Connect antes de declararla lista.
- Al revisar App Store Connect, 1.4.1 (41) continúa **En preparación para el envío**, asociada al borrador público; 0/10 capturas de iPhone, cuenta demo/contacto vacíos y publicación manual. No se ha enviado a revisión pública.

## Estado actual — 12 de diciembre de 2026, 18:46 GMT-5

- La candidata **iOS 1.4.1 (build 41)** se compiló y firmó desde el commit `56e3a5827c8a4547e863578eba3a0eae62dcaedd` en el workflow [iOS local build #33](https://github.com/adminclean4jesus-lang/clean4jesus/actions/runs/49038055451). Runtime: `ios-1.4.1-41`; Android sigue en `1.4.0 (versionCode 80)`.
- App Store Connect muestra la build 41 procesada y **Lista para enviar** en el grupo interno `Team (Expo)`, con 9 invitaciones y 0 instalaciones/sesiones. La build 40 permanece **Pendiente de revisión** en el grupo externo `test clean4jesus`.
- La build 41 está asociada al borrador público iOS `1.4.1`, estado **En preparación para el envío**. Publicación manual está seleccionada; no se ha pulsado “Añadir a revisión” y la app no está publicada.
- En la ficha de español (México) hay **0 de 10 capturas iPhone**. El encabezado creativo es opcional y está vacío (0/1). Texto promocional, descripción, palabras clave, URLs y notas de revisión están guardados.
- El inicio de sesión requerido está activado, pero faltan la cuenta de demostración y los datos de contacto de App Review. No introducir credenciales ficticias.
- **Corrección 14-dic-2026:** Apple rechazó la build 1.4.1 (41), Guideline 2.5.1, indicando que no se presentó con Family Controls entitlement. Esa evidencia invalida las notas anteriores que daban por completada la aprobación para los cinco App IDs. El gate se reabre; marcarlo completo requiere verificar **Assigned** y soporte de App Store para cada target, además de confirmar los entitlements en el archivo firmado.
- Continúan pendientes las pruebas de la build 41 en un iPhone; la revisión de la declaración de privacidad (push token e identificador de instalación), eliminación/retención comunitaria y términos iOS; responder export compliance con la información técnica verificada; y la cuenta/contacto para App Review. El formulario de China depende de la disponibilidad regional real. No inventar estos datos.

## Reauditoría en App Store Connect — 12 de diciembre de 2026, 19:30 GMT-5

Revisión visual de la ficha pública 1.4.1 y privacidad:

- El estado sigue **En preparación para el envío**. La build `41 (1.4.1)` está asociada, el borrador está guardado y la publicación manual está seleccionada. No se envió a revisión pública ni está publicada.
- La localización `Español (México)` tiene **0 de 10 capturas iPhone** y 0 de 3 vistas previas. Apple pide capturas que representen la app en uso; no reutilizar composiciones de marketing, pantallas Android ni assets viejos como capturas del binario actual.
- La ficha marca inicio de sesión obligatorio. Los campos de nombre de usuario, contraseña y contacto de App Review siguen vacíos. Las notas dicen que se deben completar antes del envío; se necesita una cuenta demo funcional y un contacto operativo.
- La declaración de privacidad publicada enumera cinco tipos: nombre, fotos o vídeos, correo, ID de usuario y otro contenido de usuario, todos vinculados a la identidad y usados para funcionalidad. En el código hay además registro de tokens push y un UUID persistente de instalación; reconciliar la declaración con esos flujos y el consentimiento analítico antes de confirmar la privacidad.
- La disponibilidad está en «Todos los países o regiones»: Apple indica que ofrece la app en los 175 países/regiones, por lo que China continental está incluida. Sus requisitos de evaluación de seguridad y declaración AIGC aparecen como **Falta información**. Para distribuir allí hay que aportar documentación/datos reales; si no se van a aportar, el titular debe retirar China de la disponibilidad antes del lanzamiento.
- En «Reglamento de Servicios Digitales» App Store Connect ofrece «Configurar» la información de la cuenta. Confirmar estado del comerciante y verificación para la UE con los datos reales del titular; este panel no aportó evidencia de que ya esté completado.
- La distribución para Mac con Apple silicon y Apple Vision Pro aparece activada. App Store Connect aún muestra la compatibilidad Mac sin verificar. Probar esos destinos o desactivarlos antes de publicar si el producto se ofrecerá solo en iPhone/iPad.
- El botón «Añadir a revisión» aparece en la página, pero eso no demuestra que la ficha esté completa ni que sea correcto enviarla. No iniciar la revisión pública hasta cerrar los bloqueos previos y recibir autorización de envío.

### Bloqueos antes del envío público

1. QA funcional de la build 41 en iPhone real, incluida edición/guardado de límites, PIN, Family Controls, NU/Nequi, autenticación, eliminación y regresiones de Palabra/Comunidad.
2. Capturas actuales de iPhone tomadas de la build 41 y cargadas a la localización pública.
3. Cuenta demo reutilizable y contacto de revisión completos directamente en App Store Connect.
4. Revisión y alineación de privacidad (incluidos push/ID de instalación), términos iOS y eliminación/retención; no contestar formularios legales por inferencia.
5. Export compliance contestado con la clasificación técnica confirmada.
6. Decidir y cerrar los requisitos territoriales: China continental sigue incluida entre 175 regiones y pide evaluación de seguridad/AIGC; verificar DSA para la UE.
7. Probar Mac con Apple silicon/Vision Pro o quitar esas disponibilidades antes del lanzamiento.

La build 40 pendiente de revisión en el grupo externo TestFlight es una cola de beta separada; no es por sí misma requisito para enviar la ficha pública. La aprobación de App Store ocurre **después** de enviar la versión; es un estado posterior, no un requisito previo de preparación. Tras la aprobación, la versión queda en publicación manual y el titular debe liberarla.

## Revalidación del build y de la ficha — 12/13 de diciembre de 2026

- GitHub Actions run [49038055451](https://github.com/adminclean4jesus-lang/clean4jesus/actions/runs/49038055451), intento 2, terminó correctamente. Los pasos «Build signed App Store iOS IPA locally», «Upload IPA artifact» y «Upload IPA to TestFlight» aparecen exitosos. Artefacto `clean4jesus-ios-ipa-v1.4.1-build-41`, 27,299,159 bytes, SHA-256 `90e7b6587b05da40729b3639e2563f29a76e69765c08b55e409cbc2bdafab50c`, con expiración 12 de marzo de 2027. Esto acredita la compilación, firma y carga de la IPA, no su disponibilidad para testers ni envío público.
- La página de App Store Connect para el grupo externo `test clean4jesus` aún muestra solo `1.4.1 (40)`, estado **Pendiente de revisión**, 7 sesiones y ningún error reportado; no muestra la build 41. No afirmar que 41 está disponible para testers hasta que aparezca en el grupo y Apple complete el procesamiento/revisión correspondiente.
- La página pública sigue en **En preparación para el envío**, tiene asociada la build `41 (1.4.1)` y conserva publicación manual. No se ha iniciado «Añadir a revisión».
- Persisten los bloqueos de ficha observados: 0/10 capturas de iPhone; inicio de sesión obligatorio con usuario/contraseña demo y contacto de revisión vacíos. La información para revisión guardada explica los flujos de iOS, pero no reemplaza una cuenta funcional ni el contacto.
- Las decisiones de disponibilidad previamente aplicadas se conservan: 174 regiones con China continental excluida, sin adhesión automática a futuras regiones; solo iPhone/iPad. Los avisos de China que aún aparecen en la página de versión no prueban que China siga seleccionada; revisar la disponibilidad real antes del envío.
- El formulario de Cumplimiento no cargó contenido en la sesión de revalidación; por ello export compliance no queda verificado. Confirmar en el panel que la respuesta está guardada y corresponde al binario, no inferirla de `ITSAppUsesNonExemptEncryption:false`.
- Sigue sin resolverse la divergencia entre la política pública v1.1 y el borrador v1.2 del repo, la cobertura declarada en App Privacy frente al UUID persistente/tokens push, la retención y borrado de datos comunitarios y la declaración DSA del titular. Requieren confirmación/decisión del titular y revisión de Privacidad/Legal; no marcar como cerrados por la mera existencia de documentos locales.
- El error de edición de límites reportado (`InvalidArgsNumberException`, dos argumentos recibidos y uno esperado) no se reproduce ni queda explicado por el código fuente actual, cuya declaración JS/Swift conserva ambos argumentos. No retirar el argumento de autorización como workaround: probar explícitamente el guardado y el PIN en una instalación confirmada de la build 41 antes de aprobar producción.
- Se auditó el inventario de imágenes del checkout para buscar capturas de App Store. `web/landing/assets/screen-refugio.png`, `screen-palabra-plan.png` y `screen-comunidad-feed.png` muestran una interfaz anterior (incluye etiqueta `V1.3.13`) y contenido comunitario de muestra identificable; no sirven como capturas actuales del binario 1.4.1 ni deben subirse como tales.
- Se volvió a seguir el flujo de edición de límites: `index.d.ts` y `index.js` declaran/pasan `(language, allowIncrease)` y Swift registra `AsyncFunction("presentPerAppLimitEditor")` con `(language: String, allowIncrease: Bool, promise: Promise)`. Las funciones nativas cercanas y sus wrappers también muestran aridad coherente. Esto reduce la probabilidad de un desajuste en las fuentes, pero no prueba qué binario tiene instalado el usuario ni descarta un error de runtime. No se modificó el contrato; falta reproducir en un dispositivo con build 41 identificada y capturar el error/log.
- Al intentar reabrir App Store Connect, la página de la versión cargó parcialmente y luego la pestaña se cerró. Los campos de demo/contacto observados vacíos en la lectura anterior siguen sin actualizarse ni completarse; no pedir contraseñas por chat ni inventar datos. El titular debe introducir una cuenta de demo y contacto operativos directamente en «Información para el equipo de revisión de apps».

## Auditoría técnica adicional — 12 de diciembre de 2026, 19:53 GMT-5

- El checkout actual no contiene un SDK de Firebase Analytics ni instrumentación de eventos de producto (`package.json`, `src/`, `app/`). La auditoría de privacidad para esta build no debe declarar eventos de analytics basándose en un plan futuro.
- Confirmado en código y migraciones: la suscripción general guarda `installation_id` (UUID persistente) y `expo_push_token` en `private.general_push_subscriptions`; los tokens de persona de confianza se guardan en `private.accountability_guardian_push_tokens` con `guardian_user_id` y `relationship_id`. Son datos enviados y almacenados en servidor para entregar notificaciones. Apple define Device ID de forma que incluye otros IDs a nivel de dispositivo y explica que el token APNs identifica una combinación app/dispositivo; revisar la categoría **Device ID**, propósito de funcionalidad y vínculo con identidad para la declaración App Privacy. No marcarla como anónima ni cambiar la ficha sin validación de Privacidad/Legal. Fuentes: [App privacy details](https://developer.apple.com/app-store/app-privacy-details/) y [Registering your app with APNs](https://developer.apple.com/documentation/usernotifications/registering-your-app-with-apns).
- Hallazgo de borrado: `delete-account` elimina el usuario Auth vía `admin.auth.admin.deleteUser`. `private.false_positive_review_actions.actor_user_id` usa FK `ON DELETE RESTRICT`, por lo que una cuenta moderadora con acciones auditadas puede fallar al eliminarse. La migración de retención intenta borrar esas acciones tras 24 meses, pero el trigger `prevent_false_positive_review_audit_mutation()` rechaza siempre todo `DELETE`, incluso cuando `purge_expired_privacy_data()` activa `clean4jesus.retention_job`. Antes de producción, probarlo en staging y corregir la retención/borrado preservando solo la auditoría necesaria y no identificable; no ejecutar una migración de datos en producción sin revisión y verificación.
- Otra discrepancia de retención: la política `DATA-RETENTION-DELETION.md` anuncia purga de casos cerrados de moderación a 24 meses, pero `private.purge_expired_privacy_data()` no elimina `private.community_moderation_cases` ni sus snapshots de contenido/autor. Alinear la migración y la política después de confirmar las excepciones de investigación y los plazos con Privacidad/Legal.
- La URL pública `https://legal.clean4jesus.com/privacidad/` se comprobó en navegador el 12 de diciembre de 2026: muestra versión **1.1**, vigente desde el 23 de julio de 2026, y menciona tokens de notificaciones y retención de moderación de hasta 24 meses. El checkout contiene `docs/legal/PRIVACY-POLICY.md` versión **1.2**, fechada el 14 de septiembre de 2026. No es una versión publicada todavía; revisión/Legal debe alinear texto, promesas de retención y funcionamiento real antes del envío.
- Revisión técnica de Core Dev sobre borrado/retención (12 de diciembre): `community_reports.case_id`, `community_moderation_actions.case_id/report_id` son referencias lógicas sin FK declarada; un purge debe ordenar explícitamente acciones, reportes y casos. Los reportes y casos contienen snapshots/notas potencialmente identificables. Los casos `pending/in_review` no deben desaparecer por antigüedad; los terminales usan `resolved_at`, pero la política no aclara de forma inequívoca el punto de inicio de los 24 meses para cada tabla ni la retención de acciones. Tampoco hay un mecanismo documentado de hold por investigación. No implementar el SQL de purga ni alterar snapshots hasta que Privacidad/Legal resuelva esos puntos.
- El mismo análisis confirma que `private.false_positive_review_actions.actor_user_id` con FK `ON DELETE RESTRICT` puede bloquear el borrado de una cuenta moderadora y que el trigger de inmutabilidad solo permite purga mediante `clean4jesus.retention_job`. Esa bandera es un GUC de sesión configurable, por lo que no debe considerarse autorización suficiente. La corrección técnica propuesta es anonimizar el actor mediante FK `ON DELETE SET NULL` preservando auditoría y restringir la purga a una vía privilegiada no falsificable; requiere pruebas de borrado, inmutabilidad, RLS, retención e idempotencia antes de producción.
- `app.json` declara `ITSAppUsesNonExemptEncryption: false`; esto es evidencia de configuración, no confirmación de la respuesta actual de Export Compliance en App Store Connect. Verificar la declaración guardada y su coherencia con las dependencias/binario antes de cerrar ese gate.
- Decisión del titular, aplicada en App Store Connect el 12 de diciembre: disponibilidad configurada para **174 países/regiones** con China continental fuera y sin selección automática de futuros territorios; estado verificado después de volver a abrir la página. Compatibilidad Mac con Apple silicon y Apple Vision Pro desactivada; queda el lanzamiento para iPhone/iPad. La disponibilidad regional puede tardar hasta 24 horas en reflejarse públicamente.


Base histórica: 13 de septiembre de 2026. Auditoría más reciente: 12 de diciembre de 2026. Este documento guía a la persona titular; las respuestas legales, de privacidad y clasificación se confirman en App Store Connect.

## Auditoría de producción — 12 de diciembre de 2026

La información histórica de abajo no describe el estado actual. En esta auditoría se observó:

- Estado refrescado después del correo de Apple: `1.4.1 (41)` ya terminó de procesarse y aparece **Lista para enviar** en TestFlight, asignada al grupo interno `Team (Expo)`. La build 40 permanece en el grupo externo `test clean4jesus`, **Pendiente de revisión**. “Lista para enviar” confirma que el build está procesado para TestFlight; no significa que ya esté disponible para el grupo externo ni que haya sido aprobado para App Store.
- GitHub tiene una corrida iOS exitosa el 30 de noviembre de 2026 desde `codex/ios-limit-save-fix-ios-build-40`, commit `99e6ea2957480b7836493298145f28b84631a994`: [workflow](https://github.com/adminclean4jesus-lang/clean4jesus/actions/runs/46330366485). Esa rama registra `expo.version=1.4.1` y `ios.buildNumber=40`.
- El checkout coordinador `codex/cloud-backup-2026-12-10` registra `expo.version=1.4.0`, `ios.buildNumber=40` y `android.versionCode=80`. La rama `main` está mucho más atrasada (`1.3.37`, iOS build `27`). Ninguna de estas fuentes se debe compilar como candidata de producción sin reconciliar cambios con la fuente que generó el build 40.
- **No se ha verificado una versión de App Store enviada a revisión pública ni una versión publicada.** Un build de TestFlight o una revisión de TestFlight no significa aprobación de App Store.
- En esta auditoría faltaba `config/ios-release-readiness.json` y el comando `test:ios:readiness`; se restauraron como manifiesto de candidata y verificador de configuración estática. El manifiesto separa los controles técnicos locales de las aprobaciones y pruebas manuales; no certifica por sí solo el lanzamiento.
- Se reportó en iPhone `InvalidArgsNumberException: Received 2 arguments, but 1 was expected`. El código JS, sus tipos y Swift aceptan ahora los dos argumentos; el usuario también reportó el fallo con un build anterior. La causa no queda probada. Se fija un runtime exclusivo para iOS y una IPA nueva para evitar que ese JS nativo se actualice sobre un binario con contrato anterior; aún hay que verificar guardar límites en dispositivo.
- Se integraron selectivamente cambios iOS del historial probado: límites de 15 minutos a 4 horas, bloqueos inmediatos consistentes y ajuste de teclado para el campo de persona de confianza. El teclado se habilita solo en esa pantalla iOS.
- La candidata está separada como iOS `1.4.1 (41)`, runtime `ios-1.4.1-41`, perfil/canal EAS `ios-production`. Android permanece `1.4.0 (versionCode 80)` y en `closed-beta`. GitHub Actions run [49038055451](https://github.com/adminclean4jesus-lang/clean4jesus/actions/runs/49038055451), commit `56e3a5827c8a4547e863578eba3a0eae62dcaedd`, compiló, firmó y subió la IPA a App Store Connect. La carga ya está procesada y se verificó en TestFlight.
- En esta sesión, la build `1.4.1 (41)` se asoció al borrador público App Store `1.4.1` y se guardó. La publicación continúa en modo manual; no se pulsó “Añadir a revisión”. El campo build asociado muestra `41 (1.4.1)`.
- `npm run test:ios:readiness` pasó 14/14 verificaciones estáticas en esa revisión histórica; eso no valida la autorización de distribución. Apple rechazó después la build 41 por entitlement ausente, por lo que el gate de Family Controls está **bloqueado/no verificado** hasta una nueva solicitud/aprobación y una compilación con perfiles correctos.

### Resultado del intento de build 41 — 12 de diciembre de 2026

- GitHub Actions run [49022607704](https://github.com/adminclean4jesus-lang/clean4jesus/actions/runs/49022607704) fue el primer intento fallido de la build 41; el segundo intento exitoso es [49038055451](https://github.com/adminclean4jesus-lang/clean4jesus/actions/runs/49038055451), que produjo el artefacto IPA y lo subió a App Store Connect. La nota de procesamiento pendiente quedó superada cuando Apple notificó y mostró la build como **Lista para enviar** en TestFlight.
- El log completó la preparación de cinco targets, pero falló configurando credenciales para el nuevo `ExpoWidgetsTarget` (`com.clean4jesus.app.ExpoWidgetsTarget`): `Credentials are not set up. Run this command again in interactive mode.` El build exitoso 40 no registró este target. Causa operativa confirmada: falta asociar/provisionar las credenciales de distribución para el target del widget; no es un fallo de compilación Swift ni de la lógica de límites.
- El primer intento no debe confundirse con el estado actual: el provisioning del widget se resolvió para el segundo intento y el workflow completó IPA y carga. Build 41 ya está procesada; no volver a ejecutar build 41 porque su número ya fue usado.
- PR borrador #26 contiene la candidata y permanece sin merge. Android no se modificó.

### Provisioning del target del widget — 12 de diciembre de 2026

- Se verificó en Apple Developer que el App ID explícito `com.clean4jesus.app.ExpoWidgetsTarget` ya existe en el equipo `Z7NA7KP494`.
- Se creó en Apple Developer el perfil de distribución App Store `Clean4Jesus Widgets App Store 2026-12`, asociado a ese App ID y al certificado de distribución existente; vence el 26 de julio de 2027. Esto no revocó ni reemplazó el certificado existente.
- El perfil App Store fue cargado a EAS y la página de credenciales muestra perfil y certificado **Valid**. GitHub Actions #33 confirma que el target pudo firmarse y la IPA llegó a App Store Connect.

### Entitlement de distribución Family Controls — todos los targets Screen Time

- Apple exige que el Account Holder solicite permiso de distribución Family Controls antes de distribuir la app. Si incluye extensiones Screen Time API, la misma solicitud debe cubrir cada extensión; la aprobación de la app principal por sí sola no es suficiente. Apple indica verificar estado **Assigned** y que el provisioning admita el método de distribución deseado: [Requesting the Family Controls entitlement](https://developer.apple.com/documentation/familycontrols/requesting-the-family-controls-entitlement).
- Esta candidata tiene cinco targets con el entitlement: `com.clean4jesus.app`, `com.clean4jesus.app.device-activity-monitor`, `com.clean4jesus.app.DeviceActivityReport`, `com.clean4jesus.app.shield-action` y `com.clean4jesus.app.shield-config`, según los `expo-target.config.js` efectivos. Apple Developer conserva además identificadores antiguos con mayúsculas; no borrarlos sin comprobar dependencias.
- **Estado actualizado 14-dic-2026:** Apple concedió la solicitud (ID `XMD2L4KT4W`) y se comprobó en Apple Developer `Family Controls (Distribution)` habilitado en los cinco App IDs efectivos enumerados arriba. Esto cierra el gate de autorización. La revisión que rechazó `1.4.1 (41)` sigue siendo válida para ese binario: falta comprobar que los perfiles renovados y una IPA nueva incluyan el entitlement antes de reenviar.
- La solicitud oficial fue concedida para la app y cuatro extensiones Screen Time. Antes del siguiente build, comprobar/regenerar perfiles App Store de esos cinco IDs y verificar los entitlements en el archive firmado. La build 42 se compiló antes de esta comprobación y no sustituye una IPA nueva.

### Inspección de App Store Connect — 12 de diciembre de 2026

- El borrador de la versión iOS muestra `1.4.1`, estado **En preparación para el envío**, con la compilación `41 (1.4.1)` asociada y guardada. La asociación no envía la app a revisión.
- El 12 de diciembre de 2026 se actualizó y guardó el campo Versión del borrador de App Store Connect de `1.0` a `1.4.1`. Esto alineó los metadatos con la candidata; después se asoció la build procesada 41.
- La ficha en español México tiene texto promocional, descripción, palabras clave y URLs de soporte/marketing; versión declarada `1.4.1` en el borrador guardado. El encabezado de producto muestra `0 de 1 componentes`. La pestaña de vistas previas/capturas aún debe completarse con capturas actuales del binario de producción. Los `assets/landing-app-*.png` son imágenes promocionales antiguas (una muestra explícitamente V1.3.13 y estado de protección parcial), por tanto no sirven como capturas fieles de la app candidata.
- “Información para el equipo de revisión”: inicio de sesión requerido está activado; nombre de usuario, contraseña y contacto siguen vacíos. Las notas de revisión se completaron con los pasos iOS de navegación y configuración de Screen Time/Family Controls, y se verificaron tras recargar App Store Connect. Proporcionar una cuenta de demostración funcional y contacto de revisión directamente en App Store Connect; nunca guardar su contraseña en el repo o en este documento.
- Publicación está configurada y guardada como manual. Aunque Apple apruebe la versión, permanecerá sin publicar hasta que el titular elija liberarla.
- Cumplimiento muestra “Falta información” para evaluación de seguridad y contenido AIGC en China continental. Decidir territorios de distribución y completar solo la declaración que corresponda a la disponibilidad real; no responder por inferencia. DSA tiene el enlace de configuración visible: confirmar/verificar la información del comerciante si aplica a la distribución en la UE.
- La sección “Accesibilidad de la app” aún ofrece “Comenzar”; es información promocional opcional. Declarar solo prestaciones comprobadas en la versión publicada.
- Privacidad de la app ya está publicada desde hace cinco meses y declara nombre, fotos/vídeos, correo, ID de usuario y otro contenido generado por usuarios vinculados a identidad. Comparar cada tipo con los SDKs y el comportamiento actual antes de modificarla; no asumir que el rótulo está completo o correcto por aparecer publicado.
- Discrepancia potencial a resolver en la etiqueta de privacidad: el registro explícito de push almacena en Supabase el Expo push token, un UUID persistente de instalación, plataforma, idioma y fecha/versión de consentimiento (`src/features/notifications/generalPushSubscriptionService.ts`, `supabase/migrations/20261124133000_general_push_subscription_v1.sql`). El flujo de persona de confianza también registra un Expo push token asociado a una relación (`src/features/accountability/accountabilityService.ts`, `accountability_guardian_push_tokens`). La ficha publicada solo enumera cinco categorías (nombre, fotos/vídeos, correo, ID de usuario y otro contenido de usuario) y no muestra Device ID. Apple define Device ID como un identificador a nivel del dispositivo y describe el token de notificaciones como único para app/dispositivo; revisar con Privacidad/Legal la clasificación, propósito y vinculación para ambos flujos antes de declarar la ficha completa: [App privacy details](https://developer.apple.com/app-store/app-privacy-details/) y [Registering your app with APNs](https://developer.apple.com/documentation/usernotifications/registering-your-app-with-apns). No modificar la declaración basándose solo en esta señal estática.
- Auditoría estática de eliminación/retención: `delete-account` borra el usuario Auth y las tablas principales usan cascada; sin embargo `private.false_positive_review_actions.actor_user_id` tiene FK `ON DELETE RESTRICT` (migración `20260723210926_false_positive_review_console_v1.sql`), así que la eliminación puede fallar para una cuenta moderadora que haya hecho acciones de revisión todavía retenidas. Además `community_moderation_cases` conserva `content_snapshot` y `author_id_snapshot`; la política dice hasta 24 meses, pero no encontré una tarea/migración que purgue casos de moderación comunitaria. Antes de producción, corregir el bloqueo de borrado preservando auditoría sin identidad innecesaria y hacer cumplir la retención anunciada; verificar borrado con cuentas normales y moderadoras. Requiere revisión de Seguridad/Privacidad, no inferirlo solo del flujo de UI.
- Las URLs públicas de soporte, privacidad y términos cargan en el navegador. El aviso de privacidad publicado es v1.1 y los términos v1.0 (ambos con vigencia 23 de julio de 2026). La sección de permisos de los términos explica Android VPN/Accesibilidad, pero no el flujo nativo de iOS con Screen Time/Family Controls. Antes de producción, pedir revisión de Producto/Legal y añadir una explicación iOS precisa en el próximo cambio legal; no modificar ni desplegar páginas legales automáticamente durante esta auditoría.
- Estado actualizado en App Store Connect el 12 de diciembre de 2026: TestFlight `1.4.1 (41)` **Lista para enviar** para el grupo interno `Team (Expo)`; build 40 **Pendiente de revisión** externa. La ficha pública `1.4.1` tiene build 41 asociado; las notas de revisión están guardadas; no se inició la revisión pública.

### Bloqueos para declarar lista una candidata pública

1. **Completado:** Apple procesó `1.4.1 (41)`, la muestra en TestFlight y quedó asociada al borrador público `1.4.1`.
2. Ejecutar la matriz en un iPhone con el binario realmente procesado; registrar resultados para Family Controls, selección, límites, PIN, escudo, reporte de uso, revocación, autenticación, Comunidad, navegación, idioma, offline y correo. La aprobación de la build 40 en TestFlight externo es seguimiento beta separado y no bloquea por sí sola la revisión pública.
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

## Revalidación final de decisiones y TestFlight — 13 de diciembre de 2026

- App Store Connect muestra la build iOS **1.4.1 (41)** en el grupo interno `Team (Expo)` con estado **En pruebas** y 9 testers. El grupo externo `test clean4jesus` sigue con solo **1.4.1 (40)**, estado **Pendiente de revisión**, 5 testers y 7 sesiones; build 41 no disponible externamente.
- La ficha pública 1.4.1 está en **En preparación para el envío**, con build 41 asociada y publicación manual. Tiene **0/10 capturas iPhone** y **0/3 vistas previas**.
- Se verificaron vacíos los campos de usuario/contraseña de demostración y los cuatro datos de contacto de App Review. Como la app requiere iniciar sesión, deben completarse directamente en App Store Connect con una cuenta operativa; no compartir contraseñas por chat.
- «Precio y disponibilidad» confirma **174 regiones disponibles** y **China continental como única región no disponible**. Las opciones de Mac con Apple silicon y Apple Vision Pro están desactivadas. Los avisos de China aún visibles en la ficha no contradicen ese resumen de disponibilidad.
- La vista de privacidad quedó en blanco incluso después de recargar; no se pudo confirmar su declaración guardada. Sigue pendiente contrastarla con el UUID persistente de instalación y los tokens push antes del envío.
- No se encontró la skill conectada `clean4jesus-executive-team` en la búsqueda organizacional ni en las rutas locales revisadas; no se recreó atribuyéndole contenido. La revisión requerida de Privacidad/Legal permanece abierta.

### Bloqueos antes del envío público

1. Capturas auténticas de la build 41 en iPhone, cargadas en App Store Connect.
2. Cuenta demo y contacto operativo de App Review completados directamente en el panel.
3. Revisión de privacidad (incluidos ID de instalación y tokens push), política pública desplegada, términos y borrado/retención con Privacidad/Legal.
4. Export compliance y estado DSA del titular confirmados con información real.
5. QA en iPhone de la build 41: límites por app/PIN y regresiones principales; el error de aridad reportado aún no tiene reproducción.
6. Enviar a revisión pública solo después de cerrar lo anterior y recibir instrucción explícita del titular.
- Revisión posterior en App Store Connect (13 de diciembre): «Privacidad de la app» sí cargó al abrir la ruta del panel. La declaración publicada incluye nombre, fotos/vídeos, correo, ID de usuario y otro contenido del usuario, vinculados a la identidad y usados para funcionalidad; no aparece Device ID. Reconciliar antes del envío con el `installation_id` persistente y tokens push guardados por la app. En cambio, «Cumplimiento normativo de la app» siguió sin renderizar datos después de navegar y recargar; export compliance/DSA continúan sin verificación.

## Candidata iOS 1.4.2 (42) — 13 de diciembre de 2026 (histórico; no es el borrador público elegido)

- La candidata se limita a iOS 1.4.2 (42), runtime `ios-1.4.2-42`; Android conserva su versión y contador propios. El commit `7e7f643` habilitó soporte de iPad y el commit `aae89cb` añadió seis capturas preparadas a 1179 × 2556 px. Ninguna captura se ha cargado aún a la ficha pública.
- Al redactarse este bloque el workflow seguía `In progress`; la verificación posterior de GitHub Actions confirma que terminó con éxito y cargó el artefacto de la build 42 a App Store Connect/TestFlight. No cambia el borrador público 1.4.1/41.
- App Store Connect conserva el borrador público `1.4.1` con build 41 asociado y 0/10 capturas iPhone. No iniciar revisión pública ni dejar que la ficha apunte a build 41 cuando la candidata pase a 1.4.2.
- Los campos de cuenta demo y contacto de revisión permanecen vacíos. La página de Privacidad volvió a no renderizar su contenido; la revalidación anterior sí mostró los cinco tipos de datos ya declarados y la ausencia de Device ID. La declaración sigue pendiente frente a `installation_id` y tokens push. La página DSA tampoco mostró los datos de cuenta. No enviar declaraciones por inferencia.
- Las capturas fuente proporcionadas el 13 de diciembre tienen 1125 × 2436 px; se crearon copias de seis pantallas propias de la app en las dimensiones que actualmente indica App Store Connect para iPhone mediano. Se excluyeron la captura con nombre, los diálogos de sistema de Apple, las pantallas con barra TestFlight y los contenidos de devocional con temas sensibles. Aún falta comprobar qué recursos exige la ficha para iPad.
- La skill `clean4jesus-executive-team` no está disponible en las rutas de skill revisadas. La revisión requerida de Privacidad/Legal sigue abierta; no se fabricó ni reemplazó la skill.

## Reconciliación del destino de producción y capturas — 13 de diciembre de 2026

- El titular volvió a priorizar **iPhone** y pidió lanzar el borrador público **iOS 1.4.1 (build 41)**. App Store Connect, revisado en vivo, confirma versión 1.4.1, build 41 asociada, lanzamiento manual y estado «En preparación para el envío»; aún marca **0/10 capturas iPhone**. Este es el destino público actual. Android sigue separado en 1.4.0 (versionCode 80).
- La build **iOS 1.4.2 (42)** se compiló correctamente en GitHub Actions #34 desde `7e7f64324d9cbe4145ceaad49ce932f61b639060`; artefacto IPA ZIP de 27,324,776 bytes, SHA-256 `5ba91a8069e7f26191863bf687ce50df558f8b317baf8e6ec50907cc2b301e68`. Se cargó a App Store Connect/TestFlight. Es una candidata separada; no sustituye la build 41 asociada al borrador público ni debe tratarse como autorizada para el lanzamiento 1.4.1.
- El código de la build 41 (`56e3a58`) muestra opciones de 15 minutos a 4 horas cada 15 minutos, más bloquear; no incluye la opción de 5 minutos solicitada por el titular. La captura `IMG_0094.png` muestra solo bloquear/15/30 min y no se puede atribuir con certeza a la build 41. Confirmar en un dispositivo identificado qué build corresponde antes de usarla o dar por satisfecha la petición de 5 minutos. La build 41 no debe presentarse como si incluyera 5 minutos.
- Se copiaron diez archivos candidatos a `outputs/app-store/ios-1.4.1-build-41/screenshots-iphone/`, tamaño 1179 × 2556 px, sin retocar la interfaz. Ocho no muestran el breadcrumb de TestFlight; `IMG_0088` y `IMG_0090` sí lo muestran y no están aprobadas para carga. La captura `IMG_0094` es además una pantalla anterior con solo bloquear/15/30 min. Reemplazar esos dos recursos por capturas limpias de la build confirmada. Ninguna imagen se ha cargado; ASC sigue en 0/10. `IMG_0099` no forma parte de los diez archivos copiados.
- App Store Connect muestra en esta revisión avisos de documentación de China continental; la última verificación territorial registrada dice China no disponible en las 174 regiones seleccionadas. Reconfirmar la disponibilidad en «Precio y disponibilidad» antes de cambiar o responder requisitos de China.
- El diálogo DSA presenta una opción que declara comerciante y otra que declara no comerciante o falta de intención de distribuir en la UE. No elegir por defecto: el estado depende de si Clean4Jesus se desarrolla/ofrece en conexión con un negocio, profesión o actividad comercial del titular. Si el titular es comerciante, Apple exige dirección, teléfono y correo de contacto para publicar en la ficha de la UE; si no lo es, declarar correctamente que no es comerciante, aunque la UE siga entre los territorios disponibles.
- La ficha pública todavía tiene vacíos los campos de cuenta demo y contacto de revisión. El envío sigue bloqueado además por privacidad (UUID/tokens push), cumplimiento de exportación, borrado/retención, estado DSA y QA de la build escogida. No usar «Añadir a revisión» hasta resolverlos y verificar que la build pública coincide con la función de límites aprobada.
