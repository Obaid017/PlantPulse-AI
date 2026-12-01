export default {
  title: 'Checking your leaf',
  description: 'This takes a few seconds. Please keep the app open.',
  photo: 'Selected leaf photo',
  photoReady: 'Photo is ready',
  analysing: 'Analysing the photo',
  lookForDisease: 'Look for disease',
  measure: 'Measure how much is affected',
  cancel: 'Cancel',
  retry: 'Try again',
  errorTitle: 'Could not check your leaf',
  errors: {
    network: 'Cannot connect to plant checking. Check your Wi-Fi, then try again.',
    timeout: 'The check took too long. Please try again.',
    unavailable: 'Plant checking is temporarily unavailable. Please try again.',
    connection: 'Plant checking is not connected. Check the app settings, then try again.',
    tooLarge: 'This photo is too large. Go back and choose a smaller photo.',
    format: 'Choose a JPG, PNG, or WebP photo.',
    photo: 'We could not open this photo. Go back and choose another one.',
    generic: 'Please try again. You can also go back and choose another photo.',
  },
};

// The existing prediction service reports failures as messages.
export const predictionErrorKeys = new Map([
  ['Cannot connect to plant checking. Check your Wi-Fi.', 'network'],
  ['The check took too long. Please try again.', 'timeout'],
  ['Plant checking is temporarily unavailable.', 'unavailable'],
  ['Plant checking is not connected. Please check the app settings.', 'connection'],
  ['This photo is too large. Please choose a smaller one.', 'tooLarge'],
  ['This photo format is not supported. Please use JPG or PNG.', 'format'],
  ['Please select a JPG, PNG or WebP photo.', 'format'],
  ['Please choose a leaf photo first.', 'photo'],
  ['Could not prepare the leaf photo. Please try again.', 'photo'],
]);
