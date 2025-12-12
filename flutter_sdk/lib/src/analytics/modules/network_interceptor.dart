import 'dart:async';
import 'dart:convert';
import 'dart:io';
import '../analytics_core.dart';
import '../analytics_interface.dart';
import '../analytics_config.dart';

class NetworkInterceptor implements IAnalyticsModule {
  final AnalyticsConfig config;

  NetworkInterceptor(this.config);

  @override
  void init() {
    if (!config.enableNetwork) return;

    HttpOverrides.global = _AnalyticsHttpOverrides(
      logger: _logNetwork,
      maxBytes: config.maxBodyBytes,
    );
  }

  Future<void> _logNetwork(Map<String, dynamic> ev) async {
    AnalyticsCore.instance.enqueue("network", ev);
  }

  @override
  void dispose() {
    // TODO: implement dispose
  }
}

class _AnalyticsHttpOverrides extends HttpOverrides {
  final Future<void> Function(Map<String, dynamic>) logger;
  final int maxBytes;

  _AnalyticsHttpOverrides({required this.logger, required this.maxBytes});

  @override
  HttpClient createHttpClient(SecurityContext? context) {
    return _InstrumentedClient(super.createHttpClient(context), logger, maxBytes);
  }
}

class _InstrumentedClient implements HttpClient {
  final HttpClient _inner;
  final Future<void> Function(Map<String, dynamic>) logger;
  final int maxBytes;

  _InstrumentedClient(this._inner, this.logger, this.maxBytes);

  // ---- Intercept ALL outbound HTTP ----
  @override
  Future<HttpClientRequest> openUrl(String method, Uri url) async {
    final req = await _inner.openUrl(method, url);
    return _InstrumentedRequest(req, logger, method, url, maxBytes);
  }

  // ---- IMPORTANT: Forward helper methods using openUrl ----
  @override
  Future<HttpClientRequest> getUrl(Uri url) => openUrl("GET", url);

  @override
  Future<HttpClientRequest> postUrl(Uri url) => openUrl("POST", url);

  @override
  Future<HttpClientRequest> putUrl(Uri url) => openUrl("PUT", url);

  @override
  Future<HttpClientRequest> deleteUrl(Uri url) => openUrl("DELETE", url);

  @override
  Future<HttpClientRequest> headUrl(Uri url) => openUrl("HEAD", url);

  @override
  Future<HttpClientRequest> patchUrl(Uri url) => openUrl("PATCH", url);

  @override
  Future<HttpClientRequest> open(
      String method,
      String host,
      int port,
      String path,
      ) {
    final uri = Uri(
      scheme: port == 443 ? "https" : "http",
      host: host,
      port: port,
      path: path,
    );
    return openUrl(method, uri);
  }

  // ---- REQUIRED: close(force) ----
  @override
  void close({bool force = false}) => _inner.close(force: force);

  // ---- Forward all configuration props ----
  @override
  set connectionTimeout(Duration? t) => _inner.connectionTimeout = t;

  @override
  set idleTimeout(Duration t) => _inner.idleTimeout = t;

  @override
  set maxConnectionsPerHost(int? n) => _inner.maxConnectionsPerHost = n;

  @override
  bool get autoUncompress => _inner.autoUncompress;

  @override
  set autoUncompress(bool v) => _inner.autoUncompress = v;

  @override
  String? get userAgent => _inner.userAgent;

  @override
  set userAgent(String? ua) => _inner.userAgent = ua;

  @override
  int? get maxConnectionsPerHost => _inner.maxConnectionsPerHost;

  @override
  Duration? get connectionTimeout => _inner.connectionTimeout;

  @override
  Duration get idleTimeout => _inner.idleTimeout;

  // ---- Forward certificates if available (Flutter may include these) ----
  @override
  set badCertificateCallback(
      bool Function(X509Certificate cert, String host, int port)? handler) {
    try {
      // Not all engines expose this
      (_inner as dynamic).badCertificateCallback = handler;
    } catch (_) {}
  }

  @override
  bool Function(X509Certificate cert, String host, int port)?
  get badCertificateCallback {
    try {
      return (_inner as dynamic).badCertificateCallback;
    } catch (_) {
      return null;
    }
  }

  // ---- Forward everything else via noSuchMethod safely ----
  @override
  dynamic noSuchMethod(Invocation invocation) {
    try {
      return Function.apply(_inner.noSuchMethod, [invocation]);
    } catch (_) {
      return super.noSuchMethod(invocation);
    }
  }
}

class _InstrumentedRequest implements HttpClientRequest {
  final HttpClientRequest inner;
  final Future<void> Function(Map<String, dynamic>) logger;
  final String method;
  final Uri url;
  final int maxBytes;

  final List<int> reqBuffer = [];
  final stopwatch = Stopwatch()..start();

  _InstrumentedRequest(this.inner, this.logger, this.method, this.url, this.maxBytes);

  @override
  void add(List<int> data) {
    if (reqBuffer.length < maxBytes) {
      final remain = maxBytes - reqBuffer.length;
      reqBuffer.addAll(data.take(remain));
    }
    inner.add(data);
  }

  @override
  Future<void> addStream(Stream<List<int>> stream) async {
    await for (var chunk in stream) add(chunk);
  }

  @override
  Future<HttpClientResponse> close() async {
    final reqHeaders = _headersToMap(inner.headers);

    final res = await inner.close();

    final List<int> respBytes = [];
    await for (var chunk in res) {
      if (respBytes.length < maxBytes) {
        final remain = maxBytes - respBytes.length;
        respBytes.addAll(chunk.take(remain));
      }
    }

    final duration = stopwatch.elapsedMilliseconds;

    logger({
      "method": method,
      "url": url.toString(),
      "request_headers": reqHeaders,
      "request_body": _asString(reqBuffer),
      "response_headers": _headersToMap(res.headers),
      "response_body": _asString(respBytes),
      "status": res.statusCode,
      "duration_ms": duration,
    });

    return _ReplayResponse(res, respBytes);
  }

  Map<String, dynamic> _headersToMap(HttpHeaders h) {
    final map = <String, dynamic>{};
    h.forEach((name, values) => map[name] = values);
    return map;
  }

  String? _asString(List<int> data) {
    if (data.isEmpty) return null;
    try {
      return utf8.decode(data);
    } catch (_) {
      return "[binary ${data.length} bytes]";
    }
  }

  @override
  noSuchMethod(i) => super.noSuchMethod(i);
}

class _ReplayResponse extends Stream<List<int>> implements HttpClientResponse {
  final HttpClientResponse original;
  final List<int> bytes;

  _ReplayResponse(this.original, this.bytes);

  @override
  StreamSubscription<List<int>> listen(void Function(List<int>)? onData,
      {Function? onError, void Function()? onDone, bool? cancelOnError}) {
    return Stream<List<int>>.value(bytes).listen(onData, onError: onError, onDone: onDone);
  }

  @override
  noSuchMethod(i) => super.noSuchMethod(i);
}
