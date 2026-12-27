// Testes da conferência do som, com um registro do Android simulado. node --test scripts/som-no-aparelho.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { plays } from './som-no-aparelho.mjs';

// As Android writes it (PlaybackActivityMonitor): a MediaPlayer is registered with no attributes, which come after.
const player = (piid, uid, start, end, content = 'CONTENT_TYPE_SONIFICATION') => `
12-26 07:10:${start}:000 new player piid:${piid} uid/pid:${uid}/5403 package:com.myfamilypal.app.dev type:android.media.MediaPlayer attr:AudioAttributes: usage=USAGE_UNKNOWN content=CONTENT_TYPE_UNKNOWN flags=0x800 tags= bundle=null session:41
12-26 07:10:${start}:010 player piid:${piid} new AudioAttributes:AudioAttributes: usage=USAGE_MEDIA content=${content} flags=0x800 tags= bundle=null
12-26 07:10:${start}:100 player piid:${piid} event:started deviceIds:[2]
12-26 07:10:${end}:200 releasing player piid:${piid}, uid:${uid}`;

test('measures the whole sound and the one cut by the skip', () => {
  assert.deepEqual(plays(player(7, 10201, '10', '14') + player(8, 10201, '40', '41'), '10201'), [{ piid: '7', ms: 4100 }, { piid: '8', ms: 1100 }]);
});

test('ignores the players of other apps and the videos of this one', () => {
  assert.deepEqual(plays(player(7, 10300, '10', '14') + player(8, 10201, '20', '30', 'CONTENT_TYPE_MOVIE'), '10201'), []);
});

test('a player that never started or never ended does not count', () => {
  const log = player(7, 10201, '10', '14').split('\n');
  assert.deepEqual(plays(log.filter((l) => !l.includes('started')).join('\n'), '10201'), []);
  assert.deepEqual(plays(log.filter((l) => !l.includes('releasing')).join('\n'), '10201'), []);
});
