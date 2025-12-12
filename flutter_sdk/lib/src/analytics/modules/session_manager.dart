class SessionManager {
  static final SessionManager instance = SessionManager._();
  SessionManager._();

  String? _userId;
  String _sessionId = _genId();

  String get userId => _userId ?? "";  // ALWAYS returns string
  String get sessionId => _sessionId;

  void start() {
    _sessionId = _genId();
  }

  void identify(String id) {
    _userId = id;
  }

  static String _genId() {
    final ts = DateTime.now().microsecondsSinceEpoch;
    final r = (ts % 999999);
    return "$ts$r";
  }
}
