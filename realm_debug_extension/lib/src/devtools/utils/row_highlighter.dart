import 'package:flutter/material.dart';

/// Row highlighting utility for Realm Debug Extension
/// Provides conditional row highlighting based on user-defined rules
class RowHighlighter {
  final Map<String, HighlightRule> _rules = {};
  
  /// Add a highlight rule
  void addRule(String id, HighlightRule rule) {
    _rules[id] = rule;
  }
  
  /// Remove a rule
  void removeRule(String id) {
    _rules.remove(id);
  }
  
  /// Clear all rules
  void clearAll() {
    _rules.clear();
  }
  
  /// Get all rules
  Map<String, HighlightRule> get rules => Map.unmodifiable(_rules);
  
  /// Evaluate an object against all rules and return the first matching color
  Color? getHighlightColor(Map<String, dynamic> object) {
    for (final rule in _rules.values) {
      if (rule.evaluate(object)) {
        return rule.color;
      }
    }
    return null;
  }
}

/// A highlighting rule with condition and color
class HighlightRule {
  final String name;
  final String condition; // Simple condition like "status == 'active'"
  final Color color;
  
  HighlightRule({
    required this.name,
    required this.condition,
    required this.color,
  });
  
  /// Evaluate if this rule matches the given object
  bool evaluate(Map<String, dynamic> object) {
    try {
      // Parse simple conditions
      // Format: "propertyName operator value"
      final parts = condition.trim().split(RegExp(r'\s+'));
      
      if (parts.length != 3) return false;
      
      final propertyName = parts[0];
      final operator = parts[1];
      final expectedValue = parts[2].replaceAll("'", '').replaceAll('"', '');
      
      final actualValue = object[propertyName]?.toString() ?? '';
      
      switch (operator) {
        case '==':
        case '=':
          return actualValue.toLowerCase() == expectedValue.toLowerCase();
        case '!=':
          return actualValue.toLowerCase() != expectedValue.toLowerCase();
        case '>':
          final actualNum = double.tryParse(actualValue);
          final expectedNum = double.tryParse(expectedValue);
          if (actualNum != null && expectedNum != null) {
            return actualNum > expectedNum;
          }
          return false;
        case '<':
          final actualNum = double.tryParse(actualValue);
          final expectedNum = double.tryParse(expectedValue);
          if (actualNum != null && expectedNum != null) {
            return actualNum < expectedNum;
          }
          return false;
        case '>=':
          final actualNum = double.tryParse(actualValue);
          final expectedNum = double.tryParse(expectedValue);
          if (actualNum != null && expectedNum != null) {
            return actualNum >= expectedNum;
          }
          return false;
        case '<=':
          final actualNum = double.tryParse(actualValue);
          final expectedNum = double.tryParse(expectedValue);
          if (actualNum != null && expectedNum != null) {
            return actualNum <= expectedNum;
          }
          return false;
        case 'contains':
          return actualValue.toLowerCase().contains(expectedValue.toLowerCase());
        default:
          return false;
      }
    } catch (e) {
      return false;
    }
  }
  
  /// Predefined highlight rules
  static HighlightRule active() => HighlightRule(
        name: 'Active Items',
        condition: 'status == active',
        color: Colors.green.withOpacity(0.2),
      );
  
  static HighlightRule inactive() => HighlightRule(
        name: 'Inactive Items',
        condition: 'status == inactive',
        color: Colors.grey.withOpacity(0.2),
      );
  
  static HighlightRule error() => HighlightRule(
        name: 'Error State',
        condition: 'status == error',
        color: Colors.red.withOpacity(0.2),
      );
  
  static HighlightRule warning() => HighlightRule(
        name: 'Warning State',
        condition: 'status == warning',
        color: Colors.orange.withOpacity(0.2),
      );
}
