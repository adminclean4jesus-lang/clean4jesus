const fs = require('node:fs');
const path = require('node:path');
const { withDangerousMod } = require('expo/config-plugins');

const widgetLayout = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
  android:id="@+id/widget_root" android:layout_width="match_parent" android:layout_height="match_parent" android:orientation="vertical"
  android:padding="16dp" android:background="#FBFAF7">
  <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal">
    <TextView android:id="@+id/widget_brand" android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1" android:text="Clean4Jesus" android:textColor="#071F52" android:textStyle="bold" android:textSize="14sp" />
    <TextView android:id="@+id/widget_streak" android:layout_width="wrap_content" android:layout_height="wrap_content" android:textColor="#8B641C" android:textStyle="bold" android:textSize="12sp" />
  </LinearLayout>
  <TextView android:id="@+id/widget_verse" android:layout_width="match_parent" android:layout_height="0dp" android:layout_weight="1" android:gravity="center_vertical" android:maxLines="4" android:ellipsize="end" android:textColor="#343D4F" android:textSize="15sp" android:paddingTop="8dp" android:paddingBottom="4dp" />
  <TextView android:id="@+id/widget_reference" android:layout_width="match_parent" android:layout_height="wrap_content" android:textColor="#8B641C" android:textStyle="bold" android:textSize="12sp" />
</LinearLayout>`;

const providerSource = `package com.clean4jesus.app

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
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
`;

module.exports = function withDevotionalAndroidWidget(config) {
  return withDangerousMod(config, ['android', async (modConfig) => {
    const root = modConfig.modRequest.platformProjectRoot;
    const javaDir = path.join(root, 'app/src/main/java/com/clean4jesus/app');
    const layoutDir = path.join(root, 'app/src/main/res/layout');
    const xmlDir = path.join(root, 'app/src/main/res/xml');
    fs.mkdirSync(javaDir, { recursive: true });
    fs.mkdirSync(layoutDir, { recursive: true });
    fs.mkdirSync(xmlDir, { recursive: true });
    fs.writeFileSync(path.join(javaDir, 'DevotionalHomeWidgetProvider.kt'), providerSource);
    fs.writeFileSync(path.join(layoutDir, 'devotional_home_widget.xml'), widgetLayout);
    const infoPath = path.join(xmlDir, 'widget_devotional_home_widget_info.xml');
    if (fs.existsSync(infoPath)) {
      const current = fs.readFileSync(infoPath, 'utf8');
      fs.writeFileSync(infoPath, current.replace(/android:initialLayout="[^"]+"/, 'android:initialLayout="@layout/devotional_home_widget"'));
    }
    return modConfig;
  }]);
};
