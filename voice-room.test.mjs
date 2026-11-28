import test from 'node:test';
import assert from 'node:assert/strict';
import {
  schoolVoiceOn, otherPlayerIds, peerDiff, isPolitePeer, voiceSignalForMe,
  shouldSendAudio, voiceStatusText, pttLabel
} from './voice-room.js';

test('voice stays on until a teacher sets voiceOff', () => {
  assert.equal(schoolVoiceOn(null), true);
  assert.equal(schoolVoiceOn(undefined), true);
  assert.equal(schoolVoiceOn({}), true);
  assert.equal(schoolVoiceOn({voiceOff: false}), true);
  assert.equal(schoolVoiceOn({resetMs: 5, voiceOff: true}), false);
});

test('only other people in this room are peers', () => {
  const players = {'1信-1': {name: 'a'}, '2望-3': {name: 'b'}, '': {name: 'x'}};
  assert.deepEqual(otherPlayerIds(players, '1信-1'), ['2望-3']);
  assert.deepEqual(otherPlayerIds(null, '1信-1'), []);
  assert.deepEqual(peerDiff(['2望-3', 'old'], ['2望-3']), {add: [], remove: ['old']});
  assert.deepEqual(peerDiff(['2望-3'], []), {add: [], remove: ['2望-3']});
});

test('offer glare picks one polite peer', () => {
  assert.equal(isPolitePeer('1信-1', '1信-2'), true);
  assert.equal(isPolitePeer('1信-2', '1信-1'), false);
});

test('voice signals stay inside the room and are not audio', () => {
  const players = {'1信-1': {}, '2望-3': {}};
  assert.equal(voiceSignalForMe({t: 'v-offer', from: '2望-3', to: '1信-1'}, '1信-1', players), true);
  assert.equal(voiceSignalForMe({t: 'v-talk', from: '2望-3', on: 1}, '1信-1', players), true);
  assert.equal(voiceSignalForMe({t: 'v-offer', from: '1信-1', to: '2望-3'}, '1信-1', players), false);
  assert.equal(voiceSignalForMe({t: 'v-offer', from: '2望-3', to: '9愛-9'}, '1信-1', players), false);
  assert.equal(voiceSignalForMe({t: 'v-offer', from: 'stranger', to: '1信-1'}, '1信-1', players), false);
  assert.equal(voiceSignalForMe({t: 'pos', from: '2望-3'}, '1信-1', players), false);
  assert.equal(voiceSignalForMe({t: 'v-ice', from: '2望-3', to: '1信-1', cand: {candidate: 'x'}}, '1信-1', players), true);
});

test('microphone audio is sent only while holding, and denial still allows play', () => {
  assert.equal(shouldSendAudio(true, true, true), true);
  assert.equal(shouldSendAudio(false, true, true), false);
  assert.equal(shouldSendAudio(true, false, true), false);
  assert.equal(shouldSendAudio(true, true, false), false);
  const denied = voiceStatusText({inRoom: true, schoolOn: true, mic: 'denied', peers: 1, connected: 1, holding: false});
  assert.match(denied, /未能使用咪高峰/);
  assert.match(denied, /仍然可以比賽/);
  assert.match(voiceStatusText({inRoom: true, schoolOn: false}), /老師已關閉語音/);
  assert.equal(pttLabel({schoolOn: false}), '老師已關閉語音');
  assert.equal(pttLabel({schoolOn: true, holding: true, mic: 'unknown'}), '準備緊…');
  assert.equal(pttLabel({schoolOn: true, holding: true, mic: 'granted'}), '講緊…');
  assert.match(voiceStatusText({inRoom: true, schoolOn: true, holding: true, mic: 'granted', peers: 1, connected: 1}), /不會錄音/);
  assert.match(voiceStatusText({inRoom: true, schoolOn: true, holding: true, mic: 'unknown'}), /不會錄音/);
});
