import 'package:flutter/material.dart';
import 'src/screens/admin_dashboard.dart';
import 'src/screens/user_management.dart';
import 'src/screens/audit_log_viewer.dart';

void main() {
  runApp(const WatchdogAdminApp());
}

class WatchdogAdminApp extends StatelessWidget {
  const WatchdogAdminApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Watchdog Admin',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.blueGrey),
        useMaterial3: true,
      ),
      home: const AdminDashboard(),
      routes: {
        '/users': (context) => const UserManagementScreen(),
        '/audit': (context) => const AuditLogViewer(),
      },
    );
  }
}
