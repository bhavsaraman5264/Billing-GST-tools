package com.billingtools.app;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Draw the app behind the status and navigation bars, so the app bar's colour reaches the
        // top of the screen. Screens pad themselves with env(safe-area-inset-*), see AppLayout.
        // Only after super.onCreate: Capacitor switches from the splash theme there, and a window
        // set up any earlier keeps the splash theme's title bar.
        EdgeToEdge.enable(this);
    }
}
