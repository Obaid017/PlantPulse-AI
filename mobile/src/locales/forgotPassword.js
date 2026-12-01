import authCopy from './auth';

export default {
  title: 'Forgot your password?',
  description: 'Enter your email and we will send you a link to set a new password.',
  email: authCopy.email,
  send: 'Send Reset Link',
  stepsTitle: 'What happens next',
  steps: [
    ['1', 'We send a link to your email.'],
    ['2', 'Open the link and choose a new password.'],
    ['3', "Can't find the email? Check your spam folder."],
  ],
  successTitle: 'Check your email',
  successDescription: 'If a reset email can be sent to this address, it will arrive shortly.',
  successHelp: 'Open the latest reset link on this phone. Check Spam or Junk if you do not see the email.',
  back: authCopy.back,
  backToSignIn: 'Back to Sign In',
  returnToApp: 'Return to app',
  requiredEmail: 'Enter your email address.',
  invalidEmail: 'Enter a valid email address.',
  rateLimit: 'Too many attempts. Please wait and try again later.',
  networkError: 'We could not connect. Check your internet connection and try again.',
  requestFailed: 'We could not send a reset link. Please try again.',
};
