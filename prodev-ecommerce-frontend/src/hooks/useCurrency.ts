import { useCallback } from "react";
import { useAppSelector } from "../store";

export const useCurrency = () => {
  const { currency, rates } = useAppSelector((state) => state.locale);

  const formatMoney = useCallback(
    (amountNgn: number | string) => {
      const numericNgn = Number(amountNgn || 0);
      const rate = currency === "NGN" ? 1 : rates[currency];

      if (!rate || currency === "NGN") {
        return `₦${numericNgn.toLocaleString("en-NG", {
          maximumFractionDigits: 0,
        })}`;
      }

      const converted = numericNgn * rate;
      try {
        return new Intl.NumberFormat("en", {
          style: "currency",
          currency,
          minimumFractionDigits: converted < 100 ? 2 : 0,
          maximumFractionDigits: converted < 100 ? 2 : 0,
        }).format(converted);
      } catch {
        return `${currency} ${converted.toFixed(2)}`;
      }
    },
    [currency, rates],
  );

  return { currency, formatMoney, isNgn: currency === "NGN" };
};