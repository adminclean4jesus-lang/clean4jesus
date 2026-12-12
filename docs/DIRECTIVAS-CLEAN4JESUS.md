# Directivas Clean4Jesus

## Preparación de producción iOS — 12 de diciembre de 2026

- Mantener una fuente de release iOS separada de Android. Nunca copiar `android.versionCode` ni su versión para “resolver” el número de build iOS; confirmar `expo.version`, `ios.buildNumber`, commit y corrida GitHub contra App Store Connect antes de compilar.
- Estado observado: App Store Connect muestra TestFlight `1.4.1 (40)` pendiente de revisión externa. La corrida iOS exitosa asociada es el commit `99e6ea2957480b7836493298145f28b84631a994` en `codex/ios-limit-save-fix-ios-build-40`. El checkout de respaldo del 10 de diciembre tiene `1.4.0 (40)` e Android `versionCode 80`, y `main` aún está en `1.3.37`; no compilar ninguno como release público hasta reconciliar la fuente iOS.
- TestFlight no equivale a publicación de App Store. Registrar como público únicamente un estado visible de App Store Connect que demuestre aprobación y distribución pública.
- Mantener `config/ios-release-readiness.json` y `npm run test:ios:readiness` como preflight iOS. Sus gates externos permanecen falsos hasta evidencia verificable de App Store Connect o dispositivo; el preflight estático no debe declarar por sí solo una release lista.
- Antes de un envío público, verificar en App Store Connect la ficha, privacidad, clasificación, export compliance, soporte, capturas, cuenta de revisión si aplica, eliminación de cuenta, autorización de Family Controls, extensiones/perfiles firmados y canal OTA público. No inferir cumplimiento ni aceptación de Apple a partir de configuración local.
- En esta auditoría se confirmó en documentación oficial de Expo SDK 56 que la compilación de release es necesaria para comprobar capacidades nativas y que la configuración de notificaciones/APNs forma parte del firmado iOS. Este repo declara Expo SDK 57; las futuras instrucciones de código deben consultar la documentación versionada correspondiente a la versión real del paquete, manteniendo además el requisito de AGENTS.md para SDK 56 hasta corregirlo.
- El iPhone mostró al guardar límites `InvalidArgsNumberException: Received 2 arguments, but 1 was expected`. La interfaz JS y el binario nativo pueden quedar desalineados por OTA; revisar runtime/channel y reproducir en una IPA nueva antes de producción. No declarar validada la protección de límites hasta que guardar, reducir y aumentar con PIN funcione en hardware real.
- Candidata local de producción iOS: `1.4.1 (41)`, runtime `ios-1.4.1-41`, perfil/canal `ios-production`; Android conserva `1.4.0 (80)` y el canal `closed-beta`. `app.config.js` debe mantener también la exclusión de `@bacons/apple-targets` cuando `CLEAN4JESUS_PLATFORM=android`. El workflow macOS compila y sube automáticamente a TestFlight; no despacharlo como si fuera una compilación local inocua.
- El preflight `npm run test:ios:readiness` confirma configuración estática y enumera gates manuales sin marcarlos cumplidos. El build, Family Controls Distribution, privacidad/metadatos, cuenta de revisión, eliminación, QA en iPhone y revisión pública requieren evidencia externa real.
- En el build de iOS 1.4.1 (41), GitHub Actions falló antes de producir IPA porque EAS no tiene credenciales/provisioning configurado para el nuevo target `ExpoWidgetsTarget` (`com.clean4jesus.app.ExpoWidgetsTarget`). El build 40 exitoso no incluía ese target. No repetir el build no interactivo hasta provisionar ese target y verificar que EAS lo asoció a un perfil de App Store; el fallo no consumió el número 41 ni produjo una IPA.
- El 12 de diciembre de 2026 se creó en Apple Developer el perfil App Store `Clean4Jesus Widgets App Store 2026-12` para `com.clean4jesus.app.ExpoWidgetsTarget`, firmado con el certificado existente y válido hasta 2027-07-26. Chrome bloqueó su descarga (`ERR_BLOCKED_BY_CLIENT`), así que aún falta importarlo a EAS; no repetir el workflow de build 41 hasta verificar el perfil en Expo.
- Apple exige aprobar Family Controls Distribution para la app y cada extensión Screen Time que use esos frameworks. Verificar los cinco IDs de `config/ios-release-readiness.json` (app principal, DeviceActivityMonitor, DeviceActivityReport, ShieldAction y ShieldConfiguration); la aprobación solo para la app principal no basta. Confirmar Assigned y soporte App Store antes de completar ese gate.
- Inspeccionar el estado de la versión pública y TestFlight por separado: App Store Connect puede mostrar una versión `1.0` aún “En preparación” aunque TestFlight ya contenga una versión 1.4.x. Antes de enviar, asociar una IPA procesada y completar ficha, capturas actuales y credenciales de demostración directamente en App Store Connect. Las imágenes promocionales/versionadas viejas del sitio no son capturas verificables de la build actual.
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

- Pixel 9, versión instalada desde prueba interna: el usuario confirmó activación de VPN, navegación normal y VPN aún activa tras la prueba.
- El usuario confirmó la interrupción en una búsqueda realizada desde el widget de Google.
- El usuario confirmó que pudo usar Nu con normalidad y que, al salir, VPN y Accesibilidad seguían activas. Conservar la compatibilidad con Nu y no interferir con Google Wallet/NFC.
- La corrección evita tratar como fallo una espera normal del descriptor VPN configurando lectura bloqueante. No asumir que una prueba breve demuestra estabilidad en todas las redes o dispositivos.
- Pendiente: medir consumo de batería durante varias horas y comparar con uso semejante; validar Wi‑Fi y datos, reconexiones, reinicio y cierre de VPN. No afirmar que el consumo quedó resuelto antes de medirlo.

## Activación VPN Android — 19 de noviembre de 2026

- La versión 72 puede apagar la VPN durante el arranque: el descriptor de Android es no bloqueante por defecto y una lectura sin paquetes puede dar EAGAIN. No tratar esta espera normal como fallo. Configurar lectura bloqueante y validar en un dispositivo real tanto el primer permiso como la reactivación, navegación, consumo y cierre.
- Si el inicio falla, el mensaje debe permitir reintentar sin afirmar que hay un permiso visible. La pantalla temporal de permisos no debe dejar al usuario atrapado.

## Regresión Android reportada — 18 de noviembre de 2026

- En Pixel 9 se reprodujo que `VpnService.protect(Socket)` devuelve falso cuando el socket aún no tiene descriptor. Para DoH y DoT, llamar `bind(InetSocketAddress(0))` antes de `protect` y conectar después. La prueba aislada confirmó HTTPS 200 y respuesta TLS tras el cambio; falta validar la app completa.
- En el mismo Pixel, la prueba aislada de `getLaunchIntentForPackage("com.nu.production")` falló sin declarar visibilidad del paquete y funcionó después de añadirlo a `<queries>`. El flujo completo de entrada/salida de Nu aún requiere prueba física.

- La VPN sigue afectando la conectividad en pruebas reales; no declarar solucionada ni publicar otra candidata como verificada hasta reproducir y probar DNS, bloqueo y navegación en el Pixel con Wi‑Fi y datos.
- No activar el puente bancario por abrir Google Wallet ni por un pago NFC. La exclusión específica y la visibilidad de Nu requieren prueba física del evento y no garantizan por sí solas un retorno correcto.
- El regreso guiado no debe interrumpir la sesión bancaria ni afirmar que Accesibilidad se reactiva automáticamente. Las restricciones del sistema y la confirmación manual deben respetarse.

## Checkpoint De Validacion Temprana De Demanda - 2026-09-15

- La lista de espera alcanzó ocho personas interesadas tras la campaña pública. Esto valida interés inicial y debe tratarse como una señal de demanda, no como autorización para abrir la beta externa.
- Mantener a las personas registradas en una lista de espera con consentimiento, fuente de registro y dispositivo/plataforma declarados; no pedir ni almacenar detalles sobre recaídas, historial de navegación, contenido sensible o información espiritual innecesaria.
- Responder con expectativa honesta: beta cerrada en preparación, sin prometer fecha, cupos, disponibilidad pública ni bloqueo perfecto. Antes de invitar a probar la app deben cerrarse los gates de firma release, QA Android en dispositivos reales, build iOS/TestFlight, correo/CAPTCHA, privacidad/legal, soporte y protocolo de incidentes.
- La primera cohorte debe ser pequeña y escalonada. Producto, Ingeniería/QA, Seguridad/Privacidad, Trust & Safety, Legal y Growth deben aprobar el paso de waitlist a invitación; cualquier disenso de Seguridad, Legal o QA mantiene el NO-GO.

## Checkpoint De Correos De Beta Y Marca - 2026-09-15

- Todo correo externo de Clean4Jesus debe incluir el activo oficial `assets/icon.png` como imagen real del escudo abierto con cruz blanca sobre azul marino. Nunca sustituirlo por un emoji, un símbolo genérico, un círculo dibujado ni una reconstrucción del logo.
- Los correos de beta deben conservar azul marino, blanco y dorado, usar el nombre `Clean4Jesus` en texto y mantener copy cristocéntrico, cálido y honesto.
- El remitente solicitado `admin@clean4jesus.com` solo puede usarse cuando esté configurado y verificado en Gmail como dirección autorizada de “Enviar como” para `adminclean4jesus@gmail.com`; si no, informar que el mensaje saldrá desde la cuenta primaria.
- Las automatizaciones de Tally deben enviar solo a personas con consentimiento explícito para contacto beta, procesar cada envío de forma idempotente y evitar duplicados.

## Checkpoint De Contenido UGC Con IA - 2026-09-14

- Las campañas UGC sobre pornografía, masturbación o recaídas se dirigen a adultos y
  deben reconocer el tropiezo sin convertirlo en identidad, diagnóstico o motivo de
  vergüenza. El arco aprobado es empatía → agencia → barreras concretas → producto
  verificable → invitación esperanzadora.
- Un presentador generado por IA debe ser ficticio, no imitar a una persona real y
  declararse conforme a las reglas de la plataforma. No usar clon de rostro o voz sin
  consentimiento documentado.
- Toda pieza de beta debe decir `beta cerrada` o `solicitar acceso`, mostrar solo
  capturas reales, explicar las diferencias Android/iPhone cuando sean relevantes y
  evitar promesas de cura, bloqueo perfecto, disponibilidad pública o resultados
  clínicos.


## Checkpoint Legal Y Privacidad - 2026-07-23

- Checkpoint de medición pública - 2026-09-14: GTM-KN36ZCP2 queda integrado solo en clean4jesus.com y legal.clean4jesus.com con consentimiento inicial denegado. Las preferencias se guardan únicamente en localStorage; no usar GTM para la app, Refugio, Comunidad, contenido visible, URL, historial ni otros datos sensibles. La Política de Privacidad se actualizó a 1.2 para describir el proveedor y la elección. Mantener ad_storage, ad_user_data y ad_personalization denegados. El iframe noscript de GTM es un respaldo técnico y no puede consultar el consentimiento local.

- El sitio `legal.clean4jesus.com` usa el look and feel oficial de Clean4Jesus: logo `icon.png`, Lexend para titulares, Inter para lectura, azul marino/dorado y footer con copyright y `soporte@clean4jesus.com`. No volver a mostrar el nombre personal del responsable en el footer público.
- La única marca oficial vigente es el escudo abierto con cruz blanca sobre azul marino (`assets/icon.png`). No construir ni declarar un wordmark, lockup o variante final hasta contar con un archivo maestro aprobado.
- La privacidad publicada esta en version 1.1; Terminos, Reglas de Comunidad, Seguridad Infantil, Eliminacion de Cuenta y Soporte siguen en version 1.0 en `legal.clean4jesus.com`.
- Supabase conserva consentimiento legal versionado y ejecuta retencion automatica diaria: falsos positivos a 12 meses y moderacion/auditoria a 24 meses.
- Comunidad exige aceptacion vigente y se mantiene para mayores de 18 anos durante la beta. Refugio y Palabra pueden usarse localmente sin cuenta.
- No cambiar versiones, plazos, contactos ni audiencia sin revision explicita de Producto, Seguridad/Privacidad y Legal.
- Esta base habilita iOS y una beta cerrada, no una publicacion abierta. Antes de publicidad siguen pendientes buzones reales, revision de abogado colombiano, licencias biblicas, declaraciones de tiendas y prueba documentada de eliminacion.

## Checkpoint De Correo Operativo - 2026-07-23

- Cloudflare Email Routing esta configurado para `clean4jesus.com`.
- Las direcciones `soporte@clean4jesus.com`, `privacidad@clean4jesus.com` y `seguridad@clean4jesus.com` reenvian a `adminclean4jesus@gmail.com`.
- Se verifico la recepcion de las tres direcciones con pruebas externas.
- Esto es reenvio a una bandeja Gmail, no tres buzones Gmail independientes. No cambiar estas reglas sin una razon operativa concreta.
- La cuenta destino debe mantenerse protegida con 2FA y filtros/etiquetas separados para cada direccion.

## Eficiencia De Trabajo

