import {
  and_then as andThen,
  map_or_else as mapOrElse,
  otherwise,
  split as splitText,
  to_owned as toOwned,
} from "../../kit/helpers";

/** The language's name for a code (`fr`, `pt-BR`, `EN-US`), or the code itself. */
export function name(nextCode: string) {
  const lower = nextCode.toLowerCase();
  const known = (code2: string) =>
    (() => {
      if (code2 === "af") return "Afrikaans";
      if (code2 === "sq") return "Albanian";
      if (code2 === "am") return "Amharic";
      if (code2 === "ar") return "Arabic";
      if (code2 === "hy") return "Armenian";
      if (code2 === "as") return "Assamese";
      if (code2 === "ay") return "Aymara";
      if (code2 === "az") return "Azerbaijani";
      if (code2 === "bm") return "Bambara";
      if (code2 === "eu") return "Basque";
      if (code2 === "be") return "Belarusian";
      if (code2 === "bn") return "Bengali";
      if (code2 === "bho") return "Bhojpuri";
      if (code2 === "bs") return "Bosnian";
      if (code2 === "bg") return "Bulgarian";
      if (code2 === "ca") return "Catalan";
      if (code2 === "ceb") return "Cebuano";
      if (code2 === "ny") return "Chichewa";
      if (code2 === "zh-cn") return "Chinese (Simplified)";
      if (code2 === "zh-tw") return "Chinese (Traditional)";
      if (code2 === "co") return "Corsican";
      if (code2 === "hr") return "Croatian";
      if (code2 === "cs") return "Czech";
      if (code2 === "da") return "Danish";
      if (code2 === "dv") return "Dhivehi";
      if (code2 === "doi") return "Dogri";
      if (code2 === "nl") return "Dutch";
      if (code2 === "en") return "English";
      if (code2 === "eo") return "Esperanto";
      if (code2 === "et") return "Estonian";
      if (code2 === "ee") return "Ewe";
      if (code2 === "tl") return "Filipino";
      if (code2 === "fi") return "Finnish";
      if (code2 === "fr") return "French";
      if (code2 === "fy") return "Frisian";
      if (code2 === "gl") return "Galician";
      if (code2 === "ka") return "Georgian";
      if (code2 === "de") return "German";
      if (code2 === "el") return "Greek";
      if (code2 === "gn") return "Guarani";
      if (code2 === "gu") return "Gujarati";
      if (code2 === "ht") return "Haitian Creole";
      if (code2 === "ha") return "Hausa";
      if (code2 === "haw") return "Hawaiian";
      if (code2 === "iw") return "Hebrew";
      if (code2 === "hi") return "Hindi";
      if (code2 === "hmn") return "Hmong";
      if (code2 === "hu") return "Hungarian";
      if (code2 === "is") return "Icelandic";
      if (code2 === "ig") return "Igbo";
      if (code2 === "ilo") return "Ilocano";
      if (code2 === "id") return "Indonesian";
      if (code2 === "ga") return "Irish";
      if (code2 === "it") return "Italian";
      if (code2 === "ja") return "Japanese";
      if (code2 === "jw") return "Javanese";
      if (code2 === "kn") return "Kannada";
      if (code2 === "kk") return "Kazakh";
      if (code2 === "km") return "Khmer";
      if (code2 === "rw") return "Kinyarwanda";
      if (code2 === "gom") return "Konkani";
      if (code2 === "ko") return "Korean";
      if (code2 === "kri") return "Krio";
      if (code2 === "ku") return "Kurdish (Kurmanji)";
      if (code2 === "ckb") return "Kurdish (Sorani)";
      if (code2 === "ky") return "Kyrgyz";
      if (code2 === "lo") return "Lao";
      if (code2 === "la") return "Latin";
      if (code2 === "lv") return "Latvian";
      if (code2 === "ln") return "Lingala";
      if (code2 === "lt") return "Lithuanian";
      if (code2 === "lg") return "Luganda";
      if (code2 === "lb") return "Luxembourgish";
      if (code2 === "mk") return "Macedonian";
      if (code2 === "mai") return "Maithili";
      if (code2 === "mg") return "Malagasy";
      if (code2 === "ms") return "Malay";
      if (code2 === "ml") return "Malayalam";
      if (code2 === "mt") return "Maltese";
      if (code2 === "mi") return "Maori";
      if (code2 === "mr") return "Marathi";
      if (code2 === "mni-mtei") return "Meiteilon (Manipuri)";
      if (code2 === "lus") return "Mizo";
      if (code2 === "mn") return "Mongolian";
      if (code2 === "my") return "Myanmar (Burmese)";
      if (code2 === "ne") return "Nepali";
      if (code2 === "no") return "Norwegian";
      if (code2 === "or") return "Odia (Oriya)";
      if (code2 === "om") return "Oromo";
      if (code2 === "ps") return "Pashto";
      if (code2 === "fa") return "Persian";
      if (code2 === "pl") return "Polish";
      if (code2 === "pt") return "Portuguese";
      if (code2 === "pa") return "Punjabi";
      if (code2 === "qu") return "Quechua";
      if (code2 === "ro") return "Romanian";
      if (code2 === "ru") return "Russian";
      if (code2 === "sm") return "Samoan";
      if (code2 === "sa") return "Sanskrit";
      if (code2 === "gd") return "Scots Gaelic";
      if (code2 === "nso") return "Sepedi";
      if (code2 === "sr") return "Serbian";
      if (code2 === "st") return "Sesotho";
      if (code2 === "sn") return "Shona";
      if (code2 === "sd") return "Sindhi";
      if (code2 === "si") return "Sinhala";
      if (code2 === "sk") return "Slovak";
      if (code2 === "sl") return "Slovenian";
      if (code2 === "so") return "Somali";
      if (code2 === "es") return "Spanish";
      if (code2 === "su") return "Sundanese";
      if (code2 === "sw") return "Swahili";
      if (code2 === "sv") return "Swedish";
      if (code2 === "tg") return "Tajik";
      if (code2 === "ta") return "Tamil";
      if (code2 === "tt") return "Tatar";
      if (code2 === "te") return "Telugu";
      if (code2 === "th") return "Thai";
      if (code2 === "ti") return "Tigrinya";
      if (code2 === "ts") return "Tsonga";
      if (code2 === "tr") return "Turkish";
      if (code2 === "tk") return "Turkmen";
      if (code2 === "ak") return "Twi";
      if (code2 === "uk") return "Ukrainian";
      if (code2 === "ur") return "Urdu";
      if (code2 === "ug") return "Uyghur";
      if (code2 === "uz") return "Uzbek";
      if (code2 === "vi") return "Vietnamese";
      if (code2 === "cy") return "Welsh";
      if (code2 === "xh") return "Xhosa";
      if (code2 === "yi") return "Yiddish";
      if (code2 === "yo") return "Yoruba";
      if (code2 === "zu") return "Zulu";
    })();
  return mapOrElse(
    otherwise(known(lower), () => andThen(splitText(lower, "-").next(), known)),
    () => nextCode,
    toOwned,
  );
}

