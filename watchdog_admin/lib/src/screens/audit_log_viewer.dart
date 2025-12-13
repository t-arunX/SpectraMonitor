import 'package:flutter/material.dart';
import '../services/admin_api_service.dart';
import '../config.dart';

class AuditLogViewer extends StatelessWidget {
  const AuditLogViewer({super.key});

  @override
  Widget build(BuildContext context) {
    final apiService = AdminApiService(baseUrl: AppConfig.apiBaseUrl, authToken: 'dummy');

    return Scaffold(
      appBar: AppBar(title: const Text('Platform Audit Logs')),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(8.0),
            child: TextField(
              decoration: InputDecoration(
                hintText: 'Search audit logs...',
                prefixIcon: const Icon(Icons.search),
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
              ),
            ),
          ),
          Expanded(
            child: FutureBuilder<List<Map<String, dynamic>>>(
              future: apiService.getAuditLogs(),
              builder: (context, snapshot) {
                if (snapshot.connectionState == ConnectionState.waiting) {
                  return const Center(child: CircularProgressIndicator());
                }
                final logs = snapshot.data ?? [];

                return SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: DataTable(
                    columns: const [
                      DataColumn(label: Text('Timestamp')),
                      DataColumn(label: Text('Action')),
                      DataColumn(label: Text('Actor')),
                      DataColumn(label: Text('Details')),
                    ],
                    rows: logs.map((log) => DataRow(
                      cells: [
                        DataCell(Text(log['timestamp'])),
                        DataCell(Text(log['action'], style: const TextStyle(fontWeight: FontWeight.bold))),
                        DataCell(Text(log['actor'])),
                        DataCell(Text(log['details'])),
                      ],
                    )).toList(),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