- Mantener la misma calidad tecnica y de producto usando la menor cantidad razonable de tokens, tiempo y llamadas a herramientas.
- **Graphify obligatorio primero:** antes de buscar, inspeccionar o volver a investigar cualquier aspecto del repositorio, consultar `graphify-out/graph.json` mediante `graphify query` con una pregunta estrecha y un presupuesto bajo. Reutilizar ese resultado; ampliar el presupuesto, leer archivos o ejecutar herramientas adicionales solo si el grafo no responde la duda concreta. Actualizar el grafo incrementalmente solo cuando cambie materialmente la arquitectura o el usuario lo solicite.
- Leer primero estas directivas y reutilizar el contexto ya comprobado; no repetir auditorias, busquedas, builds ni lecturas completas sin una razon concreta.
- Investigar en paralelo cuando sea posible, limitar la salida de herramientas a lo necesario y resumir hallazgos en vez de volcar logs extensos.
- Comunicar avances y resultados de forma breve, clara y accionable. Ampliar detalles solo cuando ayuden a decidir, diagnosticar un fallo o documentar un riesgo.
- La eficiencia nunca justifica omitir QA, seguridad, checkpoints, pruebas en Android ni controles obligatorios antes de entregar un APK.

## Equipo Virtual Persistente

- El consejo experto vive en `../.agents/skills/clean4jesus-executive-team/` y debe conservarse entre sesiones.
- No son procesos autonomos ejecutandose en segundo plano. Son mandatos persistentes que se convocan como subagentes independientes cuando una decision requiere su especialidad.
- Roles disponibles: Product Lead, Engineering/QA Lead, Software Architect, Tech Lead, Security & Privacy, Editorial/Theological, Trust & Safety, User Support, Growth, Operations/Reliability, Legal & Finance Operations, Product Legal Counsel y Product Designer.
- Las identidades, personalidades y preguntas criticas del equipo viven en `../.agents/skills/clean4jesus-executive-team/references/personas.md`; mantenerlas consistentes entre sesiones y no fingir que son personas reales o profesionales acreditados.
- Convocar solo los roles necesarios para ahorrar tiempo y tokens. Releases, permisos, datos sensibles, comunidad y decisiones irreversibles usan la matriz obligatoria del consejo.
- El consejo debe ser adversarial y registrar disensos. Security, Trust & Safety, Legal Counsel y Engineering/QA pueden declarar `NO-GO` dentro de sus dominios.
- El usuario es CEO y conserva la decision final, pero una decision ejecutiva no convierte automaticamente un riesgo tecnico, legal o de seguridad en resuelto.
- Los agentes no despliegan, borran datos, gastan dinero, aceptan contratos ni publican en tiendas sin autorizacion explicita.

## Producto

- Nombre publico: **Clean4Jesus**. Usarlo exactamente asi en UI, documentacion, splash, tabs y textos.
- Splash de lanzamiento (17 de septiembre de 2026): el emblema debe aparecer integrado sobre el fondo azul oficial `#071F52`, nunca como una imagen azul sobre una pantalla blanca. Mantener una transición breve y serena; validar siempre en una build nativa, pues Metro no representa fielmente el splash de producción.
- Tono: cristiano, calido, motivador y concreto. Evitar lenguaje clinico, generico o de dashboard empresarial.
- Primer objetivo del MVP: que la app abra siempre, que el usuario entienda el estado del escudo y que pueda registrar habitos/devocional sin friccion.
- La experiencia base es "escudo primero": el usuario activa la proteccion y solo entonces entra al resto de la app.
- Objetivo de lanzamiento: Clean4Jesus debe publicarse para Android y iOS. Se busca paridad funcional y de experiencia, no copiar literalmente la implementacion nativa: Android usa sus APIs de VPN/Accesibilidad e iOS debera usar exclusivamente las APIs y capacidades permitidas por Apple.
- No prometer que iOS puede replicar `AccessibilityService` de Android. Antes de implementar el bloqueo en iOS, validar capacidades, entitlement, revision de Apple y limites reales de Family Controls, Network Extension y Managed Settings.
- Checkpoint de preparación iOS del 25 de julio de 2026: interfaz, navegación, Palabra, Comunidad, Perfil, idiomas, login por correo y contratos de permisos están preparados para la capa compartida. La ruta `/ios-readiness` comunica el estado real; Family Controls, APNs, OAuth iOS, extensiones Swift y TestFlight siguen pendientes hasta contar con Apple Developer activo y evidencia en un iPhone real.
- El contrato `src/features/iosProtection/iosProtectionContract.ts` no es una implementación nativa ni autoriza protección simulada. Conectar sus métodos solo después de crear el App Group, targets Swift y entitlement aprobados por Apple.
- Diferenciadores aprobados para el siguiente ciclo: Rescate de 60 segundos, reporte privado de falsos positivos y resumen semanal de acompanamiento sin historial de navegacion.
- Widgets Android/iOS son parte del roadmap previo al lanzamiento, pero no deben mostrar contenido sensible en pantalla bloqueada.

## Diseno

- Checkpoint Landing oficial corregido - 2026-07-25: la paleta pública usa azul marino, blanco y dorado; el verde lima queda rechazado porque no pertenece a la identidad aprobada de Clean4Jesus.
- La landing solo puede mostrar capturas reales de la aplicación. Queda prohibido inventar dashboards, estados, prácticas o funciones dentro de mockups. El teléfono puede construirse como marco de presentación, pero su pantalla debe ser una captura verificable y no puede quedar recortada.
- Checkpoint Hero de landing - 2026-07-25: la promesa principal debe expresar con claridad libertad frente a la pornografía, sin prometer curación clínica. Los marcos de teléfono deben conservar la captura completa, usar proporciones visualmente realistas y no llevar rótulos superpuestos sobre el producto.
- Regla de mockups reales - 2026-07-25: derivar la proporción del teléfono de la captura fuente (`1081x1999` en las capturas actuales), mostrarla en una sola pieza y usar `object-fit: contain` en galerías. No empalmar fragmentos, rellenar la pantalla, estirar la imagen ni usar `cover` cuando pueda recortar la UI. En galerías, cada captura debe tener margen superior y lateral simétrico; validar siempre en `393px` y `1440px`.
- La misión debe quedar respaldada temprano por cifras con población, contexto, fuente y enlace. No presentar asociaciones neurocientíficas como causalidad, diagnóstico o una división falsa entre “cerebro limpio” y “cerebro contaminado”.
- Palabra se comunica como devocional diario más un catálogo escalable de planes de distinta duración y futuros autores con revisión humana, teológica y editorial; nunca como un único ritmo fijo de siete días.
- Todo rediseño público requiere QA real en escritorio y móvil, control de desbordamiento, carga de imágenes, enlaces válidos y revisión visual antes del despliegue.

- Disenar como app movil primero; la web de Expo es solo una forma de probar.
- Usar Expo Router, React Native, React Native Paper, `@expo/vector-icons` y Reanimated.
- La direccion visual del reset debe sentirse premium, compacta y espiritual, no como dashboard generico.
- La navegacion activa del MVP es `Hoy`, `Camino`, `Habitos` y `Perfil`.
- La tipografia base de este reset es `Plus Jakarta Sans` para titulos y UI, con `Inter` para lectura larga.
- La UI debe respirar mas: menos texto por pantalla, cards compactas, jerarquia fuerte y espaciado consistente.
- La referencia Figma actual es `Fitness Tracker App (Community)`:
  - File key: `pvu9EGBsoJW1eyCpsLOBYr`
  - Frames leidos: `Activity`, `Feed`, `Food`
  - Patrones extraidos: fondo carbon `#252525`, acento lima `#C7F000`, tarjetas oscuras/blancas, metricas grandes, radios 13-17, cards compactas.
- Clean4Jesus adapta ese lenguaje asi:
  - Escudo = patron `Activity`
  - Devocional = patron `Feed`
  - Habitos = patron `Food Summary`
- No mezclar estilos claros anteriores con el sistema carbon/lima actual sin decision explicita.
- Revisar que no haya textos mojibake como `Ãƒ`, `Ã¢â‚¬Å“`, `Ã¢â‚¬`, `Ã°Å¸`.

## Exclusion Voluntaria De WhatsApp En Android

- Decision Android del 18 de agosto de 2026: WhatsApp y WhatsApp Business permanecen declarados en el alcance tecnico de Accesibilidad, pero se excluyen del analisis de contenido y del conteo por defecto mediante una preferencia nativa local con fallback `false`.
- Solo se incluyen despues de un consentimiento explicito en Ajustes con advertencia de falsos positivos; retirarlos posteriormente exige PIN.
- No agregar WhatsApp al catalogo de limites por app ni enviar mensajes, texto visible o enlaces al backend.
- Android se entrega mediante compilacion local y rotacion exclusiva de `artifacts/apk/current/Clean4Jesus-current.apk` y `artifacts/apk/previous/Clean4Jesus-previous.apk`. No crear PR ni ejecutar EAS/GitHub Actions para entregar APK Android.
- Regla permanente de almacenamiento (18 de septiembre de 2026): no guardar codigo, APK, IPA, builds ni artefactos de Clean4Jesus en OneDrive. El repositorio activo y fuente de verdad local es `C:\\Users\\millo\\Desktop\\Clean4Jesus`; `C:\\c4j` se usa solo como ruta corta de trabajo/compilacion. Los APK entregables deben reemplazar exclusivamente `C:\\Users\\millo\\Desktop\\Clean4Jesus\\artifacts\\apk\\current\\Clean4Jesus-current.apk` y rotar el anterior a `...\\previous\\Clean4Jesus-previous.apk`.

## Escudo

- El toggle actual persiste estado local con AsyncStorage.
- Desde 1.2.0 existe una primera capa Android `VpnService` para DNS local. Desde 1.2.6 la base preferida es Cloudflare Family (`1.1.1.3`) para bloquear adulto sin forzar comentarios de YouTube fuera por modo restringido.
- La UI debe decir claramente si el modulo nativo esta pendiente.
- El escudo es la compuerta principal del producto: no abrir el resto de la app si no esta activo.
- La activacion debe guardar `shieldState` y `shieldEnabled`.
- Expo Go sirve para probar UI, habitos, devocional y navegacion. Para VPN, Accessibility Service y bloqueo real se necesita development build nativa.
- El proyecto fue bajado a Expo SDK 54 porque el celular del usuario instala Expo Go 54.0.8. No subir SDK sin confirmar compatibilidad de Expo Go o pasar a development build.
- Para el bloqueo nativo Android, seguir `docs/ANDROID-BLOQUEO-NATIVO.md`. No prometer cierre forzado real de apps sin root/device-owner; implementar sacar al usuario de la app bloqueada y mostrar interrupcion.
- Development build Android configurado con `expo-dev-client`, package `com.clean4jesus.app` y perfiles EAS en `eas.json`.
- Desde que existe `android/`, no volver a ignorar esa carpeta: ahi viviran `VpnService`, Accessibility Service y permisos nativos.

## Proteccion De Apps

- Refugio 2.0 puede sumar reglas por app sin romper el checkpoint 1.2.7: primero UI y reglas locales; despues cambios nativos controlados.
- La primera version de Proteccion de apps solo debe actuar sobre navegadores y redes sociales ya monitoreados por Accesibilidad. No ampliar a bancos, YouTube ni apps sensibles.
- Las reglas por app se guardan localmente y se sincronizan al servicio nativo con SharedPreferences. No requieren backend.
- Bloqueo total: al abrir una app marcada como vulnerable, mostrar la pantalla de interrupcion con motivo claro.
- Limite diario: usar conteo local aproximado mientras Accesibilidad esta activa. Para precision de producto futuro, evaluar `UsageStatsManager` y permiso de Acceso de uso.
- No prometer control perfecto de tiempo en pantalla hasta implementar y validar Usage Stats. La version actual es una capa practica y conservadora.
- Si una app queda bloqueada, debe existir una salida supervisada: desbloqueo temporal con PIN de guardian. El PIN idealmente lo guarda una persona de confianza, no el usuario en un momento vulnerable.
- Antes de permitir reglas en Proteccion de apps, debe existir PIN del guardian. No dejar que el usuario cree bloqueos sin una salida supervisada ya configurada.
- En la UI de Proteccion de apps, endurecer una regla no pide PIN; liberar una app si pide PIN. Ejemplos: Libre -> Bloquear no pide PIN; Bloqueada -> Libre pide PIN; Limitar -> Libre pide PIN; cambiar minutos dentro de Limitar no pide PIN, aunque suba de 30 min a 120 min.
- Si una accion de la UI cambia la regla de forma persistente, nombrarla como tal. No llamar "desbloquear" a una accion que en realidad pasa de bloqueo total a limite diario.
- El desbloqueo de 15 minutos se reserva para apps que el usuario bloqueo deliberadamente mediante Proteccion de apps; nunca se aplica automaticamente a una deteccion de contenido visible.
- Si el PIN confirma un falso positivo de contenido, permitir solo la huella local exacta de ese incidente durante 20 segundos. El Refugio sigue activo y cualquier contenido distinto vuelve a evaluarse.
- Las palabras sensibles deben coincidir por tokens completos, no como subcadenas dentro de otras palabras ni al unir limites visuales. Casos inocuos como `adultos`, `seguros` + `excursiones` no deben activar `adult` o `sex`.
- No crear aprendizaje automatico global con texto capturado. Los falsos positivos se corrigen localmente con huellas no reversibles; cualquier mejora compartida futura debe usar reglas revisadas y telemetria agregada sin texto, URL ni historial.
- Decision de producto del 25 de julio de 2026: `InterruptionActivity` permite capturas y grabacion de la interrupcion para documentar falsos positivos y compartir evidencia de QA. La pantalla advierte que una imagen personal puede quedar incluida. Al desplegar el panel del PIN, la Activity activa `FLAG_SECURE`; al cancelarlo o volver a la interrupcion, lo retira. No dejar el PIN capturable ni volver a bloquear las capturas de toda la interrupcion sin revision explicita de Producto y Privacidad.
- Las apps limitadas deben mostrar tiempo usado y tiempo restante del dia de forma visible. La version actual usa el conteo local aproximado de Accesibilidad; no venderlo como precision perfecta hasta evaluar UsageStatsManager.

