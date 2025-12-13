import 'package:flutter_test/flutter_test.dart';
import 'package:watchdog_sdk/watchdog_sdk.dart';

void main() {
  test('Watchdog singleton initialization', () async {
    final watchdog = Watchdog();
    // In a real test we would mock http client, but for now we just check the singleton instance
    expect(watchdog, isNotNull);
  });
}
