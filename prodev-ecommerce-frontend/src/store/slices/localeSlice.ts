import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface CountryOption {
  iso: string;
  name: string;
}

interface LocaleState {
  country: CountryOption;
  currency: string;
  rates: Record<string, number>;
  ratesLoaded: boolean;
}

// Dynamic ISO-3166-1 alpha-2 -> Unicode flag emoji
export const isoToFlag = (iso?: string): string => {
  if (!iso || iso.length !== 2) return "🌍";
  const code = iso.toUpperCase();
  const first = code.codePointAt(0);
  const second = code.codePointAt(1);
  if (!first || !second) return "🌍";
  return String.fromCodePoint(127397 + first, 127397 + second);
};

// Generate every valid ISO-3166-1 alpha-2 country dynamically via built-in Intl.DisplayNames
export const getAllWorldCountries = (): CountryOption[] => {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const list: CountryOption[] = [];
  let display: Intl.DisplayNames | null = null;
  try {
    display = new Intl.DisplayNames(["en"], { type: "region" });
  } catch {
    return [{ iso: "NG", name: "Nigeria" }];
  }

  for (let i = 0; i < letters.length; i++) {
    for (let j = 0; j < letters.length; j++) {
      const code = letters[i] + letters[j];
      // Skip user-assigned / macro-region codes
      if (["XA", "XB", "XK", "ZZ", "EU", "UN", "EZ"].includes(code) && code !== "XK") {
        continue;
      }
      const name = display.of(code);
      if (
        name &&
        name !== code &&
        !/^\d+$/.test(name) &&
        !name.toLowerCase().includes("unknown region")
      ) {
        list.push({ iso: code, name });
      }
    }
  }
  return list.sort((a, b) => a.name.localeCompare(b.name));
};

export const detectVisitorCountry = (): CountryOption => {
  let iso = "NG";
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const city = tz.split("/").pop()?.toLowerCase() || "";
    const tzHints: Record<string, string> = {
      lagos: "NG",
      london: "GB",
      dublin: "IE",
      new_york: "US",
      chicago: "US",
      los_angeles: "US",
      houston: "US",
      atlanta: "US",
      toronto: "CA",
      vancouver: "CA",
      accra: "GH",
      johannesburg: "ZA",
      nairobi: "KE",
      dubai: "AE",
      qatar: "QA",
      riyadh: "SA",
      paris: "FR",
      berlin: "DE",
      amsterdam: "NL",
      madrid: "ES",
      rome: "IT",
      sydney: "AU",
      kingston: "JM",
    };
    if (city && tzHints[city]) {
      iso = tzHints[city];
    } else {
      const locale = navigator.language || "en-NG";
      const parts = locale.split("-");
      if (parts.length > 1 && parts[1].length === 2) {
        iso = parts[1].toUpperCase();
      }
    }
  } catch {
    iso = "NG";
  }

  try {
    const display = new Intl.DisplayNames(["en"], { type: "region" });
    return { iso, name: display.of(iso) || iso };
  } catch {
    return { iso, name: iso };
  }
};

export const getSuggestedCurrencyForIso = (iso: string): string => {
  const code = iso.toUpperCase();
  const map: Record<string, string> = {
    NG: "NGN",
    GB: "GBP",
    US: "USD",
    CA: "CAD",
    GH: "GHS",
    ZA: "ZAR",
    KE: "KES",
    UG: "UGX",
    TZ: "TZS",
    RW: "RWF",
    AE: "AED",
    QA: "QAR",
    SA: "SAR",
    KW: "KWD",
    AU: "AUD",
    NZ: "NZD",
    JM: "JMD",
    TT: "TTD",
    BR: "BRL",
    IN: "INR",
    CN: "CNY",
    JP: "JPY",
    KR: "KRW",
    SG: "SGD",
    IE: "EUR",
    FR: "EUR",
    DE: "EUR",
    IT: "EUR",
    ES: "EUR",
    NL: "EUR",
    BE: "EUR",
    PT: "EUR",
    AT: "EUR",
    GR: "EUR",
    FI: "EUR",
    PL: "PLN",
    NO: "NOK",
    SE: "SEK",
    DK: "DKK",
    CH: "CHF",
    TR: "TRY",
  };
  return map[code] || "USD";
};

export const fetchLiveExchangeRates = createAsyncThunk(
  "locale/fetchLiveExchangeRates",
  async () => {
    const res = await fetch("https://open.er-api.com/v6/latest/NGN");
    if (!res.ok) throw new Error("Failed to fetch live exchange rates");
    const data = await res.json();
    return (data.rates || { NGN: 1 }) as Record<string, number>;
  },
);

const loadInitialCountry = (): CountryOption => {
  try {
    const raw = localStorage.getItem("nws_visitor_country");
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore
  }
  return detectVisitorCountry();
};

const loadInitialCurrency = (countryIso: string): string => {
  try {
    const saved = localStorage.getItem("nws_visitor_currency");
    if (saved) return saved;
  } catch {
    // Ignore
  }
  return getSuggestedCurrencyForIso(countryIso);
};

const initialCountry = loadInitialCountry();

const initialState: LocaleState = {
  country: initialCountry,
  currency: loadInitialCurrency(initialCountry.iso),
  rates: { NGN: 1 },
  ratesLoaded: false,
};

const localeSlice = createSlice({
  name: "locale",
  initialState,
  reducers: {
    setVisitorCountry(state, action: PayloadAction<CountryOption>) {
      state.country = action.payload;
      try {
        localStorage.setItem(
          "nws_visitor_country",
          JSON.stringify(action.payload),
        );
      } catch {
        // Ignore
      }
    },
    setVisitorCurrency(state, action: PayloadAction<string>) {
      state.currency = action.payload.toUpperCase();
      try {
        localStorage.setItem("nws_visitor_currency", state.currency);
      } catch {
        // Ignore
      }
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchLiveExchangeRates.fulfilled, (state, action) => {
      state.rates = { NGN: 1, ...action.payload };
      state.ratesLoaded = true;
    });
  },
});

export const { setVisitorCountry, setVisitorCurrency } = localeSlice.actions;
export default localeSlice.reducer;