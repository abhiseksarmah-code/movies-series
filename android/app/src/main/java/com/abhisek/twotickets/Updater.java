package com.abhisek.twotickets;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.SystemClock;
import android.provider.Settings;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;

/**
 * Keeps the app on the latest GitHub release. A new version downloads while the app is open. The first time, the person
 * taps Update and Android asks them to allow it. After that the app may update itself, which it does on leaving the screen.
 */
final class Updater {
    private static final String LATEST = "https://api.github.com/repos/abhiseksarmah-code/movies-series/releases/latest";
    private static final long EVERY = 3600_000;

    interface Ready {
        void show(String version);
    }

    private final Activity app;
    private final Ready ready;
    private long lastCheck = -EVERY;
    private volatile boolean busy;
    private volatile File apk;
    private boolean waitingForPermission;

    Updater(Activity app, Ready ready) {
        this.app = app;
        this.ready = ready;
    }

    void check() {
        long now = SystemClock.elapsedRealtime();
        if (busy || apk != null || now - lastCheck < EVERY) return;
        busy = true;
        lastCheck = now;
        new Thread(() -> {
            try {
                find();
            } catch (Exception e) {
                lastCheck = -EVERY; // no connection, or GitHub did not answer: try again next time the app opens
            }
            busy = false;
        }).start();
    }

    private void find() throws Exception {
        JSONObject release = new JSONObject(new String(read(LATEST), "UTF-8"));
        String version = release.getString("tag_name").replaceFirst("^v", "");
        int code = Integer.parseInt(version.substring(version.lastIndexOf('.') + 1)); // v1.12 is build 12
        if (code <= installed()) return;
        JSONArray files = release.getJSONArray("assets");
        for (int i = 0; i < files.length(); i++) {
            JSONObject f = files.getJSONObject(i);
            if (!f.getString("name").equals("TwoTickets.apk")) continue;
            byte[] bytes = read(f.getString("browser_download_url"));
            String expected = f.optString("digest");
            if (!expected.equals("sha256:" + sha256(bytes))) throw new IOException("the download is damaged");
            File out = new File(app.getCacheDir(), "update.apk");
            try (FileOutputStream o = new FileOutputStream(out)) {
                o.write(bytes);
            }
            apk = out;
            app.runOnUiThread(() -> ready.show(version));
        }
    }

    long installed() {
        try {
            return app.getPackageManager().getPackageInfo(app.getPackageName(), 0).versionCode;
        } catch (PackageManager.NameNotFoundException e) {
            return Integer.MAX_VALUE;
        }
    }

    /** The person tapped Update. */
    void install() {
        if (apk == null) return;
        if (!app.getPackageManager().canRequestPackageInstalls()) {
            waitingForPermission = true;
            app.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + app.getPackageName())));
            return;
        }
        commit();
    }

    /** Back from the settings screen: carry on if the person allowed it. */
    void resumed() {
        if (waitingForPermission) {
            waitingForPermission = false;
            if (app.getPackageManager().canRequestPackageInstalls()) commit();
        }
        check();
    }

    /** Leaving the app is the moment to update without interrupting, if Android lets this app do so without asking. */
    void left() {
        if (apk == null || waitingForPermission || Build.VERSION.SDK_INT < 31 || !app.getPackageManager().canRequestPackageInstalls()) return;
        try {
            String by = app.getPackageManager().getInstallSourceInfo(app.getPackageName()).getInstallingPackageName();
            if (app.getPackageName().equals(by)) commit();
        } catch (PackageManager.NameNotFoundException ignored) {
            // This app is always installed while it runs.
        }
    }

    private void commit() {
        File from = apk;
        apk = null;
        lastCheck = -EVERY; // if the person says no, offer it again next time
        PackageInstaller installer = app.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams params = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        params.setAppPackageName(app.getPackageName());
        if (Build.VERSION.SDK_INT >= 31) params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        try (PackageInstaller.Session session = installer.openSession(installer.createSession(params))) {
            try (InputStream in = new FileInputStream(from); OutputStream out = session.openWrite("app", 0, from.length())) {
                copy(in, out);
                session.fsync(out);
            }
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            session.commit(PendingIntent.getBroadcast(app, 0, new Intent(app, InstallReceiver.class), flags).getIntentSender());
        } catch (IOException | RuntimeException e) {
            android.util.Log.w("TwoTickets", "Update not installed", e);
        }
    }

    private static byte[] read(String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        try (InputStream in = c.getInputStream()) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            copy(in, out);
            return out.toByteArray();
        } finally {
            c.disconnect();
        }
    }

    private static void copy(InputStream in, OutputStream out) throws IOException {
        byte[] b = new byte[16384];
        for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
    }

    private static String sha256(byte[] b) throws Exception {
        StringBuilder s = new StringBuilder();
        for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) s.append(String.format("%02x", x));
        return s.toString();
    }
}
