export type DocId = 'terms' | 'privacy' | 'safety' | 'help';

export type Doc = {
  title: string;
  draft: boolean;
  sections: { heading: string; body: string }[];
};

export const supportEmail = process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? 'support@fishinsea.example';

export const docs: Record<DocId, Doc> = {
  terms: {
    title: 'Terms of Use',
    draft: true,
    sections: [
      {
        heading: 'Who can use Fish in Sea',
        body: 'You must be 18 or older. One person, one account. Use your real name, your own photos, and honest details.',
      },
      {
        heading: 'How to behave',
        body: 'Be kind. No harassment, hate, threats, spam, scams, nudity in public areas of your profile, or pretending to be someone else. We may remove content or accounts that break these rules.',
      },
      {
        heading: 'Meeting in person',
        body: 'Fish in Sea cannot check every person. You are responsible for your own safety when you meet someone. Read the safety tips before a first date.',
      },
      {
        heading: 'Your content',
        body: 'You keep ownership of your photos and words. You allow Fish in Sea to show them to other people in the app while your account is active.',
      },
      {
        heading: 'Ending your account',
        body: 'You can pause or delete your account any time in Account. We can suspend an account that breaks these terms.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    draft: true,
    sections: [
      {
        heading: 'What this prototype stores',
        body: 'This practice app keeps your profile, crushes, and messages on this phone only. Nothing is sent to a server. Your sign-in session is kept in the iPhone Keychain.',
      },
      {
        heading: 'What a live app would collect',
        body: 'Your profile and photos, who you like, your messages, and your approximate location while you use Spark. Contacts are only read after you allow it, and are matched on your phone before anything is shared.',
      },
      {
        heading: 'Location',
        body: 'Distances shown to other people are rounded. Turn off Share my location in Account to stop using it.',
      },
      {
        heading: 'Your choices',
        body: 'Pause your account, hide yourself from contacts, disconnect Meta, X, or Contacts, and delete your account in Account.',
      },
      {
        heading: 'Contact',
        body: `Questions about privacy: ${supportEmail}.`,
      },
    ],
  },
  safety: {
    title: 'Safety tips',
    draft: false,
    sections: [
      {
        heading: 'Before you meet',
        body: 'Chat first and look for a real person. Be careful if someone refuses to video chat, asks for money, or pushes you to leave the app.',
      },
      {
        heading: 'The first date',
        body: 'Meet in a busy public place. Arrange your own way there and home. Tell a friend who you are meeting, where, and when.',
      },
      {
        heading: 'Protect your details',
        body: 'Do not share your home address, workplace, financial details, or passwords. Keep your last name private until you trust them.',
      },
      {
        heading: 'Trust your gut',
        body: 'You can leave any time. Block anyone who makes you uncomfortable, and report them so others are protected.',
      },
      {
        heading: 'In an emergency',
        body: 'Call your local emergency number (911 in the United States). Reporting in Fish in Sea does not alert the police.',
      },
    ],
  },
  help: {
    title: 'Help',
    draft: false,
    sections: [
      {
        heading: 'What is a crush?',
        body: 'A crush is someone you like. It stays private. If they mark you too, you match and a date can be planned in Date.',
      },
      {
        heading: 'How does Street Crush work?',
        body: 'Log someone you saw nearby with their gender, what they wore, and a pin on the map. If they log you too, you both see it.',
      },
      {
        heading: 'Why do I see no one in Spark?',
        body: 'Pick who you want to meet in My Profile, raise the distance, and check that your account is not paused and location is on in Account.',
      },
      {
        heading: 'How do I unmatch, block, or report?',
        body: 'Open their profile or chat and tap the three dots. Blocked people are listed in Account, where you can unblock them.',
      },
      {
        heading: 'Why does sign-in say practice?',
        body: 'Google, Meta, X, and Apple need keys that the app owner adds. Until then a practice sign-in is used.',
      },
      {
        heading: 'Delete my account',
        body: 'Go to My Profile, then Account, then Delete account. This removes your profile from this phone.',
      },
    ],
  },
};