/** A code as the language list writes it (`zh-cn` -> `zh-CN`), so a typed one from before the list matches its entry. */
export function code(nextCode: string) {
  const trimmed = nextCode.trim();
  const textValue = trimmed.toLowerCase();
  if (textValue === "zh-cn") return "zh-CN";
  if (textValue === "zh-tw") return "zh-TW";
  if (textValue === "") return "";
  return trimmed;
}
export const LANGUAGES = [
  ["af", "Afrikaans"],
  ["sq", "Albanian"],
  ["am", "Amharic"],
  ["ar", "Arabic"],
  ["hy", "Armenian"],
  ["as", "Assamese"],
  ["ay", "Aymara"],
  ["az", "Azerbaijani"],
  ["bm", "Bambara"],
  ["eu", "Basque"],
  ["be", "Belarusian"],
  ["bn", "Bengali"],
  ["bho", "Bhojpuri"],
  ["bs", "Bosnian"],
  ["bg", "Bulgarian"],
  ["ca", "Catalan"],
  ["ceb", "Cebuano"],
  ["ny", "Chichewa"],
  ["zh-CN", "Chinese (Simplified)"],
  ["zh-TW", "Chinese (Traditional)"],
  ["co", "Corsican"],
  ["hr", "Croatian"],
  ["cs", "Czech"],
  ["da", "Danish"],
  ["dv", "Dhivehi"],
  ["doi", "Dogri"],
  ["nl", "Dutch"],
  ["en", "English"],
  ["eo", "Esperanto"],
  ["et", "Estonian"],
  ["ee", "Ewe"],
  ["tl", "Filipino"],
  ["fi", "Finnish"],
  ["fr", "French"],
  ["fy", "Frisian"],
  ["gl", "Galician"],
  ["ka", "Georgian"],
  ["de", "German"],
  ["el", "Greek"],
  ["gn", "Guarani"],
  ["gu", "Gujarati"],
  ["ht", "Haitian Creole"],
  ["ha", "Hausa"],
  ["haw", "Hawaiian"],
  ["iw", "Hebrew"],
  ["hi", "Hindi"],
  ["hmn", "Hmong"],
  ["hu", "Hungarian"],
  ["is", "Icelandic"],
  ["ig", "Igbo"],
  ["ilo", "Ilocano"],
  ["id", "Indonesian"],
  ["ga", "Irish"],
  ["it", "Italian"],
  ["ja", "Japanese"],
  ["jw", "Javanese"],
  ["kn", "Kannada"],
  ["kk", "Kazakh"],
  ["km", "Khmer"],
  ["rw", "Kinyarwanda"],
  ["gom", "Konkani"],
  ["ko", "Korean"],
  ["kri", "Krio"],
  ["ku", "Kurdish (Kurmanji)"],
  ["ckb", "Kurdish (Sorani)"],
  ["ky", "Kyrgyz"],
  ["lo", "Lao"],
  ["la", "Latin"],
  ["lv", "Latvian"],
  ["ln", "Lingala"],
  ["lt", "Lithuanian"],
  ["lg", "Luganda"],
  ["lb", "Luxembourgish"],
  ["mk", "Macedonian"],
  ["mai", "Maithili"],
  ["mg", "Malagasy"],
  ["ms", "Malay"],
  ["ml", "Malayalam"],
  ["mt", "Maltese"],
  ["mi", "Maori"],
  ["mr", "Marathi"],
  ["mni-Mtei", "Meiteilon (Manipuri)"],
  ["lus", "Mizo"],
  ["mn", "Mongolian"],
  ["my", "Myanmar (Burmese)"],
  ["ne", "Nepali"],
  ["no", "Norwegian"],
  ["or", "Odia (Oriya)"],
  ["om", "Oromo"],
  ["ps", "Pashto"],
  ["fa", "Persian"],
  ["pl", "Polish"],
  ["pt", "Portuguese"],
  ["pa", "Punjabi"],
  ["qu", "Quechua"],
  ["ro", "Romanian"],
  ["ru", "Russian"],
  ["sm", "Samoan"],
  ["sa", "Sanskrit"],
  ["gd", "Scots Gaelic"],
  ["nso", "Sepedi"],
  ["sr", "Serbian"],
  ["st", "Sesotho"],
  ["sn", "Shona"],
  ["sd", "Sindhi"],
  ["si", "Sinhala"],
  ["sk", "Slovak"],
  ["sl", "Slovenian"],
  ["so", "Somali"],
  ["es", "Spanish"],
  ["su", "Sundanese"],
  ["sw", "Swahili"],
  ["sv", "Swedish"],
  ["tg", "Tajik"],
  ["ta", "Tamil"],
  ["tt", "Tatar"],
  ["te", "Telugu"],
  ["th", "Thai"],
  ["ti", "Tigrinya"],
  ["ts", "Tsonga"],
  ["tr", "Turkish"],
  ["tk", "Turkmen"],
  ["ak", "Twi"],
  ["uk", "Ukrainian"],
  ["ur", "Urdu"],
  ["ug", "Uyghur"],
  ["uz", "Uzbek"],
  ["vi", "Vietnamese"],
  ["cy", "Welsh"],
  ["xh", "Xhosa"],
  ["yi", "Yiddish"],
  ["yo", "Yoruba"],
  ["zu", "Zulu"],
];