## Habitos

- Las rachas dependen de la ultima fecha marcada.
- Marcar dos veces el mismo dia no debe duplicar racha.
- Marcar hoy y manana debe sumar 2.
- Saltar un dia debe reiniciar la racha diaria.
- Mantener tests unitarios para esta logica.

## Devocional

- El contenido debe sonar pastoral, personal y esperanzador.
- Cada pantalla debe tener un CTA claro: marcar lectura, activar escudo, marcar habitos.
- Si se amplia contenido, mantener estructura consistente y evitar textos superficiales.
- Desde el cierre del escudo 1.2.7, Palabra es el siguiente modulo principal: debe enfocarse en devocional diario, racha de lectura, oracion guiada y una practica concreta, sin mezclarlo con bloqueo tecnico.
- Los planes devocionales son local-first hasta que exista login. Deben guardar inscripcion y progreso en AsyncStorage, con estructura pensada para migrar a Supabase.
- Palabra debe soportar contenido escrito por el equipo, autores invitados o IA asistida, pero todo contenido publicado debe tener revision humana/editorial.
- Biblia completa no es prioridad del MVP. Primero usar referencias y versiculos seleccionados; si se agrega Biblia completa, validar licencia/traduccion antes de incluir texto.
- En planes devocionales, cada dia debe sentirse como lectura de 2-3 minutos: no textos superficiales. Debe incluir referencia biblica, reflexion cristocentrica sustanciosa, pregunta de aplicacion, oracion y practica concreta.
- Para Nueva Traduccion Viviente, usar referencias biblicas y etiqueta de lectura base; no copiar bloques extensos de texto NTV en el codigo sin validar permiso/licencia y credito legal para produccion.
- La UX de planes no debe mostrar los 7 devocionales completos en una sola pantalla. El plan debe tener portada/descripción, inscripción, checklist de días y una pantalla individual de lectura por día con CTA final para marcar terminado y volver al plan.
- Checkpoint Palabra/planes del 30 de junio de 2026: queda estable la arquitectura de planes local-first con portada, hilo conductor, inscripción, checklist, lectura individual por día, fecha local y CTA final. No volver a mostrar todos los devocionales completos dentro del detalle del plan.
- Checkpoint cierre del 30 de junio de 2026: Palabra/planes queda aprobado para prueba en APK debug/dev-client, con Refugio congelado sin cambios y politica de dos APKs activa.
- Checkpoint del 9 de julio de 2026, version 1.2.12: la base de notificaciones de Palabra queda aprobada. Mantener small icon Android, permiso del sistema, preview de recordatorio y limpieza de respuesta vieja al abrir desde notificacion.
- Checkpoint del 13 de julio de 2026, version 1.2.15: el footer persistente vuelve a quedar estable despues de la regresion visual introducida por motion en `1.2.14`. Mantener el footer con `safe area` manual y no volver a tocar su base sin prueba real en Android.
- Checkpoint del 13 de julio de 2026, version 1.2.16: la capa de motion queda aprobada solo con padding inferior dinamico por ruta y loading contextual dentro de tabs/planes. No volver a usar `paddingBottom` fijo global para convivir con el footer persistente.
- El rollback visual intentado en `1.2.17` no quedo aceptado por producto. Aunque se quitaron animaciones, la visual siguio rota: footer flotante mal distribuido, labels pegados, cards cortadas y textos truncados como `Ver pla`. No tomar `1.2.17` como checkpoint sano.
- Checkpoint del 14 de julio de 2026, version `1.2.18`: restaura la navegacion inferior como barra fija de ancho completo con cuatro columnas legibles y recupera el ritmo vertical de Palabra. Esta visual fue aprobada antes del APK y queda protegida por prueba E2E; no volver a convertir el footer en una capsula flotante ni a cambiar su distribucion sin previews aprobados y prueba real en Android.
- Checkpoint del 14 de julio de 2026, version `1.2.19`: se retira toda animacion ejecutable despues de las regresiones de motion. El footer usa una unica altura compartida entre barra y pantallas, y Planes/Comunidad tienen pruebas E2E contra texto truncado, columnas comprimidas y contenido escondido. No introducir animaciones ni cambiar la navegacion inferior sin una prueba Android real y una aprobacion visual explicita.
- Checkpoint del 14 de julio de 2026, version `1.2.20`: footer reconstruido con cuatro columnas de ancho explicito y labels contenidos; Planes pasa a un catalogo editorial de filas para evitar bloques repetidos o apiñados. No volver a usar una distribucion solo con `flex: 1` ni capsulas flotantes para el footer; cualquier cambio debe conservar la prueba de limites por columna y previews moviles aprobados.
- Checkpoint del 14 de julio de 2026, version `1.2.21`: el catalogo de Planes no puede depender de una fila flexible para repartir arte y texto porque Android puede reordenarla. Mantener arte anclado de forma absoluta, carril de texto reservado y prueba E2E de no solapamiento entre titulo e ilustracion.
- Checkpoint del 14 de julio de 2026, version `1.2.22`: los planes deben diferenciarse a primera vista por tono, borde, guia lateral y accion; no volver a mostrarlos como una lista monocroma de textos e imagenes intercambiables.

## Comunidad y login

- Comunidad requiere backend. Preferencia del stack: Supabase Auth + Postgres + RLS.
- Decision de producto del 19 de julio de 2026: los metodos de acceso son Google OAuth y correo con contrasena. No mostrar ni configurar Apple Login por ahora; el soporte futuro de iOS no depende de ofrecer ese proveedor.
- No guardar testimonios/comunidad solo en AsyncStorage si hay login real.
- Comunidad debe tener moderacion, reportes y lenguaje de apoyo, no de juicio.
- Inicio de fase 1.3 el 14 de julio de 2026: Supabase Auth, perfiles, publicaciones, apoyo en oracion, comentarios y reportes viven en modulos separados. No volver a perfiles falsos cuando falte backend; mostrar un estado honesto de configuracion pendiente.
- Toda tabla expuesta en `public` debe tener RLS habilitado y una prueba que lo verifique. Ninguna politica comunitaria puede confiar solo en validacion del cliente.
- La app movil solo recibe `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Nunca incluir `service_role`, secret key, password de base de datos ni token administrativo en Expo, Git o APK.
- El correo del usuario es privado y no se incluye en consultas del feed. El perfil publico se limita a nombre visible, ciudad opcional, biografia opcional, avatar y racha publica cuando aplique.
- Desde el 18 de julio de 2026 existe `runtime_gates` en Supabase para bloquear APKs incompatibles desde servidor. Cualquier subida del minimo soportado debe hacerse solo despues de probar el APK nuevo; no usar version gate para cambios cosmeticos o experimentales.
- El escudo, historial de bloqueo y progreso de Palabra siguen local-first. Crear una cuenta no debe subir historial sensible ni actividad de navegacion a Supabase.
- Reportar contenido es parte obligatoria del MVP comunitario. La moderacion administrativa y rate limiting son requisitos antes de abrir Comunidad al publico general.
- Conectar o modificar Supabase no autoriza cambios en footer, Planes ni Refugio; los checkpoints 1.2.24 permanecen congelados.
- Checkpoint de arquitectura `1.3.1` del 14 de julio de 2026: las sesiones moviles usan SecureStore y PKCE; confirmacion y recuperacion vuelven por `clean4jesus://auth/callback`; no regresar tokens a AsyncStorage salvo la migracion automatica de valores antiguos.
- La racha limpia es informacion sensible y permanece local. El rol `authenticated` no puede leer ni modificar `clean_streak` en Supabase.
- Usar grants por columna ademas de RLS. Un usuario no puede modificar `status`, `clean_streak` ni otros campos controlados por el sistema aunque altere el APK.
- Toda operacion que requiera `service_role`, como eliminar cuentas o moderar, vive en una Edge Function. La clave administrativa nunca entra en `src`, `app`, variables `EXPO_PUBLIC_*` ni APK.
- Antes de beta comunitaria son obligatorios SMTP propio, CAPTCHA, limites de Auth, moderacion operativa y la prueba real `npm run test:supabase:security` con dos usuarios temporales.
- Checkpoint Supabase `1.3.1` del 14 de julio de 2026: proyecto `moqlovsxklxcpihvheyc` desplegado en la organizacion `Emmanuel Lopez`; migraciones, Edge Function `delete-account`, asesores y prueba adversarial remota aprobados. No reemplazar el proyecto ni repetir la conexion sin una migracion o incidente documentado.
- Los proyectos Supabase ajenos a Clean4Jesus, incluido `Learning path TAAG Project`, no se modifican ni eliminan durante tareas de esta app.
- Checkpoint de seguridad `1.3.3` del 14 de julio de 2026: recuperacion ligada al evento real de Supabase, sesiones tolerantes a red, borrado con reautenticacion en servidor, RLS para identidades eliminadas y moderacion concurrente quedan aprobados por QA local y remoto. No simplificar estos contratos ni confiar nuevamente en validaciones exclusivas del cliente.
- En Ajustes, un perfil que no pudo cargarse no se trata como un perfil vacio: mostrar error con reintento y bloquear la edicion hasta recuperar datos confiables.
- La eliminacion de cuenta debe tener exclusion mutua inmediata en cliente, ademas del estado visual, para que dos pulsaciones del mismo frame no invoquen dos veces la Edge Function.
- El copy de eliminacion no promete anonimato total: los registros de moderacion pueden conservar copias de contenido, identificadores y decisiones de seguridad aunque desaparezca el perfil publico.
- Tras registro o intento de ingreso sin confirmar, mantener un estado visible con el correo destino, indicar que el enlace debe abrirse en este dispositivo y mostrar el resultado del reenvio dentro de la pantalla.
- Para operaciones y RLS sensibles no basta con que `auth.users` exista: validar tambien el `session_id` contra `auth.sessions`, porque un JWT revocado puede seguir criptograficamente vigente hasta `exp`.
- Una prueba de seguridad debe respetar el mismo minimo privilegio que exige al producto: el reportante crea el reporte, pero solo el rol administrativo verifica snapshots internos.
- No ejecutar `npm audit fix --force` dentro de un parche funcional: actualmente propone subir Expo de SDK 54 a 57. Tratar dependencias transitivas en una actualizacion de plataforma separada y probada.
- CAPTCHA de Auth usa Cloudflare Turnstile dentro de una pagina HTTPS en WebView y protege ingreso, registro y recuperacion. Mantener `EXPO_PUBLIC_AUTH_CAPTCHA_ENABLED=false` hasta que `verify.clean4jesus.com`, la site key publica y el secret de Supabase esten listos; nunca poner el secret en Expo ni en la pagina del reto.
- Activacion operativa de Turnstile: el cliente ya usa `EXPO_PUBLIC_TURNSTILE_SITE_KEY`, pero el secret del servidor vive solo en la terminal y se empuja con `npm run supabase:auth:push`, que exige `SUPABASE_AUTH_CAPTCHA_SECRET`. Nunca guardar ese secret en `.env.local`, `EXPO_PUBLIC_*` ni Git.
- La consola de moderacion vive separada en `moderation-console/` y usa solo URL + publishable key. La base exige rol privado activo antes de exigir MFA TOTP `aal2`; no devolver `moderator_mfa_required` a usuarios sin rol.
- Checkpoint de moderacion del 16 de julio de 2026: RPC v2 con MFA, revocacion de RPC antiguos, Edge Function actualizada, primera cuenta Emmanuel como `admin`, lint remoto limpio y pruebas adversariales remotas aprobadas. La consola esta publicada y verificada en `https://moderation.clean4jesus.com`; no mezclarla con el APK ni introducir claves administrativas en su bundle publico.
- La consola de moderacion esta protegida por el mismo Turnstile HTTPS de `verify.clean4jesus.com`. Toda operacion de Auth desde la consola, incluido ingreso y recuperacion de contrasena, debe enviar `captchaToken`; no desactivar CAPTCHA para resolver errores de correo. En Windows con Node 24, `scripts/push-auth-captcha.mjs` usa `cmd.exe` para evitar `spawn EINVAL`.
- Si un administrador abandona el enrolamiento MFA antes de verificar TOTP, la consola elimina unicamente el factor incompleto con nombre `Consola Clean4Jesus` y crea uno nuevo. Nunca eliminar factores MFA verificados ni factores de otro nombre automaticamente.

## Figma + Composio

