// Push-to-talk rules for an in-room voice mesh.
// This file never sees audio samples. Callers must not record, upload, or store microphone data.

export function schoolVoiceOn(data) {
  if (!data) return true;
  return data.voiceOff !== true;
}

export function otherPlayerIds(players, selfId) {
  if (!players || !selfId) return [];
  const ids = [];
  for (const id of Object.keys(players)) {
    if (id && id !== selfId) ids.push(id);
  }
  return ids;
}

export function peerDiff(currentIds, wantedIds) {
  const want = new Set(wantedIds || []);
  const have = new Set(currentIds || []);
  return {
    add: (wantedIds || []).filter(id => id && !have.has(id)),
    remove: (currentIds || []).filter(id => !want.has(id))
  };
}

// The lexicographically smaller id is polite and rolls back if both sides offer at once.
export function isPolitePeer(localId, remoteId) {
  return String(localId) < String(remoteId);
}

const VOICE_TYPES = new Set(['v-offer', 'v-answer', 'v-ice', 'v-talk', 'v-hang']);

export function voiceSignalForMe(msg, selfId, players) {
  if (!msg || !selfId || !VOICE_TYPES.has(msg.t)) return false;
  if (!msg.from || msg.from === selfId) return false;
  if (msg.to && msg.to !== selfId) return false;
  if (!players || !players[msg.from]) return false;
  return true;
}

// Sound is sent only while the button is held, the school switch is on, and a live mic exists.
export function shouldSendAudio(holding, schoolOn, micLive) {
  return !!(holding && schoolOn && micLive);
}

export function voiceStatusText(s) {
  if (!s || !s.inRoom) return '按住先出聲。只有同房同學聽到，不會錄音。';
  if (s.checking) return '正在確認老師有沒有開放語音…';
  if (!s.schoolOn) return '老師已關閉語音。仍然可以比賽。';
  if (s.mic === 'denied') return '未能使用咪高峰，仍然可以比賽，也可以聽同學講嘢。';
  if (s.mic === 'insecure') return '請用 https 開啟遊戲先可以用咪高峰。仍然可以比賽。';
  if (s.mic === 'unavailable') return '這部裝置未能開啟咪高峰，仍然可以比賽。';
  if (s.holding && s.mic !== 'granted') return '準備緊咪高峰…請在彈出的視窗按允許。不會錄音。';
  if (s.holding) return '講緊…鬆開手指就收聲。不會錄音。';
  if (s.needUnlock) return '再按住「按住講嘢」，就可以講同聽到同學。';
  if (s.peers > 0 && s.connected === 0) return '連接緊同房語音…如果一直未連上，可能係學校網絡擋住。仍然可以比賽。';
  if (s.connected > 0) return '語音已連上 ' + s.connected + ' 位同學。按住先出聲，不會錄音。';
  if (!s.peers) return '等同學入房之後就可以按住講嘢。不會錄音。';
  return '按住先出聲。只有同房同學聽到，不會錄音。';
}

export function pttLabel(s) {
  if (!s || !s.schoolOn) return '老師已關閉語音';
  if (s.holding && s.mic !== 'granted') return '準備緊…';
  if (s.holding) return '講緊…';
  if (s.mic === 'denied') return '咪高峰未允許';
  if (s.mic === 'insecure') return '需要安全連線';
  return '按住講嘢';
}
