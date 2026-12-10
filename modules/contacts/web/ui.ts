export const INPUT = "input";
export const BUTTON = "btn btn-primary self-start";
export const BUTTON_QUIET = "btn btn-sm self-start";
export const BUTTON_DANGER = "btn btn-sm self-start text-danger";

const MONEY = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const money = (value: number): string => MONEY.format(value);
export const when = (date: Date): string => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(date) + " UTC";
export const day = (date: Date): string => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" }).format(date);