- Composio MCP esta configurado y Figma aparece como conexion activa.
- Para leer disenos reales de Figma se necesita al menos una URL de archivo, `file_key`, `team_id` o `project_id`.
- No inventar que se importo un diseno de Figma si no se leyo un archivo real.
- Flujo correcto con Composio:
  1. `FIGMA_DISCOVER_FIGMA_RESOURCES` con URL o ID.
  2. `FIGMA_GET_FILE_JSON` con `depth` bajo.
  3. `FIGMA_GET_FILE_NODES` para frames concretos.
  4. Aplicar tokens/jerarquia visual a React Native.

## QA Obligatorio

Antes de decir que esta listo, ejecutar:

```bash
npx tsc --noEmit
npm run test:unit
npm run test:e2e
npx expo export --platform web --clear
```

Para pruebas en celular, seguir `docs/TESTING-CELULAR.md`.

## Red Team Antes De APK

- Antes de lanzar cualquier APK, desplegar dos revisiones adversariales separadas:
  - Subagente 1: Android/nativo/permisos/build. Debe intentar romper VPN, Accesibilidad, pantalla de interrupcion, allowlists, bancos/YouTube y empaquetado.
  - Subagente 2: UX/producto/regresion/datos. Debe intentar encontrar confusion de usuario, estados falsos, persistencia rota, textos engañosos, pantallas sin salida o regresiones de checkpoints.
- Los subagentes deben actuar como revisores adversariales, no como implementadores: buscar fallos, riesgos y contradicciones con estas directivas.
- Antes de generar el APK, responder a cada hallazgo con una decision: corregido, aceptado con razon, o falso positivo con evidencia.
- Si un hallazgo toca el checkpoint congelado del Refugio 1.2.7, no aplicar cambios automaticos. Primero justificar por que es necesario y limitar el cambio al minimo.
- No usar el APK como prueba de descubrimiento inicial. Primero red team, luego QA obligatorio, luego build.

## Builds Y Pantallazos

- Antes de lanzar cualquier build nuevo, mostrar primero pantallazos o previews de las pantallas afectadas.
- No pedir build a ciegas si el cambio es visual, de layout, de tipografia o de jerarquia.
- Si el usuario quiere ver "como se veria todo", preparar primero capturas o renders de las pantallas principales y luego lanzar el build.
- Si el cambio toca el look and feel completo, validar primero la pantalla de ingreso, la home, Camino, Habitos y Perfil como set minimo.
- Cuando el cambio sea pequeno y no afecte UI, se puede omitir preview visual y pasar directo a verificacion tecnica.
- Regla vigente de entrega Android: cada pedido de APK entrega una **APK standalone release local**, sin Metro ni QR, generada desde `C:\\Users\\millo\\Desktop\\Clean4Jesus` con `npm run build:android:local`.
- Android no usa EAS. EAS/TestFlight se reserva exclusivamente para iOS y solo con autorización explícita para una candidata ya verificada.
- `assembleDebug`, `npm run dev-client` y `npm run dev-client:tunnel` son herramientas de depuración explícita; nunca son el flujo de entrega, nunca se incluyen como requisito para abrir el APK y no sustituyen una APK standalone.
- Toda entrega de APK local debe indicar la ruta canónica `artifacts/apk/current/Clean4Jesus-current.apk`, sin instrucciones de Metro ni QR.
- Politica de APKs locales: no acumular builds. Mantener maximo dos APKs en `artifacts/apk`: `current/Clean4Jesus-current.apk` y `previous/Clean4Jesus-previous.apk`. En cada build nuevo, mover current a previous, escribir el nuevo current y borrar cualquier otro `.apk` viejo.
- Al cerrar una sesion con APK local, verificar que `artifacts/apk` tenga exactamente esos dos APKs y que cualquier copia temporal de build, como `C:\c4j`, pueda borrarse si el APK ya fue copiado.

## Aprendizajes De Errores Previos

- No usar `localhost` sin puerto; Expo web debe abrirse con puerto explicito.
- En Windows, preferir `npm.cmd`/`npx.cmd` si PowerShell bloquea `npm.ps1`.
- Si Expo queda "cargando", comprobar listener de puerto y log antes de cambiar codigo.
- NativeWind puede romper web si se fuerza color scheme con dark mode tipo `media`; mantener `darkMode: "class"` y bootstrap controlado.
- No dejar UI con caracteres corruptos; eso degrada la confianza del usuario.
- No prometer servidor vivo si el proceso no queda escuchando. Verificar con HTTP 200 o usar una terminal visible.
- En Google Pixel 9, probar que ningun texto se corte en tabs, header, hero card y estado del escudo. Usar `flexShrink`, labels cortos, scroll con padding inferior amplio y componentes compactos.
- El PIN debe verse en Android: no confiar solo en `secureTextEntry`; usar color de texto oscuro sobre inputs claros y dots visibles. Al crear PIN desde activar escudo, debe guardar PIN, activar estado local y volver a tabs.
- El refugio solo cuenta como realmente activo cuando `enabled` y `setupComplete` estan en true; no debe abrir tabs por un estado viejo o parcial guardado en AsyncStorage.
- El flujo de activacion debe mostrar pasos claros y requerir confirmacion manual despues de configurar DNS privado y accesibilidad.
- Para bloqueo web inmediato en Pixel 9, guiar Private DNS con `family.cloudflare-dns.com`. Evitar `family-filter-dns.cleanbrowsing.org` por defecto porque puede forzar YouTube Restricted Mode y ocultar comentarios.
- La pantalla personalizada de bloqueo en Chrome no sale del DNS; depende de Accessibility Service. Ser honesto: puede sacar al usuario de Chrome y mostrar Clean4Jesus, no matar procesos ni inyectar HTML en HTTPS.
- La app debe decir explicitamente que no sube historial ni lee mensajes; la proteccion es local en el dispositivo.
- Cuando se amplie la cobertura de sitios adultos, usar una lista mantenible de hosts conocidos y senales de busqueda, no solo palabras sueltas como `xxx`.
- Mantener una exclusion minima para apps que no deben tocarse, especialmente YouTube y apps bancarias como Nubank.
- El bloqueador por accesibilidad queda acotado a navegadores y redes sociales; no debe tocar apps bancarias ni medios confiables.
- Los avisos automaticos de permisos solo deben mostrarse en Android nativo; en web y tests e2e pueden romper la carga o crear falsos fallos.
- El aviso de accesibilidad debe sonar humano y pastoral: explicar por que se pide el permiso, que Android mostrara una advertencia normal y que la proteccion sigue siendo local.
- En Playwright + Expo web, evitar `--clear` en el webServer por defecto; hace que el bundle frio tarde demasiado y puede falsear los smoke tests.
- El roadmap vivo del proyecto debe mantenerse en `docs/ROADMAP-CLEAN4JESUS-2026-06-15.md` y actualizarse al cerrar hitos grandes.
- Antes de iniciar cualquier tarea, leer primero estas directivas y el roadmap vivo; no tocar codigo ni docs sin esa lectura previa.
- Si algo ya funciona y no esta en el pedido actual, no modificarlo. La estabilidad tiene prioridad sobre cambios cosméticos o "aprovechar" para refactorizar.
- Tratar cada avance que funcione como un checkpoint: se documenta, se conserva y no se pisa en sesiones posteriores salvo que el usuario lo pida de forma explicita.
- Cuando aparezca un nuevo falso positivo o exclusion sensible, resolverlo por criterio y allowlist, no con excepciones aisladas improvisadas.
- La allowlist debe pensar por categoria: servicios financieros, medios confiables y apps de sistema sensibles primero; luego aplicar heuristicas de riesgo sobre contenido adulto.
- El bloqueo por accesibilidad debe cubrir Chrome, Telegram, TikTok y apps similares cuando el texto accesible exponga senales adultas.
- Las apps bancarias y servicios sensibles deben ir en una allowlist amplia para reducir falsos positivos y evitar que el usuario vea alertas innecesarias.

