package com.rehlatnour.kids;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.Random;

/** التذكير اليومي لكل طفل: إشعار في المعاد اللي اختاره الأهل، برسالة تشجيع على قد سنه */
public class Reminders {
    static final String PREFS = "nour_reminders";
    static final String CHANNEL = "nour_daily";

    static void save(Context c, String json) {
        SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        cancelAll(c, sp.getString("ids", ""));
        sp.edit().putString("json", json).apply();
        scheduleAll(c);
    }

    static void scheduleAll(Context c) {
        SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        StringBuilder ids = new StringBuilder();
        try {
            JSONArray arr = new JSONArray(sp.getString("json", "[]"));
            for (int i = 0; i < arr.length(); i++) {
                JSONObject k = arr.getJSONObject(i);
                schedule(c, k.getString("id"), k.optString("time", "17:00"));
                ids.append(k.getString("id")).append(',');
            }
        } catch (Exception ignored) { }
        sp.edit().putString("ids", ids.toString()).apply();
    }

    static PendingIntent pi(Context c, String id) {
        Intent it = new Intent(c, ReminderReceiver.class).putExtra("kid", id).setAction("nour.remind." + id);
        return PendingIntent.getBroadcast(c, id.hashCode(), it, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void schedule(Context c, String id, String time) {
        String[] hm = time.split(":");
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, Integer.parseInt(hm[0]));
        cal.set(Calendar.MINUTE, hm.length > 1 ? Integer.parseInt(hm[1]) : 0);
        cal.set(Calendar.SECOND, 0);
        if (cal.getTimeInMillis() <= System.currentTimeMillis() + 30000) cal.add(Calendar.DAY_OF_YEAR, 1);
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, cal.getTimeInMillis(), pi(c, id));
    }

    static void cancelAll(Context c, String ids) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        for (String id : ids.split(",")) if (!id.isEmpty()) am.cancel(pi(c, id));
    }

    /** بيتنادى من ReminderReceiver في المعاد */
    static void fire(Context c, String id) {
        SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            JSONArray arr = new JSONArray(sp.getString("json", "[]"));
            for (int i = 0; i < arr.length(); i++) {
                JSONObject k = arr.getJSONObject(i);
                if (!id.equals(k.getString("id"))) continue;
                schedule(c, id, k.optString("time", "17:00")); // معاد بكرة
                String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
                if (today.equals(k.optString("active"))) return; // الطفل دخل النهارده خلاص، مش محتاج تذكير
                JSONArray msgs = k.optJSONArray("msgs");
                String msg = (msgs != null && msgs.length() > 0) ? msgs.getString(new Random().nextInt(msgs.length())) : "نور مستنيك! 🏮";
                notify(c, id.hashCode(), msg);
                return;
            }
        } catch (Exception ignored) { }
    }

    static void notify(Context c, int nid, String msg) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "تذكير نور اليومي", NotificationManager.IMPORTANCE_DEFAULT);
            nm.createNotificationChannel(ch);
        }
        Intent open = new Intent(c, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent content = PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CHANNEL) : new Notification.Builder(c);
        b.setSmallIcon(R.drawable.ic_stat_nour).setContentTitle("نور الحياة 🏮").setContentText(msg)
                .setStyle(new Notification.BigTextStyle().bigText(msg)).setAutoCancel(true).setContentIntent(content);
        try { nm.notify(nid, b.build()); } catch (SecurityException ignored) { }
    }
}
