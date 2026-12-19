import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FC,
  type PropsWithChildren,
} from 'react';

import { localeFor, SOURCE_LOCALE, type Catalog, type Locale } from '@/domain/i18n/locales';
import { useDeviceLanguages } from '@/platform/deviceLanguages';
import { reportProblem } from '@/platform/reportProblem';
import { fileLanguageStore, type LanguageChoice, type LanguageStore } from '@/storage/languageFile';

export type LanguageState = {
  /** The language the app is shown in now. */
  readonly locale: Locale;
  /** What was picked: a language, or whatever the phone is set to. */
  readonly choice: LanguageChoice;
  /** The language the phone's own setting gives, to name beside "the phone's language". */
  readonly phoneLocale: Locale;
  /** Whether the language picked has been read, before which nothing is drawn. */
  readonly isRead: boolean;
  readonly choose: (choice: LanguageChoice) => void;
};

/**
 * English, until a provider says otherwise: a screen drawn on its own, as in a test, reads as the
 * app was first written.
 */
const ENGLISH: LanguageState = {
  locale: SOURCE_LOCALE,
  choice: SOURCE_LOCALE,
  phoneLocale: SOURCE_LOCALE,
  isRead: true,
  choose: () => undefined,
};

const LanguageContext = createContext<LanguageState>(ENGLISH);

type LanguageProviderProps = PropsWithChildren<{
  /** Where the language picked is kept; the app's documents unless a test gives another. */
  readonly store?: LanguageStore;
}>;

/**
 * The language the app speaks: the phone's own, until another is picked. A choice made while the
 * saved one is read wins over it, and is saved.
 */
export const LanguageProvider: FC<LanguageProviderProps> = ({
  store = fileLanguageStore,
  children,
}) => {
  const deviceLanguages = useDeviceLanguages();
  const [choice, setChoice] = useState<LanguageChoice>('phone');
  const [isRead, setIsRead] = useState(false);
  const isChosen = useRef(false);

  useEffect(() => {
    let isCurrent = true;
    store
      .load()
      .then((saved) => {
        if (isCurrent && !isChosen.current) setChoice(saved);
      })
      .catch((error: unknown) => {
        reportProblem('The language picked could not be read.', error);
      })
      .finally(() => {
        if (isCurrent) setIsRead(true);
      });
    return () => {
      isCurrent = false;
    };
  }, [store]);

  const choose = useCallback(
    (next: LanguageChoice) => {
      isChosen.current = true;
      setChoice(next);
      store.save(next).catch((error: unknown) => {
        reportProblem('The language picked could not be saved.', error);
      });
    },
    [store],
  );

  const phoneLocale = useMemo(() => localeFor(deviceLanguages), [deviceLanguages]);
  const value = useMemo(
    () => ({
      locale: choice === 'phone' ? phoneLocale : choice,
      choice,
      phoneLocale,
      isRead,
      choose,
    }),
    [choice, phoneLocale, isRead, choose],
  );
  return <LanguageContext value={value}>{children}</LanguageContext>;
};

export const useLanguage = (): LanguageState => use(LanguageContext);

/** The words of a catalog in the language the app is shown in. */
export const useMessages = <Messages,>(catalog: Catalog<Messages>): Messages =>
  catalog[useLanguage().locale];
