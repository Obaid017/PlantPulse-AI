import homeCopy from './home';

export default {
  en: {
    title: homeCopy.en.learn,
    description: 'Short guides for a healthy groundnut crop',
    videoTitle: homeCopy.en.videoTitle,
    videoPlaceholder: homeCopy.en.videoDescription,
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
  },
  ur: {
    title: 'سیکھیں',
    description: 'مونگ پھلی کی صحت مند فصل کے لیے مختصر رہنما ہدایات',
    videoTitle: 'پتے کی صاف تصویر کیسے لیں',
    videoPlaceholder: 'ویڈیو · نمونہ، ابھی دستیاب نہیں',
    photoTips: 'صاف تصویر کے لیے مشورے',
    photoTipsHint: 'ویڈیو دستیاب ہونے تک تحریری مشورے دیکھیں۔',
    tips: [
      'دن کی روشنی میں تصویر لیں۔',
      'پتا واضح اور فوکس میں رکھیں۔',
      'پورا پتا اور اس کے دھبے تصویر میں دکھائیں۔',
    ],
    guides: 'بیماریوں کی رہنما ہدایات',
    guideCount: (count) => `${count} رہنما ہدایات`,
    leafSpot: 'لیف اسپاٹ',
    rust: 'رسٹ',
    lateBlight: 'لیٹ بلائٹ',
    comingSoon: 'رہنما ہدایات جلد دستیاب ہوں گی',
  },
};
