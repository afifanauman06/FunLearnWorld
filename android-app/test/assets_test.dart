import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

// Checks that the offline game bundle is complete, so a release never ships
// a WebView that tries to load three.js or fonts from the internet.
void main() {
  const root = 'assets/game';
  test('game files are bundled', () {
    for (final f in [
      'index.html', 'js/three.min.js', 'js/voice.js', 'js/animals-real.js', 'js/core.js', 'js/icons.js', 'js/bunny.js',
      'js/games-a.js', 'js/games-b.js', 'js/house.js', 'js/app.js',
      'fonts/baloo-2-latin-800-normal.woff2',
    ]) {
      expect(File('$root/$f').existsSync(), isTrue, reason: '$f is missing');
    }
  });

  test('index.html loads nothing from the network', () {
    final html = File('$root/index.html').readAsStringSync();
    expect(RegExp(r'''(src|href)=["']https?:''').hasMatch(html), isFalse);
  });

  test('the Android shell keeps the advertising ID removed', () {
    final manifest = File('android/app/src/main/AndroidManifest.xml').readAsStringSync();
    expect(manifest.contains('com.google.android.gms.permission.AD_ID'), isTrue);
    expect(manifest.contains('tools:node="remove"'), isTrue);
    expect(manifest.contains('android.permission.INTERNET'), isFalse);
  });
}
