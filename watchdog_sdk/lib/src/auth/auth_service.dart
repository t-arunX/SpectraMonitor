import '../transport/transport_service.dart';

class AuthService {
  final TransportService _transport;

  AuthService(this._transport);

  Future<void> login(String email, String password) async {
    final response = await _transport.post('/auth/login', {
      'email': email,
      'password': password,
    });
    if (response != null && response['token'] != null) {
      _transport.setAuthToken(response['token']);
    }
  }

  Future<void> register(String email, String password, String fullName) async {
    final response = await _transport.post('/auth/register', {
      'email': email,
      'password': password,
      'fullName': fullName,
    });
    if (response != null && response['token'] != null) {
      _transport.setAuthToken(response['token']);
    }
  }

  Future<void> verifyEmail(String token) async {
    await _transport.get('/auth/verifyEmail', queryParams: {'token': token});
  }

  Future<String> startOAuth(String provider) async {
    final response = await _transport.post('/auth/oauth/$provider/start', {});
    return response['url'];
  }

  Future<void> enableMFA() async {
    await _transport.post('/auth/enableMFA', {});
  }
}
