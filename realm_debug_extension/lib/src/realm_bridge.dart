import 'package:realm/realm.dart';

class RealmBridge {
  final Realm realm;
  final Function(Map<String, dynamic>) onChange;

  RealmBridge(this.realm, this.onChange);

  void startListening() {
    // We can listen to specific types if we know them.
    // Ideally user registers types they want to inspect.
    // For this generic example, we'll assume we iterate schema.
    
    // NOTE: Realm.all<T>() requires T. We can't iterate all schemas generically easily.
    // We would need the user to pass `realm` AND a list of types or access internal maps.
  }
  
  // Example listener for a specific known collection
  void listenTo<T extends RealmObject>() {
     final results = realm.all<T>();
     results.changes.listen((changes) {
        // Serialize changes and notify
        onChange({
            'type': T.toString(),
            'inserted': changes.inserted,
            'modified': changes.modified,
            'deleted': changes.deleted,
            // We would serialize the actual objects here
        });
     });
  }
}
