import 'package:flutter/material.dart';
import '../services/admin_api_service.dart';
import '../config.dart';

class UserManagementScreen extends StatelessWidget {
  const UserManagementScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final apiService = AdminApiService(baseUrl: AppConfig.apiBaseUrl, authToken: 'dummy');

    return Scaffold(
      appBar: AppBar(title: const Text('User Management')),
      body: FutureBuilder<List<Map<String, dynamic>>>(
        future: apiService.getUsers(),
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError) {
            return Center(child: Text('Error: ${snapshot.error}'));
          }

          final users = snapshot.data ?? [];
          return ListView.builder(
            itemCount: users.length,
            itemBuilder: (context, index) {
              final user = users[index];
              return ListTile(
                leading: CircleAvatar(child: Text(user['id'])),
                title: Text(user['email']),
                subtitle: Text('Role: ${user['role']}'),
                trailing: PopupMenuButton(
                  itemBuilder: (context) => [
                    const PopupMenuItem(value: 'edit', child: Text('Edit Role')),
                    const PopupMenuItem(value: 'ban', child: Text('Ban User', style: TextStyle(color: Colors.red))),
                  ],
                ),
              );
            },
          );
        },
      ),
    );
  }
}
