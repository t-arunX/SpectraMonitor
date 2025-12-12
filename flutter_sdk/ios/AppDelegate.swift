import UIKit
import Flutter

@UIApplicationMain
@objc class AppDelegate: FlutterAppDelegate {
  private let channelName = "com.yourapp.analytics/native_crash"

  override func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
  ) -> Bool {
    let controller : FlutterViewController = window?.rootViewController as! FlutterViewController
    let channel = FlutterMethodChannel(name: channelName, binaryMessenger: controller.binaryMessenger)

    NSSetUncaughtExceptionHandler { exception in
      let info: [String: Any] = [
        "message": exception.name.rawValue,
        "stack": exception.callStackSymbols.joined(separator: "\n")
      ]
      channel.invokeMethod("nativeCrash", arguments: info)
      // allow time for Dart handler to queue
      Thread.sleep(forTimeInterval: 0.3)
    }
    return super.application(application, didFinishLaunchingWithOptions: launchOptions)
  }
}
