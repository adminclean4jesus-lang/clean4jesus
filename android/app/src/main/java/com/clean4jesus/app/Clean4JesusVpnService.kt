package com.clean4jesus.app

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.VpnService
import android.os.Build
import android.os.ParcelFileDescriptor
import android.os.SystemClock
import java.io.BufferedInputStream
import java.io.BufferedOutputStream
import java.io.ByteArrayOutputStream
import java.io.FileInputStream
import java.io.FileOutputStream
import java.io.IOException
import java.net.InetSocketAddress
import java.net.Socket
import java.nio.charset.StandardCharsets
import java.util.concurrent.atomic.AtomicBoolean
import java.util.concurrent.ArrayBlockingQueue
import java.util.concurrent.ThreadPoolExecutor
import java.util.concurrent.TimeUnit
import javax.net.ssl.SNIHostName
import javax.net.ssl.SSLSocket
import javax.net.ssl.SSLSocketFactory

class Clean4JesusVpnService : VpnService() {
  @Volatile private var vpnInterface: ParcelFileDescriptor? = null
  private var worker: Thread? = null
  private val running = AtomicBoolean(false)
  companion object {
    const val ACTION_START = "com.clean4jesus.app.VPN_START"
    const val ACTION_STOP = "com.clean4jesus.app.VPN_STOP"

    private const val CHANNEL_ID = "clean4jesus_vpn"
    private const val NOTIFICATION_ID = 4104
    private const val FAILURE_NOTIFICATION_ID = 4105
    private const val MAX_CONSECUTIVE_DNS_FAILURES = 5
    private const val MIN_DNS_FAILURE_DURATION_MS = 30_000L
    private const val VPN_ADDRESS = "10.10.10.2"
    private const val VPN_DNS = "10.10.10.1"
    private val FAMILY_DNS_UPSTREAMS = listOf("1.1.1.3", "1.0.0.3")
    private const val FAMILY_DNS_HOSTNAME = "family.cloudflare-dns.com"
    private const val DNS_OVER_TLS_PORT = 853
    private const val DNS_OVER_TLS_TIMEOUT_MS = 2500
    private const val DNS_OVER_HTTPS_PORT = 443
    private const val DNS_OVER_HTTPS_TIMEOUT_MS = 2500
    private const val DNS_OVER_HTTPS_PATH = "/dns-query"
    private const val MAX_DNS_RESPONSE_LENGTH = 0xffff
    private const val VPN_PREFS_NAME = "clean4jesus.vpn"
    private const val PREF_DESIRED_ENABLED = "desired_enabled"

    @Volatile
    private var active = false

    fun isActive(): Boolean = active

    fun shouldAutoStart(context: Context): Boolean {
      if (VpnService.prepare(context) != null) return false
      val preferences = context.getSharedPreferences(VPN_PREFS_NAME, Context.MODE_PRIVATE)
      return if (preferences.contains(PREF_DESIRED_ENABLED)) {
        preferences.getBoolean(PREF_DESIRED_ENABLED, false)
      } else {
        // Migrate users who already approved the VPN before this preference existed.
        true
      }
    }

    fun setDesiredEnabled(context: Context, enabled: Boolean) {
      context.getSharedPreferences(VPN_PREFS_NAME, Context.MODE_PRIVATE)
        .edit()
        .putBoolean(PREF_DESIRED_ENABLED, enabled)
        .apply()
    }

    private fun setActive(value: Boolean) {
      active = value
    }
  }

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    when (intent?.action) {
      ACTION_STOP -> {
        setDesiredEnabled(this, false)
        stopVpn()
        stopSelf()
        return START_NOT_STICKY
      }
      else -> {
        setDesiredEnabled(this, true)
        startForeground(NOTIFICATION_ID, buildNotification())
        startVpn()
      }
    }

