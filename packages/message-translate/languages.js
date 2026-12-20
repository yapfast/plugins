import * as h from "../../kit/helpers";
export function name(code1) {
  let lower = code1.toLowerCase();
  let known = (code2) =>
    (() => {
      const value3 = code2;
      if (value3 === "af") {
        return "Afrikaans";
      } else if (value3 === "sq") {
        return "Albanian";
      } else if (value3 === "am") {
        return "Amharic";
      } else if (value3 === "ar") {
        return "Arabic";
      } else if (value3 === "hy") {
        return "Armenian";
      } else if (value3 === "as") {
        return "Assamese";
      } else if (value3 === "ay") {
        return "Aymara";
      } else if (value3 === "az") {
        return "Azerbaijani";
      } else if (value3 === "bm") {
        return "Bambara";
      } else if (value3 === "eu") {
        return "Basque";
      } else if (value3 === "be") {
        return "Belarusian";
      } else if (value3 === "bn") {
        return "Bengali";
      } else if (value3 === "bho") {
        return "Bhojpuri";
      } else if (value3 === "bs") {
        return "Bosnian";
      } else if (value3 === "bg") {
        return "Bulgarian";
      } else if (value3 === "ca") {
        return "Catalan";
      } else if (value3 === "ceb") {
        return "Cebuano";
      } else if (value3 === "ny") {
        return "Chichewa";
      } else if (value3 === "zh-cn") {
        return "Chinese (Simplified)";
      } else if (value3 === "zh-tw") {
        return "Chinese (Traditional)";
      } else if (value3 === "co") {
        return "Corsican";
      } else if (value3 === "hr") {
        return "Croatian";
      } else if (value3 === "cs") {
        return "Czech";
      } else if (value3 === "da") {
        return "Danish";
      } else if (value3 === "dv") {
        return "Dhivehi";
      } else if (value3 === "doi") {
        return "Dogri";
      } else if (value3 === "nl") {
        return "Dutch";
      } else if (value3 === "en") {
        return "English";
      } else if (value3 === "eo") {
        return "Esperanto";
      } else if (value3 === "et") {
        return "Estonian";
      } else if (value3 === "ee") {
        return "Ewe";
      } else if (value3 === "tl") {
        return "Filipino";
      } else if (value3 === "fi") {
        return "Finnish";
      } else if (value3 === "fr") {
        return "French";
      } else if (value3 === "fy") {
        return "Frisian";
      } else if (value3 === "gl") {
        return "Galician";
      } else if (value3 === "ka") {
        return "Georgian";
      } else if (value3 === "de") {
        return "German";
      } else if (value3 === "el") {
        return "Greek";
      } else if (value3 === "gn") {
        return "Guarani";
      } else if (value3 === "gu") {
        return "Gujarati";
      } else if (value3 === "ht") {
        return "Haitian Creole";
      } else if (value3 === "ha") {
        return "Hausa";
      } else if (value3 === "haw") {
        return "Hawaiian";
      } else if (value3 === "iw") {
        return "Hebrew";
      } else if (value3 === "hi") {
        return "Hindi";
      } else if (value3 === "hmn") {
        return "Hmong";
      } else if (value3 === "hu") {
        return "Hungarian";
      } else if (value3 === "is") {
        return "Icelandic";
      } else if (value3 === "ig") {
        return "Igbo";
      } else if (value3 === "ilo") {
        return "Ilocano";
      } else if (value3 === "id") {
        return "Indonesian";
      } else if (value3 === "ga") {
        return "Irish";
      } else if (value3 === "it") {
        return "Italian";
      } else if (value3 === "ja") {
        return "Japanese";
      } else if (value3 === "jw") {
        return "Javanese";
      } else if (value3 === "kn") {
        return "Kannada";
      } else if (value3 === "kk") {
        return "Kazakh";
      } else if (value3 === "km") {
        return "Khmer";
      } else if (value3 === "rw") {
        return "Kinyarwanda";
      } else if (value3 === "gom") {
        return "Konkani";
      } else if (value3 === "ko") {
        return "Korean";
      } else if (value3 === "kri") {
        return "Krio";
      } else if (value3 === "ku") {
        return "Kurdish (Kurmanji)";
      } else if (value3 === "ckb") {
        return "Kurdish (Sorani)";
      } else if (value3 === "ky") {
        return "Kyrgyz";
      } else if (value3 === "lo") {
        return "Lao";
      } else if (value3 === "la") {
        return "Latin";
      } else if (value3 === "lv") {
        return "Latvian";
      } else if (value3 === "ln") {
        return "Lingala";
      } else if (value3 === "lt") {
        return "Lithuanian";
      } else if (value3 === "lg") {
        return "Luganda";
      } else if (value3 === "lb") {
        return "Luxembourgish";
      } else if (value3 === "mk") {
        return "Macedonian";
      } else if (value3 === "mai") {
        return "Maithili";
      } else if (value3 === "mg") {
        return "Malagasy";
      } else if (value3 === "ms") {
        return "Malay";
      } else if (value3 === "ml") {
        return "Malayalam";
      } else if (value3 === "mt") {
        return "Maltese";
      } else if (value3 === "mi") {
        return "Maori";
      } else if (value3 === "mr") {
        return "Marathi";
      } else if (value3 === "mni-mtei") {
        return "Meiteilon (Manipuri)";
      } else if (value3 === "lus") {
        return "Mizo";
      } else if (value3 === "mn") {
        return "Mongolian";
      } else if (value3 === "my") {
        return "Myanmar (Burmese)";
      } else if (value3 === "ne") {
        return "Nepali";
      } else if (value3 === "no") {
        return "Norwegian";
      } else if (value3 === "or") {
        return "Odia (Oriya)";
      } else if (value3 === "om") {
        return "Oromo";
      } else if (value3 === "ps") {
        return "Pashto";
      } else if (value3 === "fa") {
        return "Persian";
      } else if (value3 === "pl") {
        return "Polish";
      } else if (value3 === "pt") {
        return "Portuguese";
      } else if (value3 === "pa") {
        return "Punjabi";
      } else if (value3 === "qu") {
        return "Quechua";
      } else if (value3 === "ro") {
        return "Romanian";
      } else if (value3 === "ru") {
        return "Russian";
      } else if (value3 === "sm") {
        return "Samoan";
      } else if (value3 === "sa") {
        return "Sanskrit";
      } else if (value3 === "gd") {
        return "Scots Gaelic";
      } else if (value3 === "nso") {
        return "Sepedi";
      } else if (value3 === "sr") {
        return "Serbian";
      } else if (value3 === "st") {
        return "Sesotho";
      } else if (value3 === "sn") {
        return "Shona";
      } else if (value3 === "sd") {
        return "Sindhi";
      } else if (value3 === "si") {
        return "Sinhala";
      } else if (value3 === "sk") {
        return "Slovak";
      } else if (value3 === "sl") {
        return "Slovenian";
      } else if (value3 === "so") {
        return "Somali";
      } else if (value3 === "es") {
        return "Spanish";
      } else if (value3 === "su") {
        return "Sundanese";
      } else if (value3 === "sw") {
        return "Swahili";
      } else if (value3 === "sv") {
        return "Swedish";
      } else if (value3 === "tg") {
        return "Tajik";
      } else if (value3 === "ta") {
        return "Tamil";
      } else if (value3 === "tt") {
        return "Tatar";
      } else if (value3 === "te") {
        return "Telugu";
      } else if (value3 === "th") {
        return "Thai";
      } else if (value3 === "ti") {
        return "Tigrinya";
      } else if (value3 === "ts") {
        return "Tsonga";
      } else if (value3 === "tr") {
        return "Turkish";
      } else if (value3 === "tk") {
        return "Turkmen";
      } else if (value3 === "ak") {
        return "Twi";
      } else if (value3 === "uk") {
        return "Ukrainian";
      } else if (value3 === "ur") {
        return "Urdu";
      } else if (value3 === "ug") {
        return "Uyghur";
      } else if (value3 === "uz") {
        return "Uzbek";
      } else if (value3 === "vi") {
        return "Vietnamese";
      } else if (value3 === "cy") {
        return "Welsh";
      } else if (value3 === "xh") {
        return "Xhosa";
      } else if (value3 === "yi") {
        return "Yiddish";
      } else if (value3 === "yo") {
        return "Yoruba";
      } else if (value3 === "zu") {
        return "Zulu";
      } else {
        return undefined;
      }
    })();
  return h.map_or_else(
    h.otherwise(known(lower), () => h.and_then(h.split(lower, "-").next(), known)),
    () => code1,
    h.to_owned,
  );
}
export function code(code4) {
  let trimmed = code4.trim();
  {
    const value5 = h.as_str(trimmed.toLowerCase());
    if (value5 === "zh-cn") {
      return "zh-CN";
    } else if (value5 === "zh-tw") {
      return "zh-TW";
    } else if (value5 === "") {
      return "";
    } else {
      return trimmed;
    }
  }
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
