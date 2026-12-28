package com.rehlatnour.kids;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** بعد ما الموبايل يقفل ويفتح، بنرجّع مواعيد التذكير */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        Reminders.scheduleAll(c);
    }
}
