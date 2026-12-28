package com.rehlatnour.kids;

import android.app.Activity;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import java.util.Locale;

public class MainActivity extends Activity {
    private WebView web;
    private TextToSpeech tts;
    private volatile boolean ttsReady = false;
    private boolean warnedNoVoice = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        FrameLayout root = new FrameLayout(this);
        root.setFitsSystemWindows(true);
        web = new WebView(this);
        web.setBackgroundColor(Color.TRANSPARENT);
        root.addView(web, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(root);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);

        web.setWebViewClient(new WebViewClient());
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new Bridge(), "Android");

        // صوت الموبايل: احتياطي لحد ما ملفات صوت نور تتولد (القرآن دايمًا بصوت القارئ)
        tts = new TextToSpeech(this, status -> {
            if (status == TextToSpeech.SUCCESS) {
                int r = tts.setLanguage(new Locale("ar"));
                ttsReady = r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED;
                tts.setSpeechRate(0.92f);
            }
        });

        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(window.goBack && window.goBack()) ? 'y' : 'n'", v -> {
            if (v == null || !v.contains("y")) MainActivity.super.onBackPressed();
        });
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (tts != null) tts.stop();
        web.evaluateJavascript("try{QA.stop();Voice.stop()}catch(e){}", null);
    }

    @Override
    protected void onDestroy() {
        if (tts != null) tts.shutdown();
        super.onDestroy();
    }

    private void speakNow(String text, float pitch, String lang) {
        if (tts != null && ttsReady) {
            if (lang != null && lang.length() >= 2) {
                String[] p = lang.split("-");
                Locale loc = p.length > 1 ? new Locale(p[0], p[1]) : new Locale(p[0]);
                int r = tts.setLanguage(loc);
                if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) tts.setLanguage(new Locale("ar"));
            }
            tts.setPitch(pitch);
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "nour");
        } else if (!warnedNoVoice) {
            warnedNoVoice = true;
            runOnUiThread(() -> Toast.makeText(MainActivity.this,
                    "عشان نور يقرأ القصص: نزّلوا اللغة العربية من إعدادات «تحويل النص إلى كلام» في الموبايل",
                    Toast.LENGTH_LONG).show());
        }
    }

    public class Bridge {
        @JavascriptInterface
        public boolean ttsOk() { return ttsReady; }

        @JavascriptInterface
        public void speak(String text) { speakNow(text, 1.0f, "ar"); }

        /** نفس القراءة بس بطبقة صوت أعلى (طفولية) ولهجة البلد لو الموبايل بيدعمها */
        @JavascriptInterface
        public void speak2(String text, float pitch, String lang) { speakNow(text, pitch, lang); }

        @JavascriptInterface
        public void stopSpeak() { if (tts != null) tts.stop(); }

        /** التطبيق بيبعت مواعيد التذكير ورسايلها لكل طفل */
        @JavascriptInterface
        public void setReminders(String json) { Reminders.save(MainActivity.this, json); }

        /** إذن الإشعارات (أندرويد ١٣ وأحدث) */
        @JavascriptInterface
        public void askNotify() {
            if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) {
                runOnUiThread(() -> requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 7));
            }
        }
    }
}