- YouTube y sus variantes quedan dentro de la categoria de medios confiables y no deben bloquearse por comentarios ni por analisis agresivo si el paquete es confiable.
- "Cerrar app bloqueada" es una salida best-effort: enviar Back/Home para sacar la app del frente, no terminar procesos como root.
- Para este reset, evitar cards gigantes y titulares excesivos; la version ganadora se siente mas calmada, mas sofisticada y mas compacta.
- Al iniciar cualquier nueva tarea, leer primero esta directiva y tambien el roadmap vivo antes de tocar codigo, docs o builds.
- Si una indicacion del usuario contradice una mejor practica clara, proponer la mejora con respeto y explicar por que conviene; no seguir ciegamente una instruccion que empeore UX, seguridad o mantenibilidad.
- Al cerrar sesion, limpiar automaticamente todo lo temporal y regenerable del proyecto: previews, artefactos, caches de build, capturas viejas y archivos intermedios que no aporten valor al siguiente turno.
- Mantener una carpeta `tmp/` para material transitorio entre sesiones cuando haga falta; todo lo que viva ahi debe ser efimero y quedar fuera del camino principal del proyecto.
- Cada sesion debe dejar aprendizaje nuevo escrito aqui: decisiones de UX, problemas resueltos, limites tecnicos y atajos validos para no repetir errores.
- El QR correcto para probar en el telefono es el que imprime `npm run dev-client` o `npm run dev-client:tunnel` en una terminal normal, no el QR de la pagina del build de EAS.
- Si el telefono intenta conectar a `127.0.0.1` o `localhost`, casi siempre se esta usando un QR viejo, un servidor duplicado o una URL de development build equivocada; cerrar servidores extra y volver a generar el QR.
- Para evitar confusion, dejar un solo Metro/dev client activo por sesion y usar tunnel si la red local o el puerto 8081 generan conflictos.
- Al cerrar sesion, borrar tambien QR temporales, screenshots de preview y artefactos regenerables que solo sirvieron para validacion de esa ronda.
- En Android, `Alert.alert` solo es buena idea para 3 acciones maximo; cualquier confirmacion final importante debe vivir en la pantalla, no escondida como cuarto boton.
- Antes de pedir un nuevo build, comprobar en el flujo real del telefono que el boton final de confirmacion este visible y que el estado pase de preparado a activo.
- La pantalla de interrupcion debe explicar el motivo del bloqueo con una frase concreta basada en el disparador detectado, no solo un mensaje espiritual generico.
- El servicio de accesibilidad debe enviar el motivo al `InterruptionActivity` para que el usuario entienda si fue una busqueda, un dominio o una senal sensible.
- La pantalla de interrupcion nativa debe lanzarse inmediatamente al detectar la senal y no despues de mandar Home; si se manda Home antes, la interrupcion se oculta y el usuario la ve solo al volver desde recientes.
- `InterruptionActivity` debe usar una estetica nueva, limpia y calma, con fondo claro, cards compactas, tipografia distinta al resto del sistema viejo y el logo correctamente centrado.
- El boton "Cerrar app bloqueada" sigue siendo best-effort, pero debe vivir como accion manual dentro de la pantalla de interrupcion, no como paso automatico previo a mostrarla.
- En Android nativo, usar `setShowWhenLocked` y `setTurnScreenOn` en la pantalla de interrupcion cuando el flujo necesite sentirse inmediato.
- El bloqueo debe decidir por criterios, no por casos sueltos: primero confiar en una allowlist por categoria (bancos, YouTube y servicios sensibles), luego evaluar apps observadas por riesgo, y solo bloquear cuando haya senales claras de contenido adulto.
- Cuando aparezca una exclusion nueva, documentar el criterio que la justifica; no crear excepciones aisladas sin una razon de producto.
- Cada version del bloqueo debe conservar lo que ya funciona y registrar el nuevo cambio como checkpoint versionado; no reescribir el comportamiento estable salvo que el usuario lo pida.
- La version 1.1.1 debe dejar como regla que el bloqueo viva solo en navegadores y redes sociales; si el usuario abre Nubank o YouTube, la app no debe interferir.
- Desde la version 1.1.2, esa regla debe existir tambien en el XML nativo del Accessibility Service con `android:packageNames`; no basta con filtrar en Kotlin.
- No declarar permisos sensibles que no se usen. Si la interrupcion es una Activity nativa, no pedir `SYSTEM_ALERT_WINDOW`.
- Evitar `flagRetrieveInteractiveWindows` salvo que exista una razon tecnica demostrada; aumenta la huella percibida del servicio.
- YouTube queda como checkpoint funcional desde 1.1.2: comentarios visibles y fuera del alcance del bloqueador. No tocarlo salvo que el usuario pida especificamente trabajar YouTube.
- Para apps bancarias, si el banco bloquea cualquier servicio de accesibilidad activo, no insistir con allowlists. Usar Modo banca: guiar al usuario a pausar Clean4Jesus en Accesibilidad, usar el banco y reactivar la proteccion.
- Modo banca debe ser por categoria, no por Nubank: aplica a bancos, billeteras y apps financieras que tengan politicas agresivas contra accesibilidad.
- Modo banca dentro de la app tiene demasiada friccion para transferencias rapidas; la arquitectura preferida es un atajo del sistema para pausar/reactivar accesibilidad sin abrir Clean4Jesus primero.
- Android permite que el propio AccessibilityService se desactive con `disableSelf()`, pero el encendido lo dispara el usuario desde Ajustes o atajos de accesibilidad del sistema. No prometer reactivacion automatica invisible.
- Para banca, priorizar un flujo de baja friccion: ensenar a configurar el atajo de accesibilidad de Android y/o crear un acceso rapido/Quick Settings tile que pause Clean4Jesus antes de abrir bancos.
- La accesibilidad no usa popup runtime como camara/ubicacion. La app puede mostrar un modal educativo y abrir Ajustes, pero Android exige confirmacion del usuario en la pantalla de accesibilidad.
- Arquitectura elegida para banca: dos capas. VPN/DNS debe ser el escudo base; Accesibilidad solo es la capa de interrupcion visual para navegadores/redes. Si Accesibilidad se pausa por banca, VPN/DNS debe seguir protegiendo.
- Desde 1.2.1 el onboarding del refugio debe invocar la VPN local; no esconder la activacion VPN solo en Ajustes, porque el usuario espera el permiso durante la configuracion inicial.
- Nubank no se arregla solamente activando VPN si Accesibilidad sigue activa. La VPN es la capa base; el conflicto bancario existe mientras el servicio de accesibilidad siga encendido.
- Desde 1.2.2 el modo banca debe intentar pausar la capa de Accesibilidad con `disableSelf()` y dejar VPN local activa. Esta es la forma practica de entrar a bancos sin desmontar el escudo base.
- La UI del refugio debe mostrar checks por capa: PIN, VPN local, DNS y Accesibilidad. No volver a mostrar 100% si alguna capa esta pendiente.
- No tocar el servicio de Accesibilidad ni su XML cuando se trabaje en VPN/DNS, salvo que el usuario pida explicitamente cambiar la pantalla de interrupcion o reglas de redes/navegadores.
- Cuando el bloqueo detecte una senal adulta, debe intentar sacar la app bloqueada del frente antes de mostrar la interrupcion, dejando el bloqueo como salida best-effort sin matar procesos.
- La salida best-effort no debe ejecutar `HOME` despues de lanzar `InterruptionActivity`; primero cerrar/sacar la app bloqueada y luego abrir la pantalla de interrupcion para que quede visible.
- Para builds locales en Windows, construir desde una ruta corta en `C:\\c4j` y usar JDK 17; no tocar el codigo solo por el entorno.
- Para APKs locales de prueba, la fuente de verdad es `C:\\Users\\millo\\Desktop\\Clean4Jesus`. `C:\\c4j` solo es una copia temporal corta si Gradle la necesita; la entrega normal es standalone release mediante `npm run build:android:local`, no `assembleDebug` ni QR.
- La allowlist sensible debe cubrir prefijos reales de paquetes confiables, no solo coincidencias sueltas de nombre. YouTube y Nubank deben quedar exentos por categoria y por prefijo estable cuando corresponda.
- En Android, el launcher usa adaptive icons y recorta con mascara distinta segun fabricante. No calibrar el icono para un Pixel especifico: usar fondo full-bleed separado y `foreground` transparente centrado dentro de zona segura conservadora. Para este logo, el simbolo debe ocupar aprox. 49-55% del lienzo de 1024px, no 60-65%, para que circulo, squircle y rounded-square no lo corten ni lo vean pegado.
- YouTube como checkpoint tambien depende del DNS: CleanBrowsing Family puede forzar YouTube Restricted Mode y ocultar comentarios. La correccion preferida es Cloudflare Family como DNS base, manteniendo Accesibilidad como en el checkpoint probado.
- Desde 1.2.7, DNS privado manual no es parte del flujo principal. La activacion normal del refugio son tres capas: PIN, VPN local y Accesibilidad. DNS privado queda solo en Ajustes avanzados con disclaimer porque puede afectar datos moviles o YouTube.
- Checkpoint congelado: el 30 de junio de 2026, version 1.2.7, el escudo/refugio queda como se necesita: bloqueo funcionando, pantalla de interrupcion funcionando, YouTube y bancos sin interferencia, flujo principal sin DNS privado obligatorio. No cambiar logica nativa, reglas de bloqueo, VPN, Accesibilidad, pantalla de interrupcion ni allowlists salvo instruccion explicita del usuario.
- Modo banca dentro de Ajustes se elimina del producto visible desde este checkpoint porque ya no se necesita en el flujo actual. Si vuelve el problema bancario, investigar primero sin reabrir esa UI.
- Antes de entregar un APK al usuario, correr preflight de producto: dos revisiones adversariales, QA obligatorio, recorrido funcional minimo de la pantalla tocada y luego build. El APK es para probar valor, no para descubrir errores obvios de semantica o salida.
- Si cambia Proteccion de apps, revisar siempre tres cosas antes del build: salida supervisada con PIN ya configurado, copy que describa el efecto real de cada accion, y estado "listo" que signifique aplicado en Android y no solo guardado localmente.
- Para notificaciones en Android, crear primero el notification channel y despues pedir el permiso. No disparar `requestPermissionsAsync()` antes de esa secuencia.
- Si la prueba de notificaciones es local al mismo dispositivo, llamarla `notificacion de prueba` o `prueba local`; no venderla como push real hasta tener token, backend y envio remoto.
- Cuando una pantalla abra ajustes del sistema para permisos, al volver debe refrescar el estado visible en foco. No mostrar `Permitido` o `Lista` con datos viejos.
- El permiso de notificaciones no debe interferir con el checkpoint congelado del Refugio. Si se pide automaticamente, debe ocurrir ya dentro de la zona principal de la app y no durante el gate tecnico del escudo.
- Si se usa `getLastNotificationResponseAsync()` para deep links de notificaciones, limpiar la ultima respuesta despues de navegar; si no, una respuesta vieja puede reabrir rutas al siguiente arranque.
- El small icon de Android para notificaciones debe ser un asset monocromo dedicado, no el launcher icon completo. Validar siempre `app.json`, `AndroidManifest.xml` y el drawable nativo juntos.
- El proyecto debe tener siempre un `README.md` util y actualizado; sin eso no se considera un repo profesional ni listo para handoff.
- Antes de cualquier build o release, sincronizar version en `package.json`, `app.json`, version visible en UI y `android/app/build.gradle`. No volver a dejar fuentes desalineadas.
- El PIN del guardian no debe vivir en texto plano dentro de AsyncStorage. La politica vigente es hash SHA-256 + almacenamiento seguro local y sincronizacion nativa del hash, no del valor en claro.
- Los QR PNG y otros artefactos de validacion no se conservan. En `artifacts/` solo deben sobrevivir los dos APKs locales permitidos.
- La profesionalizacion del repo tambien es parte del producto: `.gitignore`, checklist de release, onboarding tecnico y limpieza de temporales no son opcionales.
- Checkpoint de producto en `Palabra` para 2026-07-13, version `1.2.13`: mantener la logica de planes dia por dia, el recordatorio que lleva al dia sugerido y el feed de Comunidad renovado. A partir de aqui, mejorar por capas sin volver a una UX plana o mostrar todos los dias del plan de golpe.
- Checkpoint visual del 13 de julio de 2026, version `1.2.14`: quedan aprobadas las animaciones base de carga, entrada suave y banner de completado del Refugio. Desde aqui, cualquier motion nuevo debe ser calmado, elegante y no invadir el flujo ni tocar el checkpoint funcional del escudo.
- Cierre del 14 de julio de 2026: la fase de animacion se considera fallida a nivel visual. En la proxima sesion la prioridad absoluta es volver al layout previo al motion en Android real y corregir, antes de cualquier feature nueva, estos puntos: `footer/tab bar` fijo y no flotante, labels con espacio correcto, cards y CTAs sin cortes, y encabezados completos como `Ver planes`. No reintroducir motion hasta que ese baseline vuelva a quedar sano.
- Remediacion visual del 14 de julio de 2026, pendiente de aprobacion de producto: el footer debe ser una barra fija a borde completo, con cuatro columnas flexibles y labels de una linea; no una tarjeta flotante. El contenido de cada pantalla reserva un unico padding inferior calculado por `Screen`. La regresion se cubre con `tests/e2e/persistent-tab-bar.spec.ts`, que valida los cuatro destinos, el borde inferior y el CTA `Ver planes` en viewport movil.
- En `Palabra`, las secciones de la vista `Hoy` deben vivir en un contenedor con ritmo vertical explicito; no apilar hero, aplicacion, CTA y planes en un `View` sin `gap`. El texto de reflexion de la home es un extracto corto (maximo cuatro lineas); la lectura larga vive en los planes.
- Resultado real de `1.2.23` en Android: Planes queda aprobado, pero el footer no. No volver a tocar el catalogo de Planes durante esta correccion.
- En Android, no repartir el footer persistente con `flexBasis`/`flexGrow`, `useWindowDimensions`, anchos dinamicos dentro del callback `style` de `Pressable` ni depender de que una prueba web reproduzca Yoga/Fabric. El contenedor ocupa `left: 0` y `right: 0`; sus cuatro destinos se anclan como cuadrantes absolutos contiguos `0-25-50-75%`. Mantener una prueba de contrato que impida restaurar el patron fallido y validar siempre 320, 360, 393 y 412 dp.
- El catalogo de Planes aprobado en `1.2.23` mantiene arte, texto y accion en flujo vertical normal. Ese layout es checkpoint y no debe cambiarse al corregir el footer.
- Checkpoint aprobado en Android real el 14 de julio de 2026, version `1.2.24`: footer fijo de ancho completo con cuatro cuadrantes absolutos contiguos y catalogo de Planes en flujo vertical. No modificar la geometria del footer ni el layout del catalogo sin solicitud explicita y nueva validacion en Android.
- Checkpoint backend `1.3.2` del 14 de julio de 2026: moderacion usa roles, casos y auditoria en esquema `private`; el actor siempre se deriva de `auth.uid()` y nunca llega como identificador confiado desde el cliente.
- Toda accion de moderacion exige version esperada e idempotency key. La evidencia se guarda como snapshot durable y no debe desaparecer al borrar contenido o una cuenta.
- Restaurar contenido requiere rol `admin` y sesion MFA `aal2`; un moderador normal puede reclamar, ocultar o resolver sin accion, pero no restaurar.
- Los dos avisos del Security Advisor sobre RPC `SECURITY DEFINER` de moderacion son excepciones conscientes: mantienen verificacion interna de rol privado y se cubren con pruebas negativas. No reemplazarlos por una `service_role` confiada desde el cliente o por actor IDs enviados por el usuario.
- SMTP propio esta activo y probado. Turnstile esta integrado en ingreso, registro y recuperacion, y el reto HTTPS esta publicado en `https://verify.clean4jesus.com/turnstile/`. Falta probar el cliente compatible en Android y solo despues activar CAPTCHA en Supabase; no habilitarlo antes porque bloquearia clientes antiguos sin WebView/token.
- Footer, Planes y Refugio permanecen congelados durante el trabajo de Supabase 1.3.x; no mezclar cambios backend con retoques visuales.
- Cierre QA `1.3.3` del 14 de julio de 2026: las pruebas locales y remotas aprobaron, pero el red team detecto riesgos preexistentes dentro del checkpoint de Refugio y pendientes de privacidad/moderacion en Comunidad. No generar una candidata APK hasta clasificarlos, corregirlos y repetir el preflight.
- Los conteos de apoyo en oracion no deben exponer la lista de identidades de otros usuarios. La app solo necesita el conteo agregado y saber si el usuario actual ya reacciono.
- `community_prayers` no admite lectura directa desde clientes autenticados. Consumir conteos de oracion y comentarios mediante `get_community_engagement`, que devuelve solo agregados y `prayed_by_me` para la sesion activa.
- No prometer `anonimizacion` cuando se conserva evidencia de moderacion con identificadores pseudonimizados. El copy legal y de producto debe describir honestamente la retencion.
- Un hallazgo adversarial sobre Refugio congelado no autoriza modificarlo automaticamente: documentar el riesgo y solicitar aprobacion explicita para un parche minimo.
- Desde `1.3.4`, los clientes no leen perfiles comunitarios ajenos ni `author_id`; el feed y los comentarios consumen RPC de identidad publica con `owned_by_me` y sin UUID estable.
- Los limites de uso basados en Accesibilidad deben acotar el tiempo entre eventos. Nunca asumir que una app observada sigue al frente durante horas si Android no entrega un evento de salida.
- La VPN local no puede reportarse activa indefinidamente si su DNS no responde: usar upstream familiar secundario y pasar a inactiva tras fallos consecutivos verificables.
- No ampliar `android:packageNames` para corregir medicion de uso: YouTube y banca permanecen fuera del alcance del servicio como checkpoint de privacidad y compatibilidad.
- Checkpoint aprobado `1.3.4` del 15 de julio de 2026: registro, confirmacion, login, perfil y Comunidad real sobre Supabase funcionan correctamente en la APK interna. Conservar las RPC sin UUID, consentimiento explicito, SecureStore/PKCE, RLS, reportes y bloqueos contra carreras; no simplificar estos contratos.
- Una APK debug/dev-client no es autonoma: `npm run dev-client` usa la red local y deja de cargar al salir de esa Wi-Fi. `npm run dev-client:tunnel` permite probar desde otra red solo mientras el PC permanezca encendido, conectado a Internet y con Metro/tunnel abierto. Solo una APK release/produccion funciona sin Metro ni QR.
- Si CMake/Ninja falla en Windows con `Permission denied`, cerrar el daemon y los procesos CMake/Ninja ligados a `C:\c4j`, limpiar exclusivamente caches nativos de esa copia y reconstruir con `--max-workers=1`. Este flujo fue validado para `1.3.4`; evita modificar codigo por un fallo de infraestructura.
- El backlog ejecutivo hacia Play Store vive en `docs/ROADMAP-BETA-PLAYSTORE.md` y su visual compartible en `docs/assets/roadmap-beta-playstore.svg`. Mantenerlo actualizado cuando cambie el estado de beta, Play Store, Turnstile, legal, guardian o pantalla de bloqueo.
- La beta internacional debe contemplar espanol, ingles y frances. No traducir pantallas sueltas de forma manual: usar arquitectura `i18n`, persistir preferencia de idioma y migrar textos por modulos para proteger checkpoints visuales.
- Candidata interna `1.3.6` del 16 de julio de 2026: la Fase 1 de proteccion implementa PIN temporal por paquete, personalizacion local, vinculacion bilateral y alertas privadas. No declararla checkpoint definitivo hasta probarla en Pixel 9 y otro Android.
- Un cambio de PIN existente siempre exige el PIN vigente. El PIN del guardian tiene limite de cinco intentos y pausa de 30 segundos tanto en React Native como en la interrupcion nativa.
- Los permisos temporales nativos usan `SystemClock.elapsedRealtime()` y `BOOT_COUNT`; no volver a usar hora de pared para expiracion porque el usuario puede cambiarla.
- Una alerta de riesgo fallida no consume el cooldown. El servidor reserva el envio, marca entrega solo si Expo acepta al menos un ticket y permite reintento tras dos minutos.
- Las senales de riesgo se purgan tras 24 horas y los registros tecnicos de despacho tras 30 dias. Nunca guardar en ellos palabras, URL, paquete, motivo ni contenido visible.
- La personalizacion de interrupcion se confirma primero en Android y despues en almacenamiento JS; no dejar estados divididos donde Ajustes muestre una imagen que la pantalla nativa no pudo copiar.
- Al cerrar sesion, borrar la credencial nativa y cualquier cola pendiente de alertas antes de permitir que otro usuario use el dispositivo; nunca reutilizar una vinculacion de la cuenta anterior.
- Las alertas de riesgo fallidas deben persistir solo una senal generica e idempotente, con maximo 20 eventos y 24 horas de retencion local. Reintentar al reconectar sin guardar motivo, paquete, texto, URL ni busqueda.
- Checkpoint del 17 de julio de 2026: la excepcion por falso positivo deja de ser una ventana amplia. El PIN solo concede 20 segundos para el incidente exacto confirmado como error; esto protege al usuario en impulso y evita convertir el PIN en un bypass funcional del Refugio.

