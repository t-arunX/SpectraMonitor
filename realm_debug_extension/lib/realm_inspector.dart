export 'src/inspector_service.dart';
export 'src/model_serialization.dart';
export 'src/realm_bridge.dart';
import 'package:realm/realm.dart';
import 'src/inspector_service.dart';

/// Main entry point for the Realm Inspector.
class RealmInspector {
  /// Enables the Realm Inspector service extension.
  /// Call this in your main() function or early in your app initialization.
  static void registerRealm(Realm realm) {
    print('RealmInspector: Enabling extension...');
    InspectorService.instance.init();
    InspectorService.instance.registerRealm(realm);
  }
}
