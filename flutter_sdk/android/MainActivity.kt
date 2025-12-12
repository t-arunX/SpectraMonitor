

import android.os.Bundle
import io.flutter.embedding.android.FlutterActivity
import io.flutter.plugin.common.MethodChannel

class MainActivity: FlutterActivity() {
  private val CHANNEL = "com.yourapp.analytics/native_crash"

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    // Uncaught exception handler
    Thread.setDefaultUncaughtExceptionHandler { thread, throwable ->
      val channel = MethodChannel(flutterEngine?.dartExecutor?.binaryMessenger, CHANNEL)
      val map: MutableMap<String, Any> = HashMap()
      map["message"] = throwable.message ?: "unknown"
      map["stack"] = throwable.stackTraceToString()
      channel.invokeMethod("nativeCrash", map)
      // give a little time for dart side to queue the event
      try { Thread.sleep(300) } catch (_: Exception) {}
      // rethrow to let system handle as usual
      throw throwable
    }
  }
}
