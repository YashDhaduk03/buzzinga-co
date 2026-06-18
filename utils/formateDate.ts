import dayjs from "dayjs";

export function formateDate(date: string | number | Date) {
  return dayjs(date).format("MMM DD, YYYY");
}
