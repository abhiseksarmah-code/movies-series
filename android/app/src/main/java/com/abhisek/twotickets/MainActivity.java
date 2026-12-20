package com.abhisek.twotickets;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;

/** Shows the page that is packed inside the app. Ratings are kept in the app's own storage on the phone. */
public class MainActivity extends Activity {
    // A name Google reserves for pages packed in apps. It never goes out to the internet.
    private static final String HOST = "appassets.androidplatform.net";
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(0xFF26140F);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(new Store(getSharedPreferences("two-tickets", MODE_PRIVATE)), "TwoTicketsApp");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return HOST.equals(r.getUrl().getHost()) ? fromApp(r.getUrl().getPath()) : null;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost())) return false;
                if ("https".equals(u.getScheme())) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, u));
                    } catch (ActivityNotFoundException ignored) {
                        // No browser on the phone: nothing to open the link with.
                    }
                }
                return true;
            }
        });
        setContentView(web);
        if (state == null || web.restoreState(state) == null) web.loadUrl("https://" + HOST + "/index.html");
    }

    /** What the page may ask of the app: keep one piece of text, and give it back. */
    private static final class Store {
        private final SharedPreferences prefs;

        Store(SharedPreferences prefs) {
            this.prefs = prefs;
        }

        @JavascriptInterface
        public String load() {
            return prefs.getString("data", "{}");
        }

        /** Returns only once the text is on disk, so a rating survives the app being closed straight after. */
        @JavascriptInterface
        public boolean save(String text) {
            return prefs.edit().putString("data", text).commit();
        }
    }

    private WebResourceResponse fromApp(String path) {
        try {
            String type = path.endsWith(".html") ? "text/html" : path.endsWith(".js") ? "text/javascript"
                    : path.endsWith(".woff2") ? "font/woff2" : "application/octet-stream";
            return new WebResourceResponse(type, type.startsWith("text") ? "utf-8" : null, getAssets().open(path.substring(1)));
        } catch (IOException e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    /** Back closes an open box in the page first, then the app. */
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("!!(window.ttBack && ttBack())", closed -> {
            if (!"true".equals(closed)) finish();
        });
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
