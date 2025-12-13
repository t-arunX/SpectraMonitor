import 'dart:async';
import 'dart:convert';
import 'package:flutter/material.dart';
import 'api_client.dart';

class AutocompleteSearch extends StatefulWidget {
  final ApiClient client;
  final void Function(Map<String, dynamic> location) onSelected;

  const AutocompleteSearch({
    Key? key, 
    required this.client, 
    required this.onSelected
  }) : super(key: key);

  @override
  State<AutocompleteSearch> createState() => _AutocompleteSearchState();
}

class _AutocompleteSearchState extends State<AutocompleteSearch> {
  final TextEditingController _controller = TextEditingController();
  final LayerLink _layerLink = LayerLink();
  Timer? _debounce;
  List<Map<String, dynamic>> _suggestions = [];
  bool _isLoading = false;
  OverlayEntry? _overlayEntry;
  final FocusNode _focusNode = FocusNode();

  @override
  void initState() {
    super.initState();
    _focusNode.addListener(() {
      if (!_focusNode.hasFocus) {
        _removeOverlay();
      } else if (_suggestions.isNotEmpty) {
        _showOverlay();
      }
    });
  }

  void _onChanged() {
    if (_debounce?.isActive ?? false) _debounce!.cancel();
    _debounce = Timer(const Duration(milliseconds: 300), _fetchSuggestions);
  }

  Future<void> _fetchSuggestions() async {
    final query = _controller.text.trim();
    if (query.isEmpty) {
      if (mounted) setState(() => _suggestions = []);
      _removeOverlay();
      return;
    }

    if (mounted) setState(() => _isLoading = true);

    try {
      final resp = await widget.client.get('/search/autocomplete', query: {'q': query});
      if (resp.statusCode == 200) {
        // Expecting [ { "name": "Place", "lat": 1.0, "lon": 2.0 }, ... ]
        // But for now, backend stub might not match strict schema. 
        // We'll adapt to a simple list of strings or objects.
        final List<dynamic> data = jsonDecode(resp.body);
        
        final List<Map<String, dynamic>> parsed = [];
        for (var item in data) {
          if (item is Map<String, dynamic>) {
            parsed.add(item);
          } else if (item is String) {
             // Mockup fallback if backend returns only strings
             parsed.add({"display_name": item, "lat": 0.0, "lon": 0.0});
          }
        }

        if (mounted) {
          setState(() {
            _suggestions = parsed;
            _isLoading = false;
          });
          if (_suggestions.isNotEmpty) _showOverlay();
          else _removeOverlay();
        }
      } else {
         if (mounted) setState(() => _isLoading = false);
      }
    } catch (e) {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  void _showOverlay() {
    if (_overlayEntry != null) return;
    
    _overlayEntry = OverlayEntry(
      builder: (context) {
        return Positioned(
          width: 300, // Fixed width or match parent
          child: CompositedTransformFollower(
            link: _layerLink,
            showWhenUnlinked: false,
            offset: const Offset(0.0, 50.0),
            child: Material(
              elevation: 4.0,
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxHeight: 200),
                child: ListView.builder(
                  padding: EdgeInsets.zero,
                  shrinkWrap: true,
                  itemCount: _suggestions.length,
                  itemBuilder: (context, index) {
                    final item = _suggestions[index];
                    final name = item['display_name'] ?? item['name'] ?? 'Unknown';
                    return ListTile(
                      title: Text(name),
                      onTap: () {
                        widget.onSelected(item);
                        _controller.text = name;
                        _removeOverlay();
                        _focusNode.unfocus();
                      },
                    );
                  },
                ),
              ),
            ),
          ),
        );
      },
    );

    Overlay.of(context).insert(_overlayEntry!);
  }

  void _removeOverlay() {
    _overlayEntry?.remove();
    _overlayEntry = null;
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _controller.dispose();
    _focusNode.dispose();
    _removeOverlay();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return CompositedTransformTarget(
      link: _layerLink,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(8),
          boxShadow: const [BoxShadow(blurRadius: 4, color: Colors.black26)],
        ),
        child: Row(
          children: [
            const Icon(Icons.search, color: Colors.grey),
            const SizedBox(width: 8),
            Expanded(
              child: TextField(
                focusNode: _focusNode,
                controller: _controller,
                decoration: const InputDecoration(
                  hintText: 'Search places...',
                  border: InputBorder.none,
                ),
                onChanged: (_) => _onChanged(),
              ),
            ),
            if (_isLoading)
              const SizedBox(
                width: 16, 
                height: 16, 
                child: CircularProgressIndicator(strokeWidth: 2)
              ),
          ],
        ),
      ),
    );
  }
}
