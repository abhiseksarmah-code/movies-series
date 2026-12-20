package com.abhisek.twotickets;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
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
    private Updater updater;
    private String newVersion;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.page));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        updater = new Updater(this, new Updater.Ready() {
            @Override
            public void show(String version) {
                newVersion = version;
                showUpdate();
            }

            @Override
            public void nothing(boolean checked) {
                web.evaluateJavascript("window.ttNoUpdate && ttNoUpdate(" + checked + ")", null);
            }
        });
        web.addJavascriptInterface(new Bridge(), "TwoTicketsApp");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView v, String url) {
                showUpdate();
            }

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

    /** What the page may ask of the app. Only the packed page ever runs here: links to other sites open in the browser. */
    private final class Bridge {
        private final SharedPreferences data = getSharedPreferences("two-tickets", MODE_PRIVATE);
        private final SharedPreferences key = getSharedPreferences("key", MODE_PRIVATE); // left out of backups

        @JavascriptInterface
        public String load() {
            return data.getString("data", "{}");
        }

        /** Returns only once the text is on disk, so a rating survives the app being closed straight after. */
        @JavascriptInterface
        public boolean save(String text) {
            return data.edit().putString("data", text).commit();
        }

        @JavascriptInterface
        public String getKey() {
            return key.getString("github", "");
        }

        @JavascriptInterface
        public void setKey(String value) {
            key.edit().putString("github", value).commit();
        }

        /** Keys for the film databases, kept beside the GitHub key. */
        @JavascriptInterface
        public String getSecret(String name) {
            return key.getString("secret-" + name, "");
        }

        @JavascriptInterface
        public void setSecret(String name, String value) {
            key.edit().putString("secret-" + name, value).commit();
        }

        @JavascriptInterface
        public String version() {
            return "1." + updater.installed();
        }

        /** The page's background as "r,g,b", so the system bars match the chosen tab. */
        @JavascriptInterface
        public void bar(String rgb) {
            String[] c = rgb.split(",");
            int colour = Color.rgb(Integer.parseInt(c[0].trim()), Integer.parseInt(c[1].trim()), Integer.parseInt(c[2].trim()));
            runOnUiThread(() -> {
                getWindow().setStatusBarColor(colour);
                getWindow().setNavigationBarColor(colour);
            });
        }

        @JavascriptInterface
        public void checkUpdate() {
            runOnUiThread(() -> updater.check(true));
        }

        @JavascriptInterface
        public void update() {
            runOnUiThread(updater::install);
        }
    }

    private void showUpdate() {
        if (newVersion != null) web.evaluateJavascript("window.ttUpdate && ttUpdate(" + org.json.JSONObject.quote(newVersion) + ")", null);
    }

    @Override
    protected void onResume() {
        super.onResume();
        updater.resumed();
    }

    @Override
    protected void onStop() {
        super.onStop();
        updater.left();
    }

    private WebResourceResponse fromApp(String path) {
        try {
            String type = path.endsWith(".html") ? "text/html" : path.endsWith(".js") ? "text/javascript"
                    : path.endsWith(".json") ? "application/json" : path.endsWith(".otf") ? "font/otf" : "application/octet-stream";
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