    return START_STICKY
  }

  override fun onDestroy() {
    stopVpn()
    super.onDestroy()
  }

  override fun onRevoke() {
    setDesiredEnabled(this, false)
    stopVpn()
    stopSelf()
    super.onRevoke()
  }

  private fun startVpn() {
    if (running.get()) return

    val descriptor = Builder()
      .setSession("Clean4Jesus Family DNS")
      .addAddress(VPN_ADDRESS, 32)
      .addDnsServer(VPN_DNS)
      .addRoute(VPN_DNS, 32)
      .setMtu(1500)
      // Reads wait for a packet instead of treating the normal EAGAIN state as a failure.
      .setBlocking(true)
      .establish()
      ?: run {
        setActive(false)
        stopSelf()
        return
      }

    vpnInterface = descriptor
    running.set(true)
    setActive(true)

    worker = Thread({ runDnsProxy(descriptor) }, "Clean4JesusDnsVpn").apply {
      isDaemon = true
      start()
    }
  }

  private fun stopVpn() {
    running.set(false)
    setActive(false)

    try {
      vpnInterface?.close()
    } catch (_: Exception) {
    }

    vpnInterface = null
    worker = null

    try {
      stopForeground(STOP_FOREGROUND_REMOVE)
    } catch (_: Exception) {
    }
  }

  private fun runDnsProxy(descriptor: ParcelFileDescriptor) {
    val input = FileInputStream(descriptor.fileDescriptor)
    val output = FileOutputStream(descriptor.fileDescriptor)
    val packetBuffer = ByteArray(32767)
    var consecutiveFailures = 0
    var firstFailureAt = 0L
    val failureLock = Any()
    val outputLock = Any()
    val executor = ThreadPoolExecutor(
      8, 8, 0L, TimeUnit.MILLISECONDS,
      ArrayBlockingQueue<Runnable>(128),
      ThreadPoolExecutor.DiscardPolicy()
    )

    try {
    while (running.get()) {
      try {
        val length = input.read(packetBuffer)
        if (length <= 0) throw IOException("VPN interface closed")
        if (!isDnsQueryPacket(packetBuffer, length)) continue
        val packet = packetBuffer.copyOf(length)
        executor.execute {
          if (running.get() && vpnInterface === descriptor) {
            val response = handleDnsPacket(packet, packet.size)
            if (!running.get() || vpnInterface !== descriptor) return@execute
            if (response != null) {
              synchronized(failureLock) {
                consecutiveFailures = 0
                firstFailureAt = 0L
              }
              try {
                synchronized(outputLock) {
                  if (running.get() && vpnInterface === descriptor) output.write(response)
                }
              } catch (_: Exception) {}
            } else {
              synchronized(failureLock) {
                val now = SystemClock.elapsedRealtime()
                if (consecutiveFailures == 0) firstFailureAt = now
                consecutiveFailures++
                if (running.get() && vpnInterface === descriptor &&
                    consecutiveFailures >= MAX_CONSECUTIVE_DNS_FAILURES &&
                    now - firstFailureAt >= MIN_DNS_FAILURE_DURATION_MS) {
                  setDesiredEnabled(this, false)
                  stopVpn()
                  notifyDnsFailure()
                  stopSelf()
                }
              }
            }
          }
        }
      } catch (_: Exception) {
        if (running.get() && vpnInterface === descriptor) {
          setDesiredEnabled(this, false)
          stopVpn()
          notifyDnsFailure()
          stopSelf()
        }
        break
      }
    }
    } finally {
      executor.shutdownNow()
    }
  }

  private fun isDnsQueryPacket(packet: ByteArray, length: Int): Boolean {
    if (length < 28 || (packet[0].toInt() ushr 4 and 0x0f) != 4) return false
    val headerLength = (packet[0].toInt() and 0x0f) * 4
    return headerLength >= 20 && length >= headerLength + 8 &&
      (packet[9].toInt() and 0xff) == 17 &&
      readShort(packet, headerLength + 2) == 53
  }

  private fun notifyDnsFailure() {
    try {
      createNotificationChannel()
      val launchIntent = packageManager.getLaunchIntentForPackage(packageName)
      val pendingIntent = launchIntent?.let {
        PendingIntent.getActivity(this, 0, it, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
      }
      val language = getSharedPreferences(Clean4JesusAccessibilityService.PREFS_NAME, Context.MODE_PRIVATE)
        .getString(Clean4JesusAccessibilityService.PREF_APP_LANGUAGE, "es")
      val message = when (language) {
        "en" -> "DNS protection is off because the secure connection failed. Open Clean4Jesus to retry."
        "fr" -> "La protection DNS est désactivée après un échec de connexion. Ouvrez Clean4Jesus pour réessayer."
        "pt" -> "A proteção DNS está desativada por falha de conexão. Abra o Clean4Jesus para tentar novamente."
        else -> "La protección DNS está desactivada por un fallo de conexión. Abre Clean4Jesus para intentarlo de nuevo."
      }
      val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) Notification.Builder(this, CHANNEL_ID) else Notification.Builder(this)
      val notification = builder.setSmallIcon(R.drawable.notification_icon)
        .setContentTitle("Clean4Jesus")
        .setContentText(message)
        .setStyle(Notification.BigTextStyle().bigText(message))
        .setAutoCancel(true)
      if (pendingIntent != null) notification.setContentIntent(pendingIntent)
      getSystemService(NotificationManager::class.java).notify(FAILURE_NOTIFICATION_ID, notification.build())
    } catch (_: SecurityException) {
      // Status remains inactive even when Android blocks notifications.
    }
  }

  private fun handleDnsPacket(packet: ByteArray, length: Int): ByteArray? {
    if (length < 28) return null
    val version = (packet[0].toInt() ushr 4) and 0x0f
    if (version != 4) return null

    val headerLength = (packet[0].toInt() and 0x0f) * 4
    if (length < headerLength + 8) return null
    val protocol = packet[9].toInt() and 0xff
    if (protocol != 17) return null

    val udpOffset = headerLength
    val sourcePort = readShort(packet, udpOffset)
    val destinationPort = readShort(packet, udpOffset + 2)
    val udpLength = readShort(packet, udpOffset + 4)
    if (destinationPort != 53 || udpLength < 8 || length < udpOffset + udpLength) return null

    val dnsPayloadOffset = udpOffset + 8
    val dnsPayloadLength = udpLength - 8
    val dnsResponse = forwardDnsOverHttps(packet, dnsPayloadOffset, dnsPayloadLength)
      ?: forwardDnsOverTls(packet, dnsPayloadOffset, dnsPayloadLength)
      ?: return null

    return buildUdpIpv4Response(
      original = packet,
      originalHeaderLength = headerLength,
      originalSourcePort = sourcePort,
      responsePayload = dnsResponse
    )
  }

  /**
   * Resolves the local VPN query through DNS-over-TLS. The upstream TCP socket is
   * protected before connecting so the VPN never captures its own tunnel traffic.
   * TLS validates the Cloudflare Family hostname; an IP address alone is not trusted.
   */
  private fun forwardDnsOverTls(packet: ByteArray, offset: Int, length: Int): ByteArray? {
    if (length <= 0 || length > 0xffff) return null

    for (upstreamAddress in FAMILY_DNS_UPSTREAMS) {
      val tcpSocket = Socket()
      try {
        // Android creates the underlying descriptor lazily. Bind before protect()
        // so the VPN can exempt a real socket before it connects.
        tcpSocket.bind(InetSocketAddress(0))
        if (!protect(tcpSocket)) continue
        tcpSocket.connect(InetSocketAddress(upstreamAddress, DNS_OVER_TLS_PORT), DNS_OVER_TLS_TIMEOUT_MS)
        tcpSocket.soTimeout = DNS_OVER_TLS_TIMEOUT_MS

        val tlsSocketFactory = SSLSocketFactory.getDefault() as SSLSocketFactory
        val tlsSocket = (tlsSocketFactory.createSocket(
          tcpSocket,
          FAMILY_DNS_HOSTNAME,
          DNS_OVER_TLS_PORT,
          true
        ) as SSLSocket)

        tlsSocket.use { socket ->
          socket.soTimeout = DNS_OVER_TLS_TIMEOUT_MS
          socket.sslParameters = socket.sslParameters.apply {
            endpointIdentificationAlgorithm = "HTTPS"
            serverNames = listOf(SNIHostName(FAMILY_DNS_HOSTNAME))
          }
          socket.startHandshake()

          val output = socket.outputStream
          output.write((length ushr 8) and 0xff)
          output.write(length and 0xff)
          output.write(packet, offset, length)
          output.flush()

          val input = socket.inputStream
          val high = input.read()
          val low = input.read()
          if (high < 0 || low < 0) throw IOException("Incomplete DNS response")
          val responseLength = (high shl 8) or low
          if (responseLength <= 0) throw IOException("Invalid DNS response length")

          val response = ByteArray(responseLength)
          var bytesRead = 0
          while (bytesRead < responseLength) {
            val count = input.read(response, bytesRead, responseLength - bytesRead)
            if (count <= 0) throw IOException("Incomplete DNS response")
            bytesRead += count
          }
          return response
        }
      } catch (_: Exception) {
        if (!running.get()) return null
      } finally {
        try {
          tcpSocket.close()
        } catch (_: Exception) {
        }
      }
    }
    return null
  }

  /**
   * Some mobile and Wi-Fi networks block DNS-over-TLS on port 853. The fallback
   * remains encrypted: DNS-over-HTTPS uses TLS on 443 with SNI and hostname
   * validation against Cloudflare Family. The raw protected socket prevents the
   * local VPN from capturing its own upstream request.
   */
  private fun forwardDnsOverHttps(packet: ByteArray, offset: Int, length: Int): ByteArray? {
    if (length <= 0 || length > MAX_DNS_RESPONSE_LENGTH) return null

    for (upstreamAddress in FAMILY_DNS_UPSTREAMS) {
      val tcpSocket = Socket()
      try {
        // protect() must run after descriptor creation and before connect().
        tcpSocket.bind(InetSocketAddress(0))
        if (!protect(tcpSocket)) continue
        tcpSocket.connect(InetSocketAddress(upstreamAddress, DNS_OVER_HTTPS_PORT), DNS_OVER_HTTPS_TIMEOUT_MS)
        tcpSocket.soTimeout = DNS_OVER_HTTPS_TIMEOUT_MS

        val tlsSocketFactory = SSLSocketFactory.getDefault() as SSLSocketFactory
        val tlsSocket = (tlsSocketFactory.createSocket(
          tcpSocket,
          FAMILY_DNS_HOSTNAME,
          DNS_OVER_HTTPS_PORT,
          true,
        ) as SSLSocket)

        tlsSocket.use { socket ->
          socket.soTimeout = DNS_OVER_HTTPS_TIMEOUT_MS
          socket.sslParameters = socket.sslParameters.apply {
            endpointIdentificationAlgorithm = "HTTPS"
            serverNames = listOf(SNIHostName(FAMILY_DNS_HOSTNAME))
          }
          socket.startHandshake()

          val output = BufferedOutputStream(socket.outputStream)
          output.write(
            (
              "POST $DNS_OVER_HTTPS_PATH HTTP/1.1\r\n" +
                "Host: $FAMILY_DNS_HOSTNAME\r\n" +
                "Content-Type: application/dns-message\r\n" +
                "Accept: application/dns-message\r\n" +
                "Content-Length: $length\r\n" +
                "Connection: close\r\n\r\n"
              ).toByteArray(StandardCharsets.US_ASCII),
          )
          output.write(packet, offset, length)
          output.flush()

          val input = BufferedInputStream(socket.inputStream)
          val statusLine = readHttpLine(input) ?: throw IOException("Missing HTTP status")
          if (!statusLine.startsWith("HTTP/") || !statusLine.contains(" 200 ")) throw IOException("DNS-over-HTTPS request failed")

          var contentLength = -1
          var dnsMessageContentType = false
          while (true) {
            val header = readHttpLine(input) ?: throw IOException("Incomplete HTTP headers")
            if (header.isEmpty()) break
            val separator = header.indexOf(':')
            if (separator <= 0) continue
            val name = header.substring(0, separator).trim().lowercase()
            val value = header.substring(separator + 1).trim()
            when (name) {
              "content-length" -> contentLength = value.toIntOrNull() ?: throw IOException("Invalid content length")
              "content-type" -> dnsMessageContentType = value.lowercase().startsWith("application/dns-message")
            }
          }
          if (!dnsMessageContentType || contentLength <= 0 || contentLength > MAX_DNS_RESPONSE_LENGTH) throw IOException("Invalid DNS-over-HTTPS response")

          val response = ByteArray(contentLength)
          var bytesRead = 0
          while (bytesRead < contentLength) {
            val count = input.read(response, bytesRead, contentLength - bytesRead)
            if (count <= 0) throw IOException("Incomplete DNS-over-HTTPS response")
            bytesRead += count
          }
          return response
        }
      } catch (_: Exception) {
        if (!running.get()) return null
      } finally {
        try {
          tcpSocket.close()
        } catch (_: Exception) {
        }
      }
    }
    return null
  }

  private fun readHttpLine(input: BufferedInputStream): String? {
    val line = ByteArrayOutputStream()
    while (line.size() < 8192) {
      val next = input.read()
      if (next < 0) return null
      if (next == '\n'.code) return line.toString(StandardCharsets.US_ASCII.name()).trimEnd('\r')
      line.write(next)
    }
    return null
  }

  private fun buildUdpIpv4Response(
    original: ByteArray,
    originalHeaderLength: Int,
    originalSourcePort: Int,
    responsePayload: ByteArray
  ): ByteArray {
    val ipHeaderLength = 20
    val udpHeaderLength = 8
    val totalLength = ipHeaderLength + udpHeaderLength + responsePayload.size
    val response = ByteArray(totalLength)

    response[0] = 0x45
    response[1] = 0
    writeShort(response, 2, totalLength)
    writeShort(response, 4, 0)
    writeShort(response, 6, 0x4000)
    response[8] = 64
    response[9] = 17

    // Source becomes the local DNS address, destination becomes the original app.
    original.copyInto(response, 12, 16, 20)
    original.copyInto(response, 16, 12, 16)

    writeShort(response, 10, 0)
    writeShort(response, 10, checksum(response, 0, ipHeaderLength))

    val udpOffset = ipHeaderLength
    writeShort(response, udpOffset, 53)
    writeShort(response, udpOffset + 2, originalSourcePort)
    writeShort(response, udpOffset + 4, udpHeaderLength + responsePayload.size)
    writeShort(response, udpOffset + 6, 0)
    responsePayload.copyInto(response, udpOffset + udpHeaderLength)

    return response
  }

  private fun buildNotification(): Notification {
    createNotificationChannel()

    val language = getSharedPreferences(Clean4JesusAccessibilityService.PREFS_NAME, Context.MODE_PRIVATE)
      .getString(Clean4JesusAccessibilityService.PREF_APP_LANGUAGE, "es") ?: "es"
    val status = when (language) {
      "en" -> "Base DNS protection active"
      "fr" -> "Protection DNS de base active"
      "pt" -> "Proteção DNS básica ativa"
      else -> "Protección DNS base activa"
    }

    val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      Notification.Builder(this, CHANNEL_ID)
    } else {
      Notification.Builder(this)
    }
    return builder
      .setSmallIcon(R.drawable.notification_icon)
      .setContentTitle("Clean4Jesus")
      .setContentText(status)
      .setOngoing(true)
      .build()
  }

  private fun createNotificationChannel() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return

    val manager = getSystemService(NotificationManager::class.java)
    val channel = NotificationChannel(CHANNEL_ID, "Clean4Jesus VPN", NotificationManager.IMPORTANCE_LOW)
    manager.createNotificationChannel(channel)
  }

  private fun readShort(packet: ByteArray, offset: Int): Int {
    return ((packet[offset].toInt() and 0xff) shl 8) or (packet[offset + 1].toInt() and 0xff)
  }

  private fun writeShort(packet: ByteArray, offset: Int, value: Int) {
    packet[offset] = ((value ushr 8) and 0xff).toByte()
    packet[offset + 1] = (value and 0xff).toByte()
  }

  private fun checksum(packet: ByteArray, offset: Int, length: Int): Int {
    var sum = 0
    var index = offset
    while (index < offset + length) {
      val high = packet[index].toInt() and 0xff
      val low = if (index + 1 < offset + length) packet[index + 1].toInt() and 0xff else 0
      sum += (high shl 8) or low
      while ((sum and 0xffff0000.toInt()) != 0) {
        sum = (sum and 0xffff) + (sum ushr 16)
      }
      index += 2
    }

    return sum.inv() and 0xffff
  }
}