- Toda cadena visible en español debe conservar tildes, signos y `ñ` reales; no aceptar sustituciones como `Espanol`, `proteccion` o texto con codificación rota. Corregir texto solo en literales visibles, nunca mediante una conversión masiva de archivos que pueda alterar operadores de TypeScript.
- Todo cambio de apariencia debe validarse tanto en modo claro como en modo oscuro y en Android móvil. Antes de un APK, las pruebas visuales deben comprobar que el centro de control, la barra inferior y los textos visibles mantienen contraste, espacio y legibilidad.
- Cierre del 18 de julio de 2026: Ajustes y modo oscuro quedan en revisión, no aprobados. La siguiente sesión debe rediseñar el Centro de control como grupos de acciones claramente separados y resolver contraste, estados, botones y texto en oscuro antes de volver a generar APK. No usar este trabajo parcial como referencia visual aprobada.
- Al cerrar una sesión, detener procesos de build o Metro iniciados por la sesión, conservar solo las dos APK rotativas y eliminar artefactos temporales de validación que ya no se necesiten. Nunca borrar código, documentos de producto, checkpoints ni APKs vigentes por una limpieza.
- En controles críticos de Android, no depender de callbacks de estilo de `Pressable` para fondo, borde, dimensiones o distribución. Usar estilos directos y `android_ripple`, porque la interoperabilidad CSS puede omitir el callback en el APK aunque funcione en web.
- Antes de aprobar cambios de Ajustes o autenticación, comprobar modo claro y oscuro en 320, 360, 393 y 412 dp. La prueba debe verificar límites laterales, altura mínima, separación entre filas y contraste del botón de Google.
- Correccion de tema del 20 de julio de 2026: el cambio claro/oscuro debe actualizar el estado antes de persistirlo y rem montar la pantalla de Ajustes con la preferencia nueva para evitar tarjetas colapsadas durante la transicion. El control visible es un `Switch` accesible; no duplicar su accion con el `Pressable` contenedor.
- La identidad tecnica que Google muestra en el consentimiento OAuth proviene del proyecto OAuth/Supabase, no del boton React Native. Para mostrar `Clean4Jesus` se debe configurar Branding en Google Auth Platform y, si se necesita ocultar el host `*.supabase.co`, aprobar y configurar un dominio personalizado de Supabase. No prometer que un cambio de UI lo puede resolver.
- Checkpoint aprobado `1.3.12` del 20 de julio de 2026: modo oscuro, personalizacion de la pantalla de interrupcion y acceso de Comunidad con Google fueron probados y aprobados por producto. No modificar estas tres areas sin una solicitud explicita y una nueva validacion visual en Android.
- La matriz internacional ahora incluye `es`, `en`, `fr` y `pt` (portugues brasileño inicial). Los textos de interfaz, ajustes, legales y metadatos deben pasar por i18n; no declarar completa la migracion mientras falten los cuerpos de planes/devocionales y mensajes secundarios.
- Las traducciones biblicas, devocionales y legales requieren revision humana antes de beta publica. Un fallback tecnico sirve para no romper la app, pero no sustituye contenido editorial traducido.
- Checkpoint de arquitectura editorial del 21 de julio de 2026: los ocho planes y sus 224 lecturas localizadas ES/EN/FR/PT viven en Supabase, se consumen mediante una RPC paginada y segura, y conservan cache mas fallback local para uso sin conexion. No volver a publicar planes nuevos dentro de una APK como estrategia principal.
- El cliente nunca consulta directamente las tablas editoriales ni contiene credenciales de publicacion. Mantener RLS, permisos directos revocados y acceso publico solo mediante `get_published_devotional_catalog`.
- Inscripciones, dias completados y rachas permanecen locales durante esta fase. No sincronizar progreso espiritual ni datos sensibles a Supabase sin una decision explicita de producto, consentimiento y revision de privacidad.
- Una migracion Supabase ya aplicada es inmutable. Para corregir o ampliar contenido, crear una nueva migracion y aumentar `content_version`; nunca editar silenciosamente la semilla historica.
- Checkpoint editorial del 21 de julio de 2026: el devocional diario tambien vive en Supabase. La app pide solo el contenido correspondiente a la fecha local y al idioma ES/EN/FR/PT, lo valida, lo cachea por dia y conserva un unico respaldo compacto para uso sin conexion.
- Checkpoint de escalado del 21 de julio de 2026: el catalogo de planes y el detalle quedaron separados. La lista usa `get_devotional_plan_catalog`; el cuerpo de un plan se descarga con `get_devotional_plan_detail` al abrirlo y se cachea por idioma. No volver a importar las 224 lecturas desde el runtime movil ni mezclar contenido completo dentro del catalogo.
- El APK interno de aproximadamente 216 MB es un build debug con Expo Dev Client y no representa el peso de Play Store. Para evaluar tamano de usuario, medir un AAB release y sus splits; no atribuir el peso debug al contenido editorial.
- Medicion validada el 21 de julio de 2026: el AAB release optimizado ARM64 de `1.3.13` pesa `34.07 MB` (`32.49 MiB`). El artefacto es solo de medicion porque aun usa firma debug; nunca subirlo a Play Console.
- Para builds release locales en Windows, una junction no resuelve rutas largas de CMake. Usar una copia fisica temporal corta, limpiar la cache de autolinking y verificar que los `projectDir` nativos apunten a esa copia antes de compilar.
- Antes de beta publica, la VPN debe usar un transporte DNS cifrado compatible con la politica de Google Play o contar con una decision de cumplimiento documentada. No presentar UDP/53 como tunel cifrado.
- La puerta de beta externa exige firma release/Play App Signing, legal y Data Safety aprobados, disclosure previo de Accesibilidad/VPN, consentimiento versionado, PIN endurecido, protocolo de crisis operativo y QA en varios fabricantes Android.
- Los clientes no leen directamente `daily_devotionals` ni `daily_devotional_translations`; mantener RLS, permisos directos revocados y acceso anonimo/autenticado solo mediante `get_daily_devotional`.
- Publicar o corregir devocionales diarios exige una migracion nueva y `DAILY_DEVOTIONAL_CONTENT_VERSION` mayor. No volver a empaquetar nuevos devocionales diarios en una APK como estrategia editorial.
- La migracion editorial no autoriza cambios visuales en Palabra ni en Planes. Sus layouts y navegacion continuan congelados; solo cambia la fuente de datos y el comportamiento offline.
- Rescate de 60 segundos: es una accion opcional dentro de la pantalla nativa de interrupcion. Presenta una respiracion guiada de cinco ciclos 4-2-6, no desbloquea la app bloqueada, no pausa VPN/Accesibilidad, no concede PIN y al finalizar devuelve a la pantalla de bloqueo. No guardar texto, URL, paquete ni contenido detectado durante el rescate.
- El rescate debe permanecer disponible como apoyo breve y no como promesa clinica: copy calmado, accesible y centrado en recuperar margen de decision. La accion nunca sustituye a la persona de confianza ni al protocolo de crisis.
- Revision de producto del rescate (23 de julio de 2026): el CTA debe presentarse como una pausa guiada, con copy humano y una tarjeta visual propia; no debe competir con el motivo del bloqueo ni convertir el rescate en un bypass. Validar en Android real antes de declararlo checkpoint.
- Checkpoint aprobado `1.3.13` (23 de julio de 2026): pantalla nativa de interrupción simplificada a dos acciones visibles (`Respirar 60 segundos` y `Cerrar`); `¿Fue un error?` queda como texto clicable que abre el PIN; el motivo usa `¿Por qué lo bloqueamos?`. No tocar el motor de bloqueo, VPN, Accesibilidad, PIN, cierre de app ni personalización sin solicitud explícita.
- Consejo de producto y release (23 de julio de 2026): Sofía Beltrán aprueba una respiración visual sutil en el rescate, con la foto personalizada conservada como elemento principal y sin animación ornamental en la pantalla de bloqueo. Valentina Cruz exige que el cambio permanezca aislado en `InterruptionActivity.kt`; Mateo Vidal exige compile, instalación, bloqueo real, cinco ciclos, retorno sin bypass y pruebas ES/EN/FR/PT en Pixel 9. Samuel Ortega mantiene `NO-GO` para APK hasta contar con preview móvil aprobado y evidencia de dispositivo real.
- Checkpoint de datos y falsos positivos (23 de julio de 2026): se desplegó en Supabase la tabla `public.false_positive_reports` y la Edge Function `report-false-positive`. El cliente solo reporta después de PIN correcto y envía hashes, paquete, huella de regla, idioma, versión y fuente fija; nunca texto, URL, historial, mensajes, capturas, correo o PIN. RLS permanece activo y `anon`/`authenticated` no tienen permisos directos. Esta señal no cambia reglas automáticamente ni crea una lista blanca; cualquier aprendizaje futuro exige revisión humana y publicación versionada. Mantener intactos el bloqueo, VPN, Accesibilidad, PIN, aprobación local de 20 segundos y pantalla nativa aprobada `1.3.13`.
- Revisión humana de falsos positivos (23 de julio de 2026): la consola interna usa `private.false_positive_review_cases` y una auditoría inmutable. Moderadores con MFA pueden reclamar o pedir evidencia; solo administradores con MFA confirman falso positivo o mantienen bloqueo. La decisión nunca altera reglas, allowlists ni el teléfono automáticamente. Cualquier cambio futuro de política debe ser una publicación versionada, probada y aprobada por separado.
- Backup de proyecto aprobado (23 de julio de 2026): el repositorio privado `adminclean4jesus-lang/clean4jesus` queda como respaldo remoto oficial, con la rama `main` sincronizada en el commit `ed5a70d`. En cada cambio relevante, actualizar Git con un commit fechado y un mensaje breve que describa lo realizado, y hacer `push` a `origin/main`. Nunca subir `.env`, claves, credenciales, APKs, AABs, caches ni artefactos temporales; conservarlos solo localmente cuando sean necesarios.
- Cierre de sesion (23 de julio de 2026): se conserva el checkpoint de backup remoto y se prepara el siguiente gran frente del roadmap: migracion completa a iOS. No iniciar cambios de iOS hasta revisar arquitectura, capacidades equivalentes, limites de VPN/Accesibilidad, autenticacion, notificaciones, comunidad, privacidad, QA y requisitos de App Store. El objetivo es paridad funcional responsable, no copiar APIs de Android que iOS no permita.
- Inicio de migración iOS (25 de julio de 2026): Android conserva íntegros sus módulos nativos aprobados. iOS usa una frontera de plataforma separada y nunca puede declarar Refugio activo hasta que Family Controls, Managed Settings, Device Activity y, si aplica, Network Extension estén aprobados por Apple, implementados en extensiones nativas y validados en un iPhone físico. La primera ruta iOS comunica este estado con honestidad y mantiene disponibles Palabra, Comunidad, Perfil, idiomas y ajustes locales.
- Preparación iOS sin Apple Developer (25 de julio de 2026): adelantar código compartido, configuración Expo/EAS, contratos, pruebas, documentación y checklist de release sin crear cuentas, aceptar contratos, generar certificados ni guardar secretos externos en nombre del CEO. `config/ios-release-readiness.json` es la fuente de verdad de los requisitos externos; sus estados solo pasan a `true` con evidencia real de Apple, Google, Expo o un dispositivo físico. Ejecutar `npm run test:ios:readiness` antes de TestFlight o cualquier afirmación de disponibilidad iOS.
- Antes de activar App Store Connect, mantener actualizado `docs/IOS-APP-STORE-PREPARATION.md` con copy, URLs, mapa de privacidad, capturas requeridas y plan de TestFlight. Es una guia de preparacion: el titular completa y confirma los cuestionarios legales y clasificaciones dentro de Apple.
- Landing oficial (25 de julio de 2026): `clean4jesus.com` se construye mediante `npm run landing:build` y se despliega con `npm run landing:deploy` solo tras aprobacion explicita del CEO. No publicar QR, enlace de descarga, afirmacion de disponibilidad, estadistica sanitaria o promesa de proteccion perfecta sin URL real, fuente verificable y revision de Growth/Legal. Todo copy sobre pornografia debe distinguir asociacion de causalidad y evitar diagnosticos, miedo o vergüenza.
- Investigación pública (25 de julio de 2026): Daniela Pardo, Research & Evidence Lead, mantiene el protocolo `docs/RESEARCH-EVIDENCE-PROTOCOL.md`. Para cerebro, salud mental, menores, pornografía, masturbación o sexualidad, usar fuentes revisadas y citar método/límite; nunca declarar “daño cerebral” universal, adicción automática, cura, diagnóstico o causalidad individual. La evidencia médica y la convicción cristiana se presentan como planos distintos y ambos deben ser claros.
- Checkpoint de capturas seguras (25 de julio de 2026): la pantalla nativa de interrupción y el rescate permiten capturas para QA y soporte. Al abrir la entrada del PIN se activa protección de pantalla con `FLAG_SECURE`; al cancelarla se vuelve a permitir la captura. La interfaz advierte que una captura puede incluir la imagen personalizada. No modificar el motor de bloqueo, VPN, Accesibilidad, cierre de apps ni validación del PIN al mantener esta capacidad.
- Cierre de sesión (25 de julio de 2026): APK interna actual verificada, 154 pruebas unitarias aprobadas, TypeScript y compilación Android correctos. El código fuente quedó respaldado en GitHub mediante el commit `4431542`; conservar solo los APK `current` y `previous` y eliminar copias temporales de compilación.
- Regla nativa de controles (26 de julio de 2026): los controles criticos visibles en APK Android, incluido `Hoy / Planes`, deben usar estilos directos y `android_ripple`; no depender de callbacks `style={({ pressed }) => ...}` porque Fabric/CSS interop puede renderizarlos bien en web y omitirlos en el dispositivo.
- Regla de eficiencia del Refugio (26 de julio de 2026): no recorrer `rootInActiveWindow` completo ante cada `TYPE_WINDOW_CONTENT_CHANGED`. Agrupar eventos repetitivos, limitar frecuencia, profundidad, nodos y texto; conservar respuesta inmediata en apertura de ventana y escritura. Cualquier optimizacion debe mantener intactos terminos, dominios, alcance de apps, VPN, PIN, interrupcion, bancos y YouTube.
- Checkpoint aprobado del selector `Hoy / Planes` (26 de julio de 2026): el selector nativo en Android queda visual y funcionalmente aprobado por producto. `Hoy` y `Planes` deben mostrarse siempre como dos botones segmentados; el activo usa fondo azul y texto blanco, el inactivo fondo claro y texto azul. No volver a parchear ni rediseñar este control sin solicitud explícita y nueva validación en Pixel.
- Diagnóstico iOS `1.3.16 (5)` (4 de agosto de 2026): el crash físico ocurre aproximadamente 0,5 segundos después del lanzamiento con `EXC_BAD_ACCESS`. La pila principal entra por `RCTMountingManager` y la captura Fabric de `react-native-screens`; otra pila registra conversión de excepciones de TurboModules. Ejecutar el puente Screen Time en main queue fue correcto pero insuficiente y no debe presentarse como solución del arranque.
- Candidata iOS `1.3.16 (6)`: mantener la Nueva Arquitectura porque Reanimated 4 la exige, pero desactivar `react-native-screens` únicamente en iOS mediante `enableScreens(false)`. Android conserva native screens y todos sus checkpoints. En iOS no registrar listeners ni pedir permisos de notificaciones durante el arranque; esas llamadas deben ser diferidas y accionadas por el usuario. No enviar esta candidata a TestFlight hasta confirmar primero que el build termina y después obtener autorización explícita del CEO.
- Checkpoint Aprobado Arquitectura iOS Separada (9 de agosto de 2026): Se completó la arquitectura nativa iOS mediante adaptadores TypeScript (`.ios.ts`), módulo Swift `clean4jesus-ios-protection`, App Group (`group.com.clean4jesus.app`) y extensiones del sistema (`DeviceActivityMonitor`, `ShieldConfiguration`, `ShieldAction`). Cero modificaciones en Android (`git diff -- android` verificado). 154 pruebas unitarias aprobadas y `npx tsc --noEmit` sin errores.
- Checkpoint físico iOS `1.3.25 (build 16)` del 15 de agosto de 2026: Family Controls, selección privada, límite diario y Shield funcionaron en iPhone. Conservar el tag `checkpoint/ios-v1.3.25-build-16-estable` como rollback antes de ampliar los límites.
- Desde `1.3.26 (build 17)`, iOS usa un `DeviceActivityEvent` independiente por `ApplicationToken`; el uso de una app nunca debe consumir el tiempo de otra. Los tokens, nombres e iconos permanecen locales y opacos, y solo se representan mediante `Label(applicationToken)` dentro de SwiftUI nativo.
- Desde `1.3.27 (build 18)`, iOS no pide PIN al abrir Clean4Jesus. La primera configuración explícita de límites no pide PIN; al guardarla, se crea el PIN de guardianía. Cualquier cambio posterior de tiempos o selección exige ese PIN. No usar el PIN como inicio de sesión ni para bloquear Palabra, Comunidad o Perfil.
- La pantalla Shield de iOS está limitada por Apple a icono, colores, título, subtítulo y acciones. La identidad aprobada usa azul `#071F52`, dorado, escudo con cruz, título de límite alcanzado y un único CTA de cierre. No prometer un layout idéntico al de Android ni una navegación que iOS 16-18 no permite.
- El playbook vigente de identidad es `docs/BRAND-PLAYBOOK.md`. Todo Shield iOS debe cargar `Clean4JesusOfficialMark` desde el activo oficial y aplicar azul marino, blanco y dorado conforme a ese documento; no usar una reconstrucción circular del logo.
- El flujo “Pausa antes de decidir” y su rescate guiado pertenecen exclusivamente a Android. iOS no debe exponer ruta, ajustes, estado o API de rescate; `pauseProtection(pinHash)` sí se conserva porque es la suspensión administrativa protegida por PIN.
- El contador real usado/restante por app requiere una `DeviceActivityReportExtension`, cuarto App ID, perfil de aprovisionamiento y Family Controls Distribution propios. No aproximar minutos con eventos repetidos ni exportar duración o identidad de apps a React Native, App Group, backend, logs o analítica.
- En iOS, el idioma inicial se obtiene con `expo-localization/getLocales` y se declaran ES/EN/FR/PT mediante el config plugin. Una preferencia manual explícita puede prevalecer; sin ella, una instalación nueva debe seguir el idioma del dispositivo.

