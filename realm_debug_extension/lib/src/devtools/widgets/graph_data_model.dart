import 'package:flutter/material.dart';
import 'dart:math' as math;

/// Data model for the relationship graph
class GraphData {
  final List<GraphNode> nodes;
  final List<GraphEdge> edges;
  final List<String> orphanedNodeIds;
  final List<CircularReference> circularReferences;

  GraphData({
    required this.nodes,
    required this.edges,
    required this.orphanedNodeIds,
    required this.circularReferences,
  });

  factory GraphData.fromJson(Map<String, dynamic> json) {
    return GraphData(
      nodes: (json['nodes'] as List?)
              ?.map((e) => GraphNode.fromJson(e as Map<String, dynamic>))
              .toList() ??
          [],
      edges: (json['edges'] as List?)
              ?.map((e) => GraphEdge.fromJson(e as Map<String, dynamic>))
              .toList() ??
          [],
      orphanedNodeIds:
          (json['orphans'] as List?)?.cast<String>() ?? [],
      circularReferences: (json['circularRefs'] as List?)
              ?.map((e) => CircularReference.fromJson(e as Map<String, dynamic>))
              .toList() ??
          [],
    );
  }

  bool isOrphaned(String nodeId) => orphanedNodeIds.contains(nodeId);

  bool isInCircularReference(String nodeId) {
    return circularReferences.any((ref) => ref.nodeIds.contains(nodeId));
  }
}

/// Represents a node in the graph (an object)
class GraphNode {
  final String id; // Format: "className:primaryKey"
  final String className;
  final String? primaryKey;
  final int objectCount; // For schema-level nodes
  final Map<String, dynamic>? objectData; // Optional object details
  
  Offset position; // For graph layout

  GraphNode({
    required this.id,
    required this.className,
    this.primaryKey,
    this.objectCount = 1,
    this.objectData,
    this.position = Offset.zero,
  });

  factory GraphNode.fromJson(Map<String, dynamic> json) {
    return GraphNode(
      id: json['id'] as String,
      className: json['className'] as String,
      primaryKey: json['primaryKey'] as String?,
      objectCount: json['objectCount'] as int? ?? 1,
      objectData: json['objectData'] as Map<String, dynamic>?,
      position: Offset.zero,
    );
  }

  String get displayName => primaryKey ?? className;
  
  bool get isSchemaNode => primaryKey == null;
}

/// Represents an edge in the graph (a relationship)
class GraphEdge {
  final String fromNodeId;
  final String toNodeId;
  final String propertyName;
  final String relationType; // 'one-to-one', 'one-to-many'

  GraphEdge({
    required this.fromNodeId,
    required this.toNodeId,
    required this.propertyName,
    this.relationType = 'one-to-one',
  });

  factory GraphEdge.fromJson(Map<String, dynamic> json) {
    return GraphEdge(
      fromNodeId: json['from'] as String,
      toNodeId: json['to'] as String,
      propertyName: json['property'] as String,
      relationType: json['type'] as String? ?? 'one-to-one',
    );
  }
}

/// Represents a circular reference in the graph
class CircularReference {
  final List<String> nodeIds; // List of node IDs forming the cycle
  final String description;

  CircularReference({
    required this.nodeIds,
    required this.description,
  });

  factory CircularReference.fromJson(Map<String, dynamic> json) {
    return CircularReference(
      nodeIds: (json['nodes'] as List).cast<String>(),
      description: json['description'] as String,
    );
  }

  String get path => nodeIds.join(' → ');
}

/// Graph layout algorithm
class GraphLayoutEngine {
  static const double nodeRadius = 40.0;
  static const double minDistance = 150.0;
  static const int maxIterations = 100;

  /// Simple force-directed layout
  static void applyForceDirectedLayout(GraphData graphData, Size canvasSize) {
    final nodes = graphData.nodes;
    final edges = graphData.edges;

    // Initialize random positions
    for (int i = 0; i < nodes.length; i++) {
      nodes[i].position = Offset(
        canvasSize.width / 2 + (i % 3 - 1) * 100,
        canvasSize.height / 2 + (i ~/ 3 - nodes.length ~/ 6) * 100,
      );
    }

    // Force-directed iterations
    for (int iteration = 0; iteration < maxIterations; iteration++) {
      final forces = List.generate(nodes.length, (_) => Offset.zero);

      // Repulsion between all nodes
      for (int i = 0; i < nodes.length; i++) {
        for (int j = i + 1; j < nodes.length; j++) {
          final diff = nodes[i].position - nodes[j].position;
          final distance = diff.distance.clamp(1.0, double.infinity);
          final force = diff / distance * (minDistance * minDistance / distance);
          forces[i] += force;
          forces[j] -= force;
        }
      }

      // Attraction along edges
      for (final edge in edges) {
        final fromIdx = nodes.indexWhere((n) => n.id == edge.fromNodeId);
        final toIdx = nodes.indexWhere((n) => n.id == edge.toNodeId);
        
        if (fromIdx != -1 && toIdx != -1) {
          final diff = nodes[toIdx].position - nodes[fromIdx].position;
          final distance = diff.distance;
          if (distance > 0) {
            final force = diff / distance * (distance / minDistance) * 0.5;
            forces[fromIdx] += force;
            forces[toIdx] -= force;
          }
        }
      }

      // Apply forces with damping
      final damping = 0.85;
      for (int i = 0; i < nodes.length; i++) {
        nodes[i].position += forces[i] * damping;
        
        // Keep within bounds
        nodes[i].position = Offset(
          nodes[i].position.dx.clamp(nodeRadius, canvasSize.width - nodeRadius),
          nodes[i].position.dy.clamp(nodeRadius, canvasSize.height - nodeRadius),
        );
      }
    }
  }

  /// Circular layout for small graphs
  static void applyCircularLayout(GraphData graphData, Size canvasSize) {
    final nodes = graphData.nodes;
    final center = Offset(canvasSize.width / 2, canvasSize.height / 2);
    final radius = (canvasSize.width.min(canvasSize.height) / 2) - nodeRadius * 2;

    for (int i = 0; i < nodes.length; i++) {
      final angle = (i / nodes.length) * 2 * math.pi;
      nodes[i].position = center + Offset(
        radius * math.cos(angle),
        radius * math.sin(angle),
      );
    }
  }
}

// Helper for min
extension on double {
  double min(double other) => this < other ? this : other;
}
