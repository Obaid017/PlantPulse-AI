import homeCopy from './home';

export default {
  title: homeCopy.learn,
  description: 'Short guides for a healthy groundnut crop',
  videoTitle: homeCopy.videoTitle,
  videoPlaceholder: homeCopy.videoDescription,
  photoTips: 'Tips for a clear photo',
  photoTipsHint: 'Shows written tips while the video is pending.',
  tips: [
    'Take the photo in daylight.',
    'Keep the leaf clear and in focus.',
    'Show the whole leaf and its spots.',
  ],
  guides: 'Disease guides',
  guideCount: (count) => `${count} guides`,
  leafSpot: 'Leaf Spot',
  rust: 'Rust',
  lateBlight: 'Late Blight',
  comingSoon: 'Guide coming soon',
};
