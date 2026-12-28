package com.rehlatnour.kids;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class ReminderReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        String id = i.getStringExtra("kid");
        if (id != null) Reminders.fire(c, id);
    }
}
