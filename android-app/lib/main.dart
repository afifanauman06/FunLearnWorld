// Tiny Fun World - Android shell (HunarWinds).
// The whole game lives in assets/game (three.js, offline). This shell:
//  * shows it full screen in a WebView loaded from the app's own assets (no network),
//  * speaks Pip's lines with the phone's text-to-speech (WebView has no speechSynthesis),
//  * routes the Android back button into the game (it never exits by accident),
//  * pauses sound when the app goes to the background.
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_tts/flutter_tts.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:webview_flutter_android/webview_flutter_android.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky);
  runApp(const TinyFunWorldApp());
}

class TinyFunWorldApp extends StatelessWidget {
  const TinyFunWorldApp({super.key});

  @override
  Widget build(BuildContext context) {
    return const MaterialApp(
      title: 'Tiny Fun World',
      debugShowCheckedModeBanner: false,
      home: GameScreen(),
    );
  }
}

class GameScreen extends StatefulWidget {
  const GameScreen({super.key});

  @override
  State<GameScreen> createState() => _GameScreenState();
}

class _GameScreenState extends State<GameScreen> with WidgetsBindingObserver {
  late final WebViewController _web;
  final FlutterTts _tts = FlutterTts();
  bool _ready = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _initTts();
    final controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(const Color(0xFF6FD0FF))
      ..addJavaScriptChannel('TFWNative', onMessageReceived: _onNative)
      ..setNavigationDelegate(NavigationDelegate(
        onPageFinished: (_) {
          if (mounted) setState(() => _ready = true);
        },
        // Child safety: the game never leaves its own files.
        onNavigationRequest: (req) => req.url.startsWith('file:')
            ? NavigationDecision.navigate
            : NavigationDecision.prevent,
      ));
    final platform = controller.platform;
    if (platform is AndroidWebViewController) {
      // Music and sound effects start on the first tap without a second gesture.
      platform.setMediaPlaybackRequiresUserGesture(false);
    }
    controller.loadFlutterAsset('assets/game/index.html');
    _web = controller;
  }

  Future<void> _initTts() async {
    await _tts.setLanguage('en-US');
    await _tts.setPitch(1.4); // cheerful, child-friendly
    await _tts.setSpeechRate(0.4); // slow and clear for little ears
    await _tts.awaitSpeakCompletion(false);
  }

  void _onNative(JavaScriptMessage message) {
    try {
      final data = jsonDecode(message.message);
      final say = data is Map ? data['say'] : null;
      if (say is String && say.isNotEmpty) {
        _tts.stop();
        _tts.speak(say);
      }
    } catch (_) {
      // Ignore anything that is not a speech request.
    }
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.paused || state == AppLifecycleState.inactive) {
      _web.runJavaScript('window.TFW && TFW.pause && TFW.pause()');
      _tts.stop();
    } else if (state == AppLifecycleState.resumed) {
      _web.runJavaScript('window.TFW && TFW.resume && TFW.resume()');
      SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky);
    }
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _tts.stop();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false, // a toddler pressing back should not quit the game
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _web.runJavaScript('window.TFW && TFW.back && TFW.back()');
      },
      child: Scaffold(
        backgroundColor: const Color(0xFF6FD0FF),
        body: Stack(children: [
          WebViewWidget(controller: _web),
          if (!_ready)
            const Center(child: CircularProgressIndicator(color: Colors.white)),
        ]),
      ),
    );
  }
}