## Diagrama De Arquitectura (13 De Septiembre De 2026)

- La arquitectura completa de Clean4Jesus se documenta en el repositorio local hermano `archify/`, usando la especificación `archify/archify/examples/clean4jesus.architecture.json` y el artefacto entregado `archify/generated/clean4jesus.architecture.html`.
- El diagrama es evidencia fijada al commit `692a6afc461b2691b3192bec81657dcc6eba1922` y contiene 22 referencias verificadas. Si cambia la arquitectura o el commit, regenerar y validar el artefacto; no presentarlo como actualizado sin cambiar su revisión.
- El diagrama debe conservar la frontera local del dispositivo, la separación Android/iOS, Supabase/RLS, Edge Functions, moderación/MFA, Turnstile, correo y las cadenas de entrega Gradle local y GitHub/TestFlight.
- El contenido del diagrama se redacta en español; la interfaz fija de Archify puede permanecer en inglés porque el renderer solo admite `meta.locale` `en` o `zh-CN`.

## Lecciones De Candidata Beta 1.3.36 (13 De Septiembre De 2026)

- Distinguir siempre versión distribuida y fuente candidata: `1.3.35` es el último checkpoint registrado; `1.3.36` no queda aprobada por compilar o pasar pruebas estáticas. TestFlight, migraciones, correo y QA físico requieren evidencia independiente.
- En Android, el desbloqueo con PIN de 15 minutos omite solo la regla deliberada de la app. El escaneo de contenido visible continúa y cualquier señal distinta vuelve a interrumpir; conservar prueba de regresión antes de entregar APK.
- En iOS, un deep link de edición requiere ticket emitido tras PIN correcto, vinculado a la acción, de un solo uso y con caducidad. Cambiar selección con protección activa debe reiniciar eventos y Shields. El indicador activo debe contrastar autorización, selección, monitoreo y ajustes aplicados; un booleano persistido no basta.
- Las invitaciones por correo deben comprobar la relación y el código antes de llamar al proveedor; no persistir el correo de una persona no aceptada como efecto de un envío fallido. Las alertas de salud deben enviar texto y HTML si se declara plantilla de marca.
- Las guías Android vigentes usan Gradle local. EAS no es un camino de entrega Android. El flujo iOS firmado sí puede usar GitHub/macOS y los recursos Apple aprobados.
- Una prueba E2E de idioma manual debe establecer también la marca de preferencia explícita; guardar solo el código de idioma simula una instalación nueva y puede ser reemplazado legítimamente por el idioma del sistema.
- Cuando una tabla cambia de esquema, revisar funciones `SECURITY DEFINER`, cron y retención que aún la referencian. El job de privacidad debe purgar `public.false_positive_reports` y los eventos técnicos de rate limit; nunca dejar huellas de instalación indefinidamente por depender solo de limpiezas por dispositivo.
- Un `npm audit --omit=dev` de la candidata encontró alertas altas en el árbol Expo/React Native. No ocultarlas ni usar `npm audit fix --force` sobre el checkpoint: planificar actualización SDK/dependencias con compilación y QA nativos separados antes de beta externa.
- Para compilar Android fuera de OneDrive en una copia corta, no reutilizar `node_modules` con artefactos Gradle copiados: una instalación limpia `npm ci` evitó bloqueos de `classpath-snapshot`. Conservar el repo principal como fuente de verdad y no modificar la copia vieja `C:\c4j\clean4jesus`.
- Gradle 8 en Windows puede rechazar como “not a regular file” el `libc++_shared.so` hard-linked que produce el NDK, aunque Kotlin/CMake hayan compilado. Tras CMake, reemplazar ese enlace solo dentro de los outputs generados por una copia regular y dejar sin seguimiento de estado las tareas nativas/JNI solo en Windows; no alterar el NDK original ni desactivar incremental en macOS/Linux.
- Lint nativo debe correr además de `assembleDebug`: con `minSdk 24`, la notificación VPN necesita `Notification.Builder` sin canal antes de API 26, el atributo SplashScreen de API 33 debe estar marcado, el nombre de marca no se traduce y `android/local.properties` local escapa la unidad `C\:`. No convertir problemas de código en supresiones globales.

## Lecciones De Producción UGC (15 De Septiembre De 2026)

- Un generador de video con IA no puede interpretar ni reconstruir la identidad visual de Clean4Jesus a partir de un prompt. Logo, tipografías, colores y pantallas de producto deben provenir de archivos oficiales y capturas reales adjuntas a la composición.
- Si el generador externo no garantiza fidelidad de marca, usarlo únicamente para producir al presentador y la voz; terminar rótulos, subtítulos, pantallas, CTA y cierre de marca en postproducción local con los activos oficiales.
- Antes de aprobar un video social, revisar escena por escena que no haya interfaces, funciones, wordmarks, iconos o promesas inventadas. La verificación mínima incluye formato 9:16, zona segura para Reels/TikTok, logo oficial, Lexend/Inter locales, capturas reales de Refugio/Palabra/Comunidad y voz natural acorde al público.
- Cuando una voz en off sostenga el inicio, usar una secuencia visual coherente con el arco narrativo —recaída, reflexión y decisión concreta— en vez de mantener un avatar estático. Conservar el mismo personaje ficticio, cambiar en puntos semánticos del guion y pasar a capturas reales cuando se mencione el producto.
- Los carruseles de captación usan formato vertical `1080x1350`, una sola idea por slide y un arco breve: identificación sin vergüenza → barreras concretas → producto verificable → promesa honesta → solicitud de acceso. La portada puede ser emocional, pero conserva el logo oficial, Lexend Deca/Inter y el dominio visual navy/blanco/dorado; cualquier pantalla mostrada debe ser una captura real completa y sin deformación.

