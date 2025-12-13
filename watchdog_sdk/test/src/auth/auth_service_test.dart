import 'package:flutter_test/flutter_test.dart';
import 'package:watchdog_sdk/src/auth/auth_service.dart';
import 'package:watchdog_sdk/src/transport/transport_service.dart';

class MockTransport extends TransportService {
  MockTransport() : super(baseUrl: '', apiKey: '');

  Map<String, dynamic>? nextResponse;
  String? lastPath;
  Map<String, dynamic>? lastBody;

  @override
  Future<dynamic> post(String path, Map<String, dynamic> body) async {
    lastPath = path;
    lastBody = body;
    return nextResponse;
  }
}

void main() {
  group('AuthService', () {
    late MockTransport transport;
    late AuthService authService;

    setUp(() {
      transport = MockTransport();
      authService = AuthService(transport);
    });

    test('login posts correct data', () async {
      transport.nextResponse = {'token': 'abc'};
      await authService.login('test@example.com', 'password');

      expect(transport.lastPath, '/auth/login');
      expect(transport.lastBody, {'email': 'test@example.com', 'password': 'password'});
    });

    test('register posts correct data', () async {
      transport.nextResponse = {'token': 'abc'};
      await authService.register('test@example.com', 'password', 'Name');

      expect(transport.lastPath, '/auth/register');
      expect(transport.lastBody, {'email': 'test@example.com', 'password': 'password', 'fullName': 'Name'});
    });
  });
}
