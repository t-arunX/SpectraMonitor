# Integration Guide: Using SpectraMonitor SDK in Other Projects

There are three primary ways to use this SDK in another Flutter application ("consumer app").

## Option 1: Local Path (Best for Development)

If your consumer app is on the **same machine** as this SDK code, use the `path` dependency.

1. Open the `pubspec.yaml` of your **consumer app**.
2. Add the dependency pointing to the local folder:

```yaml
dependencies:
  flutter:
    sdk: flutter
    
  # Add this:
  spectra_monitor:
    path: /Users/developer/Tarun/java/SpectraMonitor/flutter_sdk
```

3. Run `flutter pub get`.

*Pros: Immediate updates when you change SDK code.*
*Cons: Only works on your machine.*

---

## Option 2: Git Dependency (Best for Teams)

If you push this `flutter_sdk` folder to a Git repository (e.g., GitHub, GitLab), you can reference it directly.

1. Ensure `flutter_sdk` is the root of the repo (or specify `path` if it's in a subfolder).
2. In your consumer app's `pubspec.yaml`:

```yaml
dependencies:
  spectra_monitor:
    git:
      url: https://github.com/YOUR_ORG/spectra_monitor_repo.git
      ref: main  # or a specific branch/tag
      # path: flutter_sdk  <-- Use this if the SDK is in a subfolder of the repo
```

3. Run `flutter pub get`.

---

## Option 3: Publish to Pub.dev (Public) or Private Server

To distribute it as a proper versioned package:

1. **Prepare**: Update `version: 1.0.0` in `flutter_sdk/pubspec.yaml`.
2. **Check**: Run `flutter pub publish --dry-run` to verify everything is correct.
3. **Publish**: Run `flutter pub publish`.

**Private Server**: If using a private pub server (like OnePub or Cloudsmith), follow their specific setup instructions (usually `flutter pub publish --server=...`).

---

## Usage After Installation

Once added via any method above, import and use as normal:

```dart
import 'package:spectra_monitor/spectra_monitor.dart';

void main() {
  runApp(
    AnalyticsLayer(
      endpoint: "...",
      config: AnalyticsConfig(...),
      child: MyApp(),
    )
  );
}
```
