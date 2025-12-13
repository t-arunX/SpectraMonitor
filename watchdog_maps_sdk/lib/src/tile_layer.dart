import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:path_provider/path_provider.dart';
import 'api_client.dart';

import 'dart:ui' as ui;

class WatchdogTileLayer extends StatefulWidget {
  final String baseUrl;
  final String? apiKey;
  final double minZoom;
  final double maxZoom;

  const WatchdogTileLayer({
    Key? key,
    required this.baseUrl,
    this.apiKey,
    this.minZoom = 0,
    this.maxZoom = 18,
  }) : super(key: key);

  @override
  State<WatchdogTileLayer> createState() => _WatchdogTileLayerState();
}

class _WatchdogTileLayerState extends State<WatchdogTileLayer> {
  late final ApiClient _client;
  Directory? _cacheDir;

  @override
  void initState() {
    super.initState();
    _client = ApiClient(baseUrl: widget.baseUrl, apiKey: widget.apiKey);
    _initCache();
  }

  Future<void> _initCache() async {
    final dir = await getTemporaryDirectory();
    final cache = Directory('${dir.path}/tile_cache');
    if (!await cache.exists()) {
      await cache.create(recursive: true);
    }
    if (mounted) {
      setState(() {
        _cacheDir = cache;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_cacheDir == null) {
      return const SizedBox.shrink();
    }
    
    return TileLayer(
      urlTemplate: '${widget.baseUrl}/tiles/{z}/{x}/{y}.png',
      minZoom: widget.minZoom,
      maxZoom: widget.maxZoom,
      tileProvider: _WatchdogTileProvider(_client, _cacheDir!),
    );
  }
}

class _WatchdogTileProvider extends TileProvider {
  final ApiClient client;
  final Directory cacheDir;

  _WatchdogTileProvider(this.client, this.cacheDir);

  @override
  ImageProvider getImage(TileCoordinates coordinates, TileLayer options) {
    // We return a specialized ImageProvider that handles the caching logic
    return _CachedTileImageProvider(coordinates, client, cacheDir);
  }
}

class _CachedTileImageProvider extends ImageProvider<_CachedTileImageProvider> {
  final TileCoordinates coords;
  final ApiClient client;
  final Directory cacheDir;

  _CachedTileImageProvider(this.coords, this.client, this.cacheDir);

  @override
  Future<_CachedTileImageProvider> obtainKey(ImageConfiguration configuration) {
    return Future.value(this);
  }

  @override
  ImageStreamCompleter loadImage(_CachedTileImageProvider key, ImageDecoderCallback decode) {
    return MultiFrameImageStreamCompleter(
      codec: _loadAsync(key, decode),
      scale: 1.0,
      informationCollector: () sync* {
        yield DiagnosticsProperty<ImageProvider>('Image provider', this);
        yield DiagnosticsProperty<_CachedTileImageProvider>('Image key', key);
      },
    );
  }

  Future<ui.Codec> _loadAsync(_CachedTileImageProvider key, ImageDecoderCallback decode) async {
    final file = File('${cacheDir.path}/${coords.z}/${coords.x}/${coords.y}.png');
    
    Uint8List bytes;
    if (await file.exists()) {
      bytes = await file.readAsBytes();
    } else {
       try {
        final path = '/tiles/${coords.z}/${coords.x}/${coords.y}.png';
        final response = await client.get(path);
        if (response.statusCode == 200) {
          bytes = response.bodyBytes;
          // Cache it
          await file.parent.create(recursive: true);
          await file.writeAsBytes(bytes);
        } else {
          // Fallback or empty (transparent 1x1 pixel)
          bytes = Uint8List.fromList([
            0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 
            0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52, 
            0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 
            0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4, 
            0x89, 0x00, 0x00, 0x00, 0x0A, 0x49, 0x44, 0x41, 
            0x54, 0x78, 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00, 
            0x05, 0x00, 0x01, 0x0D, 0x0A, 0x2D, 0xB4
          ]);
        }
      } catch (e) {
         // Fallback on error
          bytes = Uint8List.fromList([
            0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 
            0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52, 
            0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 
            0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4, 
            0x89, 0x00, 0x00, 0x00, 0x0A, 0x49, 0x44, 0x41, 
            0x54, 0x78, 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00, 
            0x05, 0x00, 0x01, 0x0D, 0x0A, 0x2D, 0xB4
          ]);
      }
    }
    
    return await decode(await ui.ImmutableBuffer.fromUint8List(bytes));
  }

  @override
  bool operator ==(Object other) {
    if (other.runtimeType != runtimeType) return false;
    return other is _CachedTileImageProvider &&
        other.coords == coords &&
        other.cacheDir.path == cacheDir.path;
  }

  @override
  int get hashCode => Object.hash(coords, cacheDir.path);
}


