package com.abhisek.twotickets;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.SystemClock;
import android.provider.Settings;
import android.util.Log;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Keeps the app on the latest GitHub release. A new version downloads while the app is open. The first time, the person
 * taps Update and Android asks them to allow it. After that the app may update itself, which it does on leaving the screen.
 */
final class Updater {
    private static final String RELEASES = "https://github.com/abhiseksarmah-code/movies-series/releases/";
    private static final long EVERY = 3600_000;

    interface Ready {
        void show(String version);

        /** The person asked, and there is nothing newer, or the check did not get through. */
        void nothing(boolean checked);
    }

    private final Activity app;
    private final Ready ready;
    private long lastCheck = -EVERY;
    private volatile boolean busy;
    private volatile File apk;
    private final SharedPreferences memory; // Android may close the app while the person is allowing updates

    Updater(Activity app, Ready ready) {
        this.app = app;
        this.ready = ready;
        memory = app.getSharedPreferences("update", Activity.MODE_PRIVATE);
    }

    void check(boolean asked) {
        long now = SystemClock.elapsedRealtime();
        if (busy || !asked && (apk != null || now - lastCheck < EVERY)) return;
        busy = true;
        lastCheck = now;
        new Thread(() -> {
            try {
                if (!find() && asked) app.runOnUiThread(() -> ready.nothing(true));
            } catch (Exception e) {
                if (asked) app.runOnUiThread(() -> ready.nothing(false));
                lastCheck = -EVERY; // no connection, or GitHub did not answer: try again next time the app opens
                Log.w("TwoTickets", "Update check: " + e);
            }
            busy = false;
        }).start();
    }

    // Uses the release page's own links: GitHub's API allows few calls per address, and mobile networks share addresses.
    private boolean find() throws IOException {
        HttpURLConnection c = open(RELEASES + "latest");
        c.setInstanceFollowRedirects(false);
        String to = c.getHeaderField("Location"); // .../releases/tag/v1.12
        c.disconnect();
        if (to == null || !to.contains("/tag/v")) throw new IOException("no release found");
        String version = to.substring(to.lastIndexOf("/v") + 2);
        int code = Integer.parseInt(version.substring(version.lastIndexOf('.') + 1)); // 1.12 is build 12
        if (code <= installed()) return false;
        File out = new File(app.getCacheDir(), "update.apk");
        c = open(RELEASES + "download/v" + version + "/TwoTickets.apk");
        try (InputStream in = c.getInputStream(); OutputStream o = new FileOutputStream(out)) {
            copy(in, o);
        } finally {
            c.disconnect();
        }
        // Android checks that the file is whole and signed like this app before installing. This catches a bad download early.
        PackageInfo p = app.getPackageManager().getPackageArchiveInfo(out.getPath(), 0);
        if (p == null || !p.packageName.equals(app.getPackageName()) || p.versionCode != code) throw new IOException("the download is damaged");
        apk = out;
        app.runOnUiThread(() -> {
            ready.show(version);
            if (allowedNow()) commit();
        });
        return true;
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
            memory.edit().putBoolean("asked", true).commit();
            app.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + app.getPackageName())));
            return;
        }
        commit();
    }

    /** Back from the settings screen: carry on if the person allowed it. */
    void resumed() {
        if (apk != null && allowedNow()) commit();
        check(false);
    }

    /** The person tapped Update, went to allow it, and has allowed it. */
    private boolean allowedNow() {
        if (!memory.getBoolean("asked", false) || !app.getPackageManager().canRequestPackageInstalls()) return false;
        memory.edit().remove("asked").apply();
        return true;
    }

    /** Leaving the app is the moment to update without interrupting, if Android lets this app do so without asking. */
    void left() {
        if (apk == null || memory.getBoolean("asked", false) || Build.VERSION.SDK_INT < 31 || !app.getPackageManager().canRequestPackageInstalls()) return;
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
            Log.w("TwoTickets", "Update not installed", e);
        }
    }

    private static HttpURLConnection open(String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        return c;
    }

    private static void copy(InputStream in, OutputStream out) throws IOException {
        byte[] b = new byte[16384];
        for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
    }
}