## Cierre De Brechas Beta — Transporte DNS (15 De Septiembre De 2026)

- La candidata Android enruta DNS mediante DNS-over-TLS a Cloudflare Family (`family.cloudflare-dns.com:853`), con SNI y verificación del hostname; los sockets de salida se protegen antes de conectar para que el túnel no se recapture a sí mismo. No reintroducir UDP/53 como upstream sin una revisión explícita de seguridad y cumplimiento.
- Este cambio solo elimina la brecha de implementación en código. El gate de beta externa sigue abierto hasta obtener evidencia de compilación y pruebas en dos Android físicos: Wi-Fi, red celular, fallo de upstream, bloqueo de dominio adulto y retorno seguro a estado inactivo tras fallos consecutivos.
- Un bloqueo DNS no equivale a una promesa de protección absoluta. Legal, Data Safety, disclosure de VPN/Accesibilidad, firma release/Play App Signing, validación de backend y protocolo de crisis continúan como requisitos independientes de salida.
- El inventario de producción del 15 de septiembre de 2026 reporta 34 vulnerabilidades transitivas (`16` altas, `18` moderadas). No ejecutar `npm audit fix --force`: las rutas automáticas proponen saltos incompatibles de Expo. Resolverlas en una actualización versionada de Expo/React Native, con compilación nativa y QA separados antes de una beta externa.

## Operación De Lista De Espera (16 De Septiembre De 2026)

- Antes de enviar confirmaciones desde Tally, comparar el correo de cada respuesta con Gmail enviado y deduplicar por dirección, no por nombre ni por número de formulario. Los registros de beta autorizan únicamente el correo de confirmación y seguimiento de esa beta.
- Todo correo externo de Clean4Jesus debe usar el logo oficial publicado `https://clean4jesus.com/brand-mark.png` o el activo `assets/icon.png`; queda prohibido sustituirlo por emojis, cruces Unicode o marcas reconstruidas. La plantilla de espera conserva azul marino, blanco y dorado, copy cristocéntrico y aviso de por qué recibe el mensaje.
- Enviar desde `admin@clean4jesus.com` solo cuando sea un alias verificado de Gmail. Si el proveedor lo sustituye o rechaza, reportar el header efectivo y no afirmar que la identidad remitente quedó resuelta.

## Integridad De Historial Supabase (16 De Septiembre De 2026)

- Antes de cualquier `supabase db push --linked`, comparar el historial local y remoto. Si hay versiones locales ausentes en remoto o versiones remotas sin archivo local, detener el despliegue: un `dry-run` o push sobre esa deriva no cierra el gate de beta y puede duplicar cambios o ocultar una migración aplicada manualmente.
- La reconciliación exige identificar el contenido y la procedencia de cada versión divergente, preservar el esquema remoto con evidencia y decidir explícitamente si se incorpora un snapshot, se restaura el archivo histórico o se repara únicamente el historial. Nunca usar `migration repair` como atajo ni marcar una versión como aplicada sin corroborar el esquema.

## Cierre Técnico De Candidata 1.3.37 (16 De Septiembre De 2026)

- Con CAPTCHA de Supabase activo, toda reautenticación destructiva debe obtener un token Turnstile nuevo en el cliente y enviarlo al backend. Un script administrativo no puede fabricar ese token ni reutilizarlo; la eliminación satisfactoria conserva una prueba manual en la app con cuenta desechable, aunque los contratos negativos se automaticen.
- Las migraciones `20260830120000`, `20260913120000` y `20260913130000` están aplicadas en producción; `report-false-positive`, `accountability`, `accountability-health` y `delete-account` están desplegadas. Las suites remotas positiva y negativa del 16 de septiembre aprobaron. No volver a describir este despliegue como pendiente sin evidencia nueva de deriva.
- En copias cortas de compilación Windows no copiar `.gradle`, `android/.gradle` ni carpetas `build/` desde otra ruta absoluta: esos metadatos conservan rutas anteriores y rompen la resolución. Regenerarlos en la copia física; el repositorio de Desktop continúa como fuente de verdad.
- La APK `1.3.37 (55)` acredita compilación, lint nativo, firma debug v2, TypeScript y 191 pruebas unitarias; no acredita QA físico ni beta externa. DNS-over-TLS requiere todavía pruebas en Wi-Fi, datos móviles, dominio bloqueado y fallo de upstream en dos fabricantes.
- En Windows, `expo start --tunnel` requiere `@expo/ngrok` instalado globalmente aunque exista `~/.expo/ngrok.yml`. El error `Cannot read properties of undefined (reading 'body')` puede aparecer antes de Metro cuando falta ese paquete. Confirmar estado oficial de ngrok, instalar el paquete y cerrar el túnel con `Ctrl+C` al terminar; una URL de túnel expone temporalmente Metro y su QR solo se comparte con testers autorizados.

## PIN Por Correo De Persona De Confianza (16 De Septiembre De 2026)

- El PIN inicial de protección no se crea ni se muestra en el teléfono. El dueño introduce el correo de una persona de confianza; esa persona confirma desde cualquier navegador y recibe un PIN aleatorio de ocho dígitos por correo. No necesita instalar Clean4Jesus ni crear una cuenta.
- La app recibe y sincroniza únicamente el hash SHA-256 compatible con la verificación nativa de Android; nunca recibe, muestra ni persiste el PIN en texto. El enlace de confirmación es aleatorio, de un solo uso, vence en 24 horas y la solicitud puede cancelarse antes de confirmar.
- El enlace de confirmación vence en 24 horas y solo existe una solicitud pendiente por cuenta. No imponer un límite de producto de solicitudes por día: un reintento cancela la solicitud pendiente anterior. Los correos externos usan el logo oficial, dominio remitente verificado y copy explícito de consentimiento; el destinatario puede ignorar la solicitud.
- Cambiar el PIN exige validar el PIN vigente en la app. Este control protege el flujo ordinario de UI; no se debe describir como resistencia frente a un dispositivo rooteado o comprometido. Antes de beta externa, probar el recorrido completo con dos correos reales y comprobar que los links, cancelación, expiración y entrega no duplicada funcionan.

## Entrega De APK Android

- Toda APK entregable se conserva en `artifacts/apk/current/Clean4Jesus-current.apk`. Antes de reemplazarla, mover la APK anterior a `artifacts/apk/previous/Clean4Jesus-previous.apk`. Nunca entregar una APK desde una carpeta `build/` sin actualizar ambos artefactos.

## Regla De Build Android Standalone (29 De Septiembre De 2026)

- La entrega normal de Android es standalone release local, sin Metro ni QR. Usar `npm run build:android:local` desde `C:\Users\millo\Desktop\Clean4Jesus`.
- El script rota de forma automática los dos únicos APK permitidos: `current/Clean4Jesus-current.apk` y `previous/Clean4Jesus-previous.apk`; nunca dejar APK, AAB o IPA sueltos en la raíz.
- Una development build con Metro es solo para depuración explícita. Esta regla reemplaza cualquier instrucción anterior que presente QR o `assembleDebug` como camino normal de entrega.

## Eficiencia Y Hermes En Builds Android (30 De Septiembre De 2026)

- Mantener el daemon y la caché Gradle para APKs locales: no usar `--no-daemon`, no limitar los workers a uno ni ejecutar `gradlew clean` en builds normales. Conservar `reactNativeArchitectures=arm64-v8a` para la APK de beta.
- Prevalidar `npx expo export --platform android` antes de assembleRelease cuando se haya reparado o cambiado el árbol JS; esto detecta resolución Metro sin gastar tiempo de compilación nativa.
- Con React Native 0.86+, no fijar Hermes a la ruta antigua `react-native/sdks/hermesc`. Permitir `detectOSAwareHermesCommand` de React Native Gradle Plugin para que seleccione el binario de `hermes-compiler`; validar el bytecode en release, porque el export JS por sí solo no prueba Hermes.
- Desde Expo SDK 55, mantener `MainApplication.kt` en el patrón `ExpoReactHostFactory` de la plantilla SDK vigente; `ReactNativeHostWrapper` ya no forma parte de Expo y deja fallar Kotlin después de gastar el bundle. Conservar paquetes manuales dentro de `packageList`.
- `npm ci --legacy-peer-deps` puede reconstruir `node_modules` si Metro falla resolviendo paquetes que están instalados; preserva el lockfile, pero invalida tareas nativas ligadas a archivos de dependencias. Hacerlo solo cuando la evidencia señale instalación inconsistente, luego prevalidar Metro y completar un único build local.

## Compatibilidad Con Banca Android (Regla Reemplazada El 4 De Octubre De 2026)

- El onboarding sí guía y requiere la configuración manual de Accesibilidad después de VPN.
- Accesibilidad permanece activa después del onboarding. Al abrir una app financiera, Clean4Jesus identifica únicamente su paquete, pausa su propio `AccessibilityService` antes de inspeccionar nodos y mantiene PIN y VPN activos.
- Navegadores y redes sociales son la única superficie cuyo contenido puede observarse. Bancos, billeteras, apps financieras, YouTube y servicios sensibles nunca se leen, cuentan ni interrumpen; resolver la clasificación por categoría de paquete, no por excepciones de texto.
- La QA de toda APK candidata incluye completar PIN → VPN → Accesibilidad, confirmar que la pantalla de interrupción sigue disponible, abrir Nu y otro banco, comprobar la pausa bancaria y validar el aviso `Volver al Refugio`.

## Estado Android Y Splash Oficial (3 De Octubre De 2026)

- El estado mostrado en Refugio debe refrescarse cada vez que la pestaña recupera foco. VPN representa el estado nativo real; Accesibilidad representa la configuración obligatoria ya completada aunque el servicio esté pausado por compatibilidad bancaria.
- Al terminar Accesibilidad, no navegar al Refugio hasta que Android confirme que `disableSelf()` retiró realmente el servicio de la lista de servicios habilitados. Esta verificación evita que Nu y otros bancos detecten Accesibilidad todavía activa.
- El flujo PIN → VPN → Accesibilidad debe avanzar automáticamente al volver de Ajustes cuando ambas capas están confirmadas. Si la VPN dejó de estar activa, ofrecer una recuperación visible hacia el paso VPN y nunca dejar al usuario atrapado.
- El splash nativo Android y las superficies de marca usan el logo oficial. Queda prohibido entregar recursos plantilla de Android o escudos reconstruidos cuando existe el activo oficial.
- Una transición breve entre Wi-Fi y datos móviles no debe apagar la VPN por tres fallos DNS aislados; conservar un umbral acotado que tolere la transición y siga fallando de forma visible ante una indisponibilidad sostenida.

## Puente Bancario Android (4 De Octubre De 2026)

- Accesibilidad permanece activa después del onboarding para conservar la pantalla de interrupción. Solo se pausa al detectar por paquete una aplicación financiera y siempre antes de inspeccionar texto o nodos de esa aplicación.
- La VPN local permanece activa durante la sesión bancaria. Al terminar, el aviso aprobado usa el título `Todo listo por aquí`, el texto `Ya puedes volver a tu experiencia habitual en Clean4Jesus.` y el CTA `Volver al Refugio`; no anunciar una brecha técnica ni afirmar que Android reactivó Accesibilidad automáticamente.
- Android exige confirmación manual para volver a habilitar Accesibilidad. El CTA abre los ajustes del sistema y el aviso desaparece únicamente cuando el servicio se conecta de nuevo.
- El retorno usa una Activity nativa translúcida como puente: queda detrás de la app bancaria y reaparece al cerrarla. Si Android no restaura esa tarea, abrir Clean4Jesus muestra el mismo popup pendiente. No depender de notificaciones, `PACKAGE_USAGE_STATS`, overlays ni `SYSTEM_ALERT_WINDOW` para este flujo.
- El puente no puede mostrar el retorno hasta confirmar que su Activity pasó realmente a segundo plano por la app bancaria. El mensaje guía con `Volver al Refugio` → elegir Clean4Jesus → activar `Usar Clean4Jesus` → regresar, sin describir una brecha técnica ni usar lenguaje de desprotección.


## Prueba limitada de Nu (18 de noviembre de 2026)

- El usuario observó Nu funcionando con Accesibilidad activa cuando la aplicación ya estaba en segundo plano. Probar únicamente en dispositivo la convivencia desde un inicio en frío sin apagar el servicio automáticamente para `com.nu.production`; Nu sigue excluido de lectura, seguimiento e interrupciones. Esto no demuestra compatibilidad bancaria estable y no autoriza una distribución general sin prueba física, incluida la advertencia de seguridad de Nu. Las demás aplicaciones financieras conservan la pausa existente.


## Mega checkpoint Android: Nu y Accesibilidad (18 de noviembre de 2026)

- Versión de prueba interna instalada en Pixel 9: 1.3.58 (código 71), confirmada en el dispositivo. El usuario informa tres pruebas satisfactorias: Nu funcionó sin bloquearse y Accesibilidad permaneció activa, incluyendo apertura desde cero. No asumir que esta evidencia cubre todos los teléfonos, bancos o versiones de Nu.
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

