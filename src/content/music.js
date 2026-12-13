// Self-hosted audio: the three MP3s (320 kbps rips of the official videos)
// live in /public/music and are played by a plain <audio> element. `youtubeId`
// is only used for cover art — the stage shows the video thumbnail from
// i.ytimg.com, never a player. Durations come from the audio element once the
// file loads.
const tracks = [
  {
    id: 'pulung',
    title: 'Pulung',
    artist: 'Denny Caknan',
    audio: '/music/pulung.mp3',
    youtubeId: 'VgSWAOb7JTQ',
    cover: ['#d9485f', '#6d1b3b'],
  },
  {
    id: 'ego-wong-tuo',
    title: 'Ego Wong Tuo',
    artist: 'NDX A.K.A',
    audio: '/music/ego-wong-tuo.mp3',
    youtubeId: 'iQxumAd045A',
    cover: ['#3b6fd4', '#1b2a5e'],
  },
  {
    id: 'negoro-angin',
    title: 'Negoro Angin',
    artist: 'Denny Caknan',
    audio: '/music/negoro-angin.mp3',
    youtubeId: 'WZYUSaHlGlk',
    cover: ['#2f9e6e', '#123d36'],
  },
];

// Thumbnail of the official video, used as the cover art on the stage.
export const thumbOf = (track) => `https://i.ytimg.com/vi/${track.youtubeId}/hqdefault.jpg`;

export default tracks;
