import 'package:realm/realm.dart';

class ModelSerialization {
  static Map<String, dynamic> serialize(RealmObject object) {
    // This requires reflection or code generation metadata to be truly generic.
    // Or we manually map `toEjson()` if available/exposed, or use `toJson()`.
    // RealmObjects might not have a generic toMap().
    
    // Fallback: toString() or if user implements toJson calling it dynamically.
    return {
       'description': object.toString(),
       // 'primaryKey': ...
       // 'properties': ...
    };
  }
  
  static dynamic deserializeValue(String type, String value) {
     switch(type) {
        case 'int': return int.tryParse(value);
        case 'double': return double.tryParse(value);
        case 'bool': return value.toLowerCase() == 'true';
        default: return value;
     }
  }
}
