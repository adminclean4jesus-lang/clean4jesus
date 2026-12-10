package com.clean4jesus.app

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.widget.RemoteViews

class DevotionalHomeWidgetProvider : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    val data = context.getSharedPreferences("devotional_home_widget", Context.MODE_PRIVATE)
    val appLabel = data.getString("appLabel", "Clean4Jesus") ?: "Clean4Jesus"
    val verse = data.getString("verse", "Abre Clean4Jesus para ver el versículo de hoy.") ?: "Abre Clean4Jesus para ver el versículo de hoy."
    val reference = data.getString("reference", "") ?: ""
    val streak = data.getInt("streak", 0)
    val streakLabel = data.getString("streakLabel", "días en racha") ?: "días en racha"
    val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)
    val pending = launch?.let { PendingIntent.getActivity(context, 0, it, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE) }
    ids.forEach { id ->
      val views = RemoteViews(context.packageName, R.layout.devotional_home_widget).apply {
        setTextViewText(R.id.widget_brand, appLabel)
        setTextViewText(R.id.widget_streak, "✦ $streak $streakLabel")
        setTextViewText(R.id.widget_verse, "“$verse”")
        setTextViewText(R.id.widget_reference, reference)
        if (pending != null) setOnClickPendingIntent(R.id.widget_root, pending)
      }
      manager.updateAppWidget(id, views)
    }
  }
}
