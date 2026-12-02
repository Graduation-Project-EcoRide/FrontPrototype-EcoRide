import { useLocale } from "../i18n/LocaleContext";
import { useNavigation } from "../state/NavigationContext";

/**
 * Switches the app language and clears the notice (its text is in the old language). Used by the
 * Settings language row and by the language button on the auth screens.
 */
export function useToggleLanguage() {
  const { toggleLanguage } = useLocale();
  const { clearNotice } = useNavigation();
  return () => {
    toggleLanguage();
    clearNotice();
  };
}
