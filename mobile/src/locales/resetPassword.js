import authCopy from './auth';

export default {
  en: {
    title: 'Choose a new password',
    requirements: 'Use at least 8 characters with a letter and a number.',
    passwordLabel: 'New password',
    passwordPlaceholder: 'Enter new password',
    confirmLabel: 'Confirm new password',
    confirmPlaceholder: 'Re-enter password',
    mismatch: 'The passwords do not match. Enter the same password twice.',
    save: 'Save new password',
    cancel: 'Cancel',
    successTitle: 'Password updated',
    successHelp: 'You can now sign in with your new password.',
    returnToApp: 'Return to app',
    backToSignIn: 'Back to sign in',
    back: authCopy.back,
    visibility: authCopy,
  },
  ur: {
    title: 'نیا پاس ورڈ منتخب کریں',
    requirements: 'پاس ورڈ کم از کم 8 کریکٹرز کا ہو۔ اس میں ایک انگریزی حرف اور ایک ہندسہ شامل کریں۔',
    passwordLabel: 'نیا پاس ورڈ',
    passwordPlaceholder: 'نیا پاس ورڈ درج کریں',
    confirmLabel: 'نئے پاس ورڈ کی تصدیق',
    confirmPlaceholder: 'پاس ورڈ دوبارہ درج کریں',
    mismatch: 'پاس ورڈ ایک جیسے نہیں ہیں۔ دونوں خانوں میں ایک ہی پاس ورڈ درج کریں۔',
    save: 'نیا پاس ورڈ محفوظ کریں',
    cancel: 'منسوخ کریں',
    successTitle: 'پاس ورڈ تبدیل ہو گیا',
    successHelp: 'اب آپ اپنے نئے پاس ورڈ سے سائن اِن کر سکتے ہیں۔',
    returnToApp: 'ایپ پر واپس جائیں',
    backToSignIn: 'سائن اِن پر واپس جائیں',
    back: 'واپس',
    saveFailed: 'پاس ورڈ محفوظ نہیں ہو سکا۔ دوبارہ کوشش کریں۔',
    visibility: {
      password: 'پاس ورڈ',
      show: 'دکھائیں',
      showPassword: 'پاس ورڈ دکھائیں',
      hide: 'چھپائیں',
      hidePassword: 'پاس ورڈ چھپائیں',
    },
  },
};

// The recovery service returns safe, normalized messages. Translate them in the form.
export const urduSaveErrors = {
  'Too many attempts. Please wait and try again later.': 'بہت زیادہ کوششیں ہو چکی ہیں۔ کچھ دیر بعد دوبارہ کوشش کریں۔',
  'We could not connect. Check your internet connection and try again.': 'رابطہ نہیں ہو سکا۔ اپنا انٹرنیٹ چیک کریں اور دوبارہ کوشش کریں۔',
  'Your reset session has expired. Request a new link.': 'پاس ورڈ تبدیل کرنے کا وقت ختم ہو گیا ہے۔ نیا لنک منگوائیں۔',
  'Choose a password different from your old one.': 'پرانے پاس ورڈ سے مختلف پاس ورڈ منتخب کریں۔',
  'Choose a stronger password. Try using more characters and adding a symbol.': 'زیادہ مضبوط پاس ورڈ منتخب کریں۔ مزید حروف اور کوئی علامت شامل کریں۔',
};
