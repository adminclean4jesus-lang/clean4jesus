package com.clean4jesus.protection

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Intent
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class Clean4JesusIosProtectionModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("Clean4JesusIosProtectionModule")

    Function("updateDevotionalWidget") { streak: Int, verse: String, reference: String, streakLabel: String, appLabel: String ->
      val context = appContext.reactContext ?: return@Function false
      context.getSharedPreferences("devotional_home_widget", 0).edit()
        .putInt("streak", streak)
        .putString("verse", verse.take(220))
        .putString("reference", reference.take(80))
        .putString("streakLabel", streakLabel.take(40))
        .putString("appLabel", appLabel.take(40))
        .apply()

      val provider = ComponentName(context, "com.clean4jesus.app.DevotionalHomeWidgetProvider")
      val manager = AppWidgetManager.getInstance(context)
      val ids = manager.getAppWidgetIds(provider)
      if (ids.isNotEmpty()) {
        context.sendBroadcast(Intent(AppWidgetManager.ACTION_APPWIDGET_UPDATE).apply {
          component = provider
          putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids)
        })
      }
      true
    }
  }
}
